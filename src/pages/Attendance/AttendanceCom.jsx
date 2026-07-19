import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import { Table, Checkbox, Button, Modal } from "antd";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const AttendanceCom = () => {
  const { id } = useParams();

  const [students, setStudents] = useState([]);
  const [records, setRecords] = useState({});
  const [loading, setLoading] = useState(true);

  const [isSessionRunning, setIsSessionRunning] = useState(false);
  const [sessionModalOpen, setSessionModalOpen] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState(0);

  // ===============================
  // Lấy ngày theo GMT+7 Việt Nam
  // ===============================
  const getTodayVN = () => {
    const now = new Date();
    const utc = now.getTime() + now.getTimezoneOffset() * 60000;
    const vn = new Date(utc + 7 * 60 * 60 * 1000);
    return vn.toISOString().split("T")[0];
  };

  // ===============================
  // Lấy trạng thái điểm danh theo SESSION
  // ===============================
  const fetchAttendanceToday = async () => {
    try {
      const session = JSON.parse(localStorage.getItem("attendanceSession"));
      if (!session || !session.sessionId) return;

      const res = await axios.get(
        `http://localhost:5000/api/attendance/by-session/${session.sessionId}`,
      );

      // Luôn khởi tạo mặc định = absent
      const newRecords = {};
      students.forEach((s) => {
        newRecords[s._id] = "absent";
      });

      // Ghi đè những ai đã present
      res.data.forEach((r) => {
        newRecords[r.studentId._id] = r.status;
      });

      setRecords(newRecords);
    } catch (err) {
      console.error("Fetch attendance failed", err);
    }
  };

  // ===============================
  // FETCH STUDENTS
  // ===============================
  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const res = await axios.get(
          `http://localhost:5000/api/class/students-in-class/${id}`,
        );

        const list = res.data || [];
        setStudents(list);

        const defaultRecords = {};
        list.forEach((s) => {
          defaultRecords[s._id] = "absent";
        });

        setRecords(defaultRecords);
      } catch (err) {
        toast.error("Không thể tải danh sách học sinh!");
      } finally {
        setLoading(false);
      }
    };

    fetchStudents();
  }, [id]);

  // Khi đã có students → fetch attendance
  useEffect(() => {
    if (students.length === 0) return;
    fetchAttendanceToday();
  }, [students]);

  // Polling mỗi 3s để realtime tick checkbox khi AI điểm danh
  useEffect(() => {
    const interval = setInterval(() => {
      if (students.length > 0) {
        fetchAttendanceToday();
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [students]);

  // ===============================
  // TOGGLE CHECKBOX
  // ===============================
  const handleCheck = (studentId, isChecked) => {
    setRecords((prev) => ({
      ...prev,
      [studentId]: isChecked ? "present" : "absent",
    }));
  };

  // ===============================
  // MỞ PHIÊN ĐIỂM DANH
  // ===============================
  const handleOpenSession = () => {
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const gps = {
            classId: id,
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            accuracy: pos.coords.accuracy,
          };

          console.log("SEND OPEN SESSION GPS:", gps);

          const res = await axios.post(
            "http://localhost:5000/api/attendance/open-session",
            gps,
          );

          // backend trả: { token, expiresAt, sessionId }
          const { token, expiresAt, sessionId } = res.data;

          localStorage.setItem(
            "attendanceSession",
            JSON.stringify({ token, expiresAt, sessionId }),
          );

          const remain = Math.floor(
            (new Date(expiresAt).getTime() - Date.now()) / 1000,
          );

          setRemainingSeconds(remain);
          setIsSessionRunning(true);
          setSessionModalOpen(true);

          // ===== RESET CHECKBOX KHI BẮT ĐẦU SESSION MỚI =====
          const reset = {};
          students.forEach((s) => {
            reset[s._id] = "absent";
          });
          setRecords(reset);

          toast.success("Phiên điểm danh đã mở");
        } catch (err) {
          console.error("Open session error:", err.response?.data || err);
          toast.error("Không thể mở phiên điểm danh");
        }
      },
      () => {
        toast.error("Cần bật GPS để mở phiên điểm danh!");
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
      },
    );
  };

  // ===============================
  // COUNTDOWN PHIÊN
  // ===============================
  useEffect(() => {
    if (!isSessionRunning) return;

    const timer = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setIsSessionRunning(false);
          setSessionModalOpen(false);
          localStorage.removeItem("attendanceSession");
          toast.info("Phiên điểm danh đã đóng");

          // RESET RECORDS CHO SESSION SAU
          const reset = {};
          students.forEach((s) => (reset[s._id] = "absent"));
          setRecords(reset);

          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isSessionRunning, students]);

  const formatTime = (seconds) => {
    const m = String(Math.floor(seconds / 60)).padStart(2, "0");
    const s = String(seconds % 60).padStart(2, "0");
    return `${m}:${s}`;
  };

  const columns = [
    {
      title: "Tên học sinh",
      dataIndex: "name",
    },
    {
      title: "Có mặt",
      render: (_, student) => (
        <Checkbox
          checked={records[student._id] === "present"}
          onClick={(e) => e.stopPropagation()}
          onChange={(e) => handleCheck(student._id, e.target.checked)}
        />
      ),
    },
  ];

  return (
    <div className="attendance-com">
      <div className="attendance-wrapper p-8">
        <h1 className="text-2xl font-bold mb-4">Điểm Danh Lớp</h1>

        <div className="mb-6 flex justify-end">
          <Button
            type={isSessionRunning ? "default" : "primary"}
            disabled={isSessionRunning}
            onClick={handleOpenSession}
          >
            {isSessionRunning
              ? formatTime(remainingSeconds)
              : "Mở phiên điểm danh"}
          </Button>
        </div>

        <Table
          loading={loading}
          dataSource={students}
          columns={columns}
          rowKey="_id"
          pagination={false}
          onRow={(student) => ({
            onClick: () =>
              handleCheck(student._id, records[student._id] !== "present"),
          })}
        />

        {/* Modal session đang chạy */}
        <Modal
          open={sessionModalOpen}
          footer={null}
          title="Phiên điểm danh đang mở"
          onCancel={() => setSessionModalOpen(false)}
        >
          <p className="text-center text-lg">Phiên điểm danh sẽ tự đóng sau</p>
          <p className="text-center text-3xl font-bold mt-2">
            {formatTime(remainingSeconds)}
          </p>
          <div className="mt-4 text-center">
            <Button onClick={() => setSessionModalOpen(false)}>Ẩn</Button>
          </div>
        </Modal>

        <ToastContainer />
      </div>
    </div>
  );
};

export default AttendanceCom;
