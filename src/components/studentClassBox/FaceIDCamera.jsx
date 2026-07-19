import { useEffect, useRef, useState } from "react";
import { Modal, Button, Progress } from "antd";
import axios from "axios";

const MAX_PHOTOS = 5;

const FaceIDCapture = ({ open, onClose, userId }) => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  const [photos, setPhotos] = useState([]);
  const [stream, setStream] = useState(null);
  const [loading, setLoading] = useState(false);

  // mở camera khi modal open
  useEffect(() => {
    if (open) {
      startCamera();
    } else {
      stopCamera();
      setPhotos([]);
    }
  }, [open]);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: true,
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      alert("Không thể truy cập camera!");
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach((t) => t.stop());
      setStream(null);
    }
  };

  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const video = videoRef.current;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext("2d");
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const imageBase64 = canvas.toDataURL("image/png");

    setPhotos((prev) => [...prev, imageBase64]);
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);

      // gửi 5 ảnh về backend
      await axios.post("http://localhost:5000/api/users/faceid-register", {
        userId,
        images: photos, // backend sẽ gửi sang Python AI xử lý
      });

      alert("Đăng ký FaceID thành công!");
      onClose();
    } catch (err) {
      console.error(err);
      alert("Đăng ký FaceID thất bại!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={null}
      width={600}
      centered
      title="Đăng ký FaceID"
    >
      <div style={{ textAlign: "center" }}>
        <video
          ref={videoRef}
          autoPlay
          playsInline
          style={{
            width: "100%",
            borderRadius: "8px",
            border: "1px solid #ddd",
          }}
        />
        <canvas ref={canvasRef} style={{ display: "none" }} />

        <div style={{ marginTop: 12 }}>
          <Progress
            percent={(photos.length / MAX_PHOTOS) * 100}
            status="active"
          />
          <p>
            Đã chụp: {photos.length}/{MAX_PHOTOS} ảnh
          </p>
        </div>

        <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
          <Button
            type="primary"
            onClick={capturePhoto}
            disabled={photos.length >= MAX_PHOTOS}
          >
            Chụp ảnh
          </Button>

          <Button
            type="primary"
            danger
            onClick={handleSubmit}
            disabled={photos.length < MAX_PHOTOS}
            loading={loading}
          >
            Gửi đăng ký FaceID
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default FaceIDCapture;
