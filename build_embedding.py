import os
import numpy as np
import torch
from facenet_pytorch import InceptionResnetV1
from torchvision import transforms
from PIL import Image

DATASET_PATH = "data"
EMBEDDING_PATH = "embeddings"
IMAGE_SIZE = 160

os.makedirs(EMBEDDING_PATH, exist_ok=True)

device = "cpu"
model = InceptionResnetV1(pretrained="vggface2").eval().to(device)

transform = transforms.Compose([
    transforms.Resize((IMAGE_SIZE, IMAGE_SIZE)),
    transforms.ToTensor(),
    transforms.Normalize([0.5], [0.5])
])

def get_embedding(img_path):
    img = Image.open(img_path).convert("RGB")
    img = transform(img)
    img = img.unsqueeze(0).to(device)
    with torch.no_grad():
        emb = model(img)
    return emb.squeeze().cpu().numpy()

print("📂 Bắt đầu build embeddings từ dataset...")

for person_id in os.listdir(DATASET_PATH):
    person_dir = os.path.join(DATASET_PATH, person_id)
    if not os.path.isdir(person_dir):
        continue

    print(f"\n➡️ Xử lý ID: {person_id}")
    embeddings = []

    for img_name in os.listdir(person_dir):
        img_path = os.path.join(person_dir, img_name)
        try:
            emb = get_embedding(img_path)
            embeddings.append(emb)
            print(f"   ✔ {img_name}")
        except Exception as e:
            print(f"   ⚠ Lỗi ảnh {img_name}: {e}")

    if len(embeddings) == 0:
        print(f"❌ ID {person_id} không có ảnh hợp lệ, bỏ qua")
        continue

    mean_embedding = np.mean(embeddings, axis=0)
    save_path = os.path.join(EMBEDDING_PATH, f"{person_id}.npy")
    np.save(save_path, mean_embedding)

    print(f"💾 Đã lưu embedding cho ID {person_id} → {save_path}")

print("\n🎉 Hoàn tất build embedding cho toàn bộ dataset!")
