import axios from "axios";
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button, Spin } from "antd";

const ClassDetailsMob = () => {
  const [classData, setClassData] = useState(null);
  const [loading, setLoading] = useState(false);
  const { id } = useParams();
  const navigate = useNavigate();

  const fetchClassDetails = async () => {
    try {
      setLoading(true);
      const res = await axios.get(
        `http://localhost:5000/api/class/get-class/${id}`
      );
      setClassData(res.data);
      setLoading(false);
    } catch {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClassDetails();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Spin size="large" />
      </div>
    );
  }

  if (!classData) return <div>Không tìm thấy lớp</div>;

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold text-center mb-2">
        {classData.className}
      </h2>
      <p className="text-center mb-4">
        Tổng số học sinh: {classData.student.length}
      </p>

      <Button
        block
        type="primary"
        className="mb-3"
        onClick={() => navigate(`/class/attendance/${id}`)}
      >
        Điểm danh
      </Button>

      <div className="flex flex-col gap-2">
        {classData.student.map((s) => (
          <div
            key={s._id}
            className="bg-white shadow rounded p-3 flex justify-between"
          >
            <div>
              <div className="font-semibold">{s.name}</div>
              <div className="text-sm text-gray-500">{s.uid}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ClassDetailsMob;
