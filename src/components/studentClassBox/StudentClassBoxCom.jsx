import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { Table, Modal, message } from "antd";
import "./StudentClassBox.scss";

const StudentClassBoxCom = () => {
  const [myClass, setMyClass] = useState(null);
  const [loading, setLoading] = useState(false);
  const [vnTime, setVnTime] = useState(new Date());

  // ===== FACEID REGISTER =====
  const [faceModalOpen, setFaceModalOpen] = useState(false);
  const [faceCameraStream, setFaceCameraStream] = useState(null);
  const [faceImages, setFaceImages] = useState([]);

  // ===== ATTENDANCE =====
  const [attendanceModalOpen, setAttendanceModalOpen] = useState(false);
  const [attendanceCameraStream, setAttendanceCameraStream] = useState(null);
  const [attendanceImages, setAttendanceImages] = useState([]);
  const [gpsLocation, setGpsLocation] = useState(null);

  // ===== RESULT MODAL ATTENDANCE =====
  const [attendanceResultModal, setAttendanceResultModal] = useState({
    open: false,
    success: false,
    text: "",
  });

  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  const studentId = localStorage.getItem("userId");

  // ================= FETCH CLASS =================
  const fetchMyClass = async () => {
    try {
      setLoading(true);
      const res = await axios.get(
        `http://localhost:5000/api/class/get-class-by-student-id/${studentId}`
      );
      setMyClass(res.data);
      setLoading(false);
    } catch {
      setMyClass(null);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyClass();
  }, []);

  // ================= TIME =================
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      const utc = now.getTime() + now.getTimezoneOffset() * 60000;
      const vn = new Date(utc + 7 * 60 * 60 * 1000);
      setVnTime(vn);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatDateTime = (date) => {
    return date.toLocaleString("vi-VN");
  };

  // ================= CAMERA COMMON =================
  const startCamera = async (setStream) => {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: false,
    });
    setStream(stream);
    return stream;
  };

  const stopCamera = (stream) => {
    if (stream) stream.getTracks().forEach((t) => t.stop());
  };

  // ================= FACEID =================
  const openFaceIDModal = async () => {
    try {
      const stream = await startCamera(setFaceCameraStream);
      setFaceImages([]);
      setFaceModalOpen(true);
      setTimeout(() => {
        if (videoRef.current) videoRef.current.srcObject = stream;
      }, 300);
    } catch {
      message.error("Không mở được camera");
    }
  };

  const closeFaceIDModal = () => {
    stopCamera(faceCameraStream);
    setFaceCameraStream(null);
    setFaceModalOpen(false);
    setFaceImages([]);
  };

  // ================= ATTENDANCE =================
  const openAttendanceModal = async () => {
    try {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          setGpsLocation({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            accuracy: pos.coords.accuracy,
          });

          const stream = await startCamera(setAttendanceCameraStream);
          setAttendanceImages([]);
          setAttendanceModalOpen(true);

          setTimeout(() => {
            if (videoRef.current) videoRef.current.srcObject = stream;
          }, 300);
        },
        () => {
          message.error("Bạn phải cho phép GPS để điểm danh");
        }
      );
    } catch {
      message.error("Không mở được camera");
    }
  };

  const closeAttendanceModal = () => {
    stopCamera(attendanceCameraStream);
    setAttendanceCameraStream(null);
    setAttendanceModalOpen(false);
    setAttendanceImages([]);
  };

  // ================= CAPTURE =================
  const captureImage = (setter, images) => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const img = canvas.toDataURL("image/png");
    setter([...images, img]);
  };

  // ================= SUBMIT FACEID =================
  const submitFaceID = async () => {
    try {
      await axios.post("http://localhost:5000/api/user/faceid-register", {
        userId: studentId,
        images: faceImages,
      });

      closeFaceIDModal();
      message.success("Đăng ký FaceID thành công");
    } catch {
      message.error("Đăng ký FaceID thất bại");
    }
  };

  // ================= SUBMIT ATTENDANCE =================
  const submitAttendance = async () => {
    try {
      console.log("SEND ATTENDANCE:", {
        studentId,
        images: attendanceImages,
        gps: gpsLocation,
      });

      await axios.post("http://localhost:5000/api/attendance/faceid-detect", {
        studentId,
        images: attendanceImages,
        gps: gpsLocation,
      });

      closeAttendanceModal();

      setAttendanceResultModal({
        open: true,
        success: true,
        text: "Điểm danh thành công!",
      });
    } catch (err) {
      console.log("ATTENDANCE ERROR:", err.response?.data);
      closeAttendanceModal(); // tự tắt camera
      let text = "Điểm danh thất bại";

      const reason = err.response?.data?.reason;

      if (reason === "FACE_NOT_MATCH") {
        text = "Không nhận diện được khuôn mặt";
      } else if (reason === "GPS_INVALID") {
        text = "Bạn không ở trong khu vực cho phép";
      } else if (reason === "STUDENT_NOT_FOUND") {
        text = "Không tìm thấy sinh viên";
      } else if (reason === "FACE_NOT_BELONG_TO_STUDENT") {
        text = "Khuôn mặt không khớp với tài khoản";
      }

      setAttendanceResultModal({
        open: true,
        success: false,
        text,
      });
    }
  };

  const columns = [
    { title: "Tên", dataIndex: "name" },
    { title: "UID", dataIndex: "uid" },
  ];

  return (
    <div className="class-box">
      <div className="attendance-header">
        <div className="time-box">
          Thời gian: <span>{formatDateTime(vnTime)}</span>
        </div>

        <div className="btn-group">
          <button className="attendance-btn" onClick={openAttendanceModal}>
            Điểm danh
          </button>
          <button className="faceid-btn" onClick={openFaceIDModal}>
            Đăng ký FaceID
          </button>
        </div>
      </div>

      {loading && <p>Loading...</p>}

      {myClass && (
        <>
          <h3>Lớp: {myClass.className}</h3>
          <Table
            dataSource={myClass.student}
            columns={columns}
            pagination={false}
            rowKey="_id"
          />
        </>
      )}

      {/* CAMERA MODAL */}
      <Modal
        open={faceModalOpen || attendanceModalOpen}
        onCancel={faceModalOpen ? closeFaceIDModal : closeAttendanceModal}
        footer={null}
        centered
        width={500}
      >
        <h3 style={{ textAlign: "center" }}>
          {faceModalOpen
            ? `Đăng ký FaceID (${faceImages.length}/5)`
            : `Điểm danh (${attendanceImages.length}/3)`}
        </h3>

        <video ref={videoRef} autoPlay playsInline style={{ width: "100%" }} />
        <canvas ref={canvasRef} style={{ display: "none" }} />

        <div className="btn-group">
          {faceModalOpen && (
            <>
              <button
                className="attendance-btn"
                onClick={() => captureImage(setFaceImages, faceImages)}
                disabled={faceImages.length >= 5}
              >
                Chụp
              </button>
              {faceImages.length === 5 && (
                <button className="faceid-btn" onClick={submitFaceID}>
                  Gửi FaceID
                </button>
              )}
            </>
          )}

          {attendanceModalOpen && (
            <>
              <button
                className="attendance-btn"
                onClick={() =>
                  captureImage(setAttendanceImages, attendanceImages)
                }
                disabled={attendanceImages.length >= 3}
              >
                Chụp
              </button>
              {attendanceImages.length === 3 && (
                <button className="faceid-btn" onClick={submitAttendance}>
                  Gửi điểm danh
                </button>
              )}
            </>
          )}
        </div>
      </Modal>

      {/* RESULT MODAL ATTENDANCE */}
      <Modal
        open={attendanceResultModal.open}
        footer={null}
        onCancel={() =>
          setAttendanceResultModal({ ...attendanceResultModal, open: false })
        }
      >
        <h2
          style={{
            color: attendanceResultModal.success ? "green" : "red",
            textAlign: "center",
          }}
        >
          {attendanceResultModal.success ? "Thành công" : "Thất bại"}
        </h2>
        <p style={{ textAlign: "center" }}>{attendanceResultModal.text}</p>
      </Modal>
    </div>
  );
};

export default StudentClassBoxCom;
