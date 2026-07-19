import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Table, Spin, Tag, Card, Select } from "antd";
import axios from "axios";
import dayjs from "dayjs";

const { Option } = Select;

const AttendanceHistoryDetailsCom = () => {
  const { classId } = useParams();

  const [sessions, setSessions] = useState([]);
  const [selectedSession, setSelectedSession] = useState(null);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);

  // Lấy danh sách session của lớp
  const fetchSessions = async () => {
    try {
      const res = await axios.get(
        `http://localhost:5000/api/attendance/sessions/${classId}`,
      );
      setSessions(res.data);
    } catch (err) {
      console.error("Fetch sessions error:", err);
    }
  };

  // Lấy danh sách điểm danh theo session
  const fetchRecords = async (sessionId) => {
    try {
      setLoading(true);
      const res = await axios.get(
        `http://localhost:5000/api/attendance/by-session/${sessionId}`,
      );
      setRecords(res.data);
    } catch (err) {
      console.error("Fetch attendance by session error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSessions();
  }, [classId]);

  const columns = [
    {
      title: "UID",
      dataIndex: ["studentId", "uid"],
      key: "uid",
    },
    {
      title: "Tên sinh viên",
      dataIndex: ["studentId", "name"],
      key: "name",
    },
    {
      title: "Trạng thái",
      dataIndex: "status",
      key: "status",
      render: (status) =>
        status === "present" ? (
          <Tag color="green">Có mặt</Tag>
        ) : (
          <Tag color="red">Vắng</Tag>
        ),
    },
    {
      title: "Thời gian điểm danh",
      dataIndex: "updatedAt",
      key: "updatedAt",
      render: (time) =>
        time ? dayjs(time).format("DD/MM/YYYY HH:mm:ss") : "--",
    },
  ];

  return (
    <div className="p-5">
      <Card title="Lịch sử điểm danh theo buổi học">
        <div className="mb-4">
          <Select
            style={{ width: 320 }}
            placeholder="Chọn buổi học"
            value={selectedSession}
            onChange={(value) => {
              setSelectedSession(value);
              fetchRecords(value);
            }}
          >
            {sessions.map((s) => (
              <Option key={s._id} value={s._id}>
                {dayjs(s.openedAt).format("DD/MM/YYYY HH:mm")}
              </Option>
            ))}
          </Select>
        </div>

        {loading ? (
          <div className="flex justify-center items-center min-h-[200px]">
            <Spin size="large" />
          </div>
        ) : (
          <Table
            dataSource={records}
            columns={columns}
            rowKey="_id"
            bordered
            pagination={false}
          />
        )}
      </Card>
    </div>
  );
};

export default AttendanceHistoryDetailsCom;
