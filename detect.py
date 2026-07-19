import os
import cv2
import numpy as np
import torch
from facenet_pytorch import InceptionResnetV1
from torchvision import transforms
from PIL import Image
from sklearn.metrics.pairwise import cosine_similarity

EMBEDDING_PATH = "embeddings"
IMAGE_SIZE = 160
THRESHOLD = 0.60   # càng cao càng khắt khe, chính xác, nhưng cao quá sẽ dễ từ chối khi có phụ kiện như kính, bông tai,....


known_embeddings = {}
for file in os.listdir(EMBEDDING_PATH):
    if file.endswith(".npy"):
        person_id = file.replace(".npy", "")
        known_embeddings[person_id] = np.load(os.path.join(EMBEDDING_PATH, file))

print("📂 Loaded embeddings:", list(known_embeddings.keys()))


device = "cpu"
model = InceptionResnetV1(pretrained="vggface2").eval().to(device)

transform = transforms.Compose([
    transforms.Resize((IMAGE_SIZE, IMAGE_SIZE)),
    transforms.ToTensor(),
    transforms.Normalize([0.5], [0.5])
])

def get_embedding_from_frame(frame):
    img = Image.fromarray(cv2.cvtColor(frame, cv2.COLOR_BGR2RGB))
    img = transform(img)
    img = img.unsqueeze(0).to(device)

    with torch.no_grad():
        emb = model(img)

    return emb.squeeze().cpu().numpy()

def recognize(embedding):
    best_id = None
    best_score = -1

    for person_id, known_emb in known_embeddings.items():
        score = cosine_similarity(
            embedding.reshape(1, -1),
            known_emb.reshape(1, -1)
        )[0][0]

        if score > best_score:
            best_score = score
            best_id = person_id

    return best_id, best_score


cap = cv2.VideoCapture(0)

print("Nhấn SPACE để nhận diện, ESC để thoát")

while True:
    ret, frame = cap.read()
    if not ret:
        break

    cv2.imshow("Camera FaceID", frame)

    key = cv2.waitKey(1) & 0xFF

    # ESC để thoát
    if key == 27:
        break

    # SPACE để chụp và nhận diện
    if key == 32:
        emb = get_embedding_from_frame(frame)
        person_id, score = recognize(emb)

        if score > THRESHOLD:
            print(f"Nhận diện: ID = {person_id} | Similarity = {score:.3f}")
        else:
            print(f"Không nhận diện được | Similarity cao nhất = {score:.3f}")

cap.release()
cv2.destroyAllWindows()
