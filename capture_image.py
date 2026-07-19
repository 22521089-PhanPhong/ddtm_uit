import cv2
import os
from datetime import datetime

PERSON_ID = "1"          # đổi khi chọn người khác
SAVE_DIR = f"data/{PERSON_ID}"
MAX_IMAGES = 30

os.makedirs(SAVE_DIR, exist_ok=True)

face_cascade = cv2.CascadeClassifier(
    cv2.data.haarcascades + "haarcascade_frontalface_default.xml"
)

cap = cv2.VideoCapture(0)

if not cap.isOpened():
    print("❌ Không mở được camera")
    exit()

count = 0
print("📸 SPACE: chụp ảnh | ESC: thoát")

while True:
    ret, frame = cap.read()
    if not ret:
        print("❌ Không đọc được frame")
        break

    gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
    faces = face_cascade.detectMultiScale(gray, 1.3, 5)

    # vẽ khung mặt
    for (x, y, w, h) in faces:
        cv2.rectangle(frame, (x, y), (x+w, y+h), (0, 255, 0), 2)

    cv2.imshow("Capture Face", frame)

    key = cv2.waitKey(1) & 0xFF

    # ESC
    if key == 27:
        break

    # SPACE để chụp
    if key == 32:
        if len(faces) == 0:
            print("⚠️ Không thấy khuôn mặt")
            continue

        for (x, y, w, h) in faces:
            face = gray[y:y+h, x:x+w]
            face = cv2.resize(face, (200, 200))

            filename = f"{SAVE_DIR}/{count}_{datetime.now().strftime('%Y%m%d_%H%M%S')}.jpg"
            cv2.imwrite(filename, face)
            count += 1
            print(f"✅ Đã lưu: {filename}")

        if count >= MAX_IMAGES:
            print("🎉 Đã đủ ảnh cho người này")
            break

cap.release()
cv2.destroyAllWindows()
