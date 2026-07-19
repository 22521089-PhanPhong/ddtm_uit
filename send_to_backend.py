import requests
from datetime import datetime

# API nhận kết quả điểm danh từ AI
API_URL = "http://localhost:5000/api/attendance/ai-detect"

def send_attendance(student_id, similarity=None):
  
    payload = {
        "studentId": student_id,
        "time": datetime.now().isoformat()
    }

    try:
        response = requests.post(API_URL, json=payload, timeout=5)

        print("Gửi điểm danh lên BE")
        print("   Student ID :", student_id)
        if similarity is not None:
            print(f"   Similarity : {similarity:.3f}")
        print("   Status     :", response.status_code)
        print("   Response   :", response.text)

    except requests.exceptions.RequestException as e:
        print("Không thể gửi dữ liệu tới Backend:", e)

