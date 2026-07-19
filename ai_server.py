from flask import Flask, request, jsonify
from flask_cors import CORS
import base64
import numpy as np
import cv2
import torch
import requests
from facenet_pytorch import InceptionResnetV1
from torchvision import transforms
from PIL import Image
from sklearn.metrics.pairwise import cosine_similarity

app = Flask(__name__)
CORS(app)


device = "cpu"
model = InceptionResnetV1(pretrained="vggface2").eval().to(device)

IMAGE_SIZE = 160
REGISTER_IMAGE_COUNT = 5
DETECT_IMAGE_COUNT = 3
DETECT_THRESHOLD = 0.5   # ngưỡng nhận diện

transform = transforms.Compose([
    transforms.Resize((IMAGE_SIZE, IMAGE_SIZE)),
    transforms.ToTensor(),
    transforms.Normalize([0.5], [0.5])
])


def fix_base64_padding(b64):
    return b64 + "=" * (-len(b64) % 4)


def get_embedding_from_frame(frame):
    img = Image.fromarray(cv2.cvtColor(frame, cv2.COLOR_BGR2RGB))
    img = transform(img)
    img = img.unsqueeze(0).to(device)

    with torch.no_grad():
        emb = model(img)

    return emb.squeeze().cpu().numpy()


def decode_base64_image(img_base64):
    if "," in img_base64:
        _, encoded = img_base64.split(",", 1)
    else:
        encoded = img_base64

    encoded = fix_base64_padding(encoded)

    try:
        img_bytes = base64.b64decode(encoded)
    except Exception as e:
        raise ValueError(f"Base64 decode error: {str(e)}")

    np_arr = np.frombuffer(img_bytes, np.uint8)
    img = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)

    if img is None:
        raise ValueError("Invalid image after cv2.imdecode")

    return img



@app.route("/faceid-register", methods=["POST"])
def faceid_register():
    try:
        data = request.json
        user_id = data.get("userId")
        images = data.get("images")

        if not user_id or not images:
            return jsonify({
                "success": False,
                "error": "Missing userId or images"
            }), 400

        if not isinstance(images, list) or len(images) != REGISTER_IMAGE_COUNT:
            return jsonify({
                "success": False,
                "error": f"You must send exactly {REGISTER_IMAGE_COUNT} images"
            }), 400

        decoded_images = []

        for img_base64 in images:
            try:
                img = decode_base64_image(img_base64)
                decoded_images.append(img)
            except Exception as e:
                return jsonify({
                    "success": False,
                    "error": str(e)
                }), 400

        # DEBUG
        print("[AI REGISTER] First image shape:", decoded_images[0].shape)
        print("[AI REGISTER] First image dtype:", decoded_images[0].dtype)

        # Tính embedding cho 5 ảnh
        embeddings = []
        for img in decoded_images:
            emb = get_embedding_from_frame(img)
            embeddings.append(emb)

        final_embedding = np.mean(embeddings, axis=0)

        print(f"[AI] FaceID REGISTERED for user: {user_id}")
        print(f"[AI] Embedding shape: {final_embedding.shape}")

        return jsonify({
            "success": True,
            "embedding": final_embedding.tolist()
        })

    except Exception as e:
        print("AI Register Error:", str(e))
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500




@app.route("/faceid-detect", methods=["POST"])
def faceid_detect():
    try:
        data = request.json
        images = data.get("images")

        if not images or not isinstance(images, list) or len(images) != DETECT_IMAGE_COUNT:
            return jsonify({
                "success": False,
                "error": f"Need exactly {DETECT_IMAGE_COUNT} images for detection"
            }), 400

        decoded_images = []

        for img_base64 in images:
            try:
                img = decode_base64_image(img_base64)
                decoded_images.append(img)
            except Exception as e:
                return jsonify({
                    "success": False,
                    "error": str(e)
                }), 400

        # DEBUG
        print("[AI DETECT] First image shape:", decoded_images[0].shape)
        print("[AI DETECT] First image dtype:", decoded_images[0].dtype)

        # Tính embedding trung bình từ 3 ảnh
        embeddings = []
        for img in decoded_images:
            emb = get_embedding_from_frame(img)
            embeddings.append(emb)

        query_embedding = np.mean(embeddings, axis=0)

        # Lấy toàn bộ FaceID từ BE
        resp = requests.get("http://localhost:5000/api/user/get-faceids")
        users = resp.json()

        if not users or len(users) == 0:
            return jsonify({
                "success": False,
                "reason": "NO_FACEID_IN_DATABASE"
            }), 400

        best_score = -1
        best_id = None

        for u in users:
            stored_emb = np.array(u["faceID"])
            score = cosine_similarity(
                query_embedding.reshape(1, -1),
                stored_emb.reshape(1, -1)
            )[0][0]

            if score > best_score:
                best_score = score
                best_id = u["_id"]

        print(f"[AI DETECT] Best score: {best_score}")

        if best_score < DETECT_THRESHOLD:
            return jsonify({
                "success": False,
                "reason": "FACE_NOT_MATCH",
                "score": float(best_score)
            })

        return jsonify({
            "success": True,
            "detectedUserId": best_id,
            "score": float(best_score)
        })

    except Exception as e:
        print("Detect error:", str(e))
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500



@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "message": "AI FaceID Server is running",
        "endpoints": [
            "/faceid-register",
            "/faceid-detect"
        ]
    })


if __name__ == "__main__":
    print("AI FaceID Server running on http://127.0.0.1:8000")
    app.run(host="0.0.0.0", port=8000, debug=True)
