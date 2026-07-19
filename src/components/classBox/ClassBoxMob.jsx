import { useEffect, useState } from "react";
import axios from "axios";
import { Modal } from "antd";
import { useNavigate } from "react-router-dom";

const ClassBoxMob = () => {
  const [classData, setClassData] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState({ className: "" });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const fetchClass = async () => {
    try {
      const res = await axios.get(
        "http://localhost:5000/api/class/get-all-class"
      );
      setClassData(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);
      await axios.post(
        "http://localhost:5000/api/class/create-class",
        formData
      );
      setFormData({ className: "" });
      setIsOpen(false);
      fetchClass();
      setLoading(false);
    } catch (err) {
      console.log(err);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClass();
  }, []);

  return (
    <div className="p-3">
      <button
        onClick={() => setIsOpen(true)}
        className="w-full bg-blue-500 text-white py-2 rounded-lg mb-3"
      >
        + Thêm lớp
      </button>

      <div className="flex flex-col gap-2">
        {classData.map((cls) => (
          <div
            key={cls._id}
            className="p-3 bg-white rounded-lg shadow"
            onClick={() => navigate(`/class/${cls._id}`)}
          >
            <div className="font-semibold">{cls.className}</div>
            <div className="text-sm text-gray-500">
              Sĩ số: {cls.student.length}
            </div>
          </div>
        ))}
      </div>

      <Modal
        open={isOpen}
        title="Tạo lớp mới"
        onOk={handleSubmit}
        onCancel={() => setIsOpen(false)}
        okText="Tạo"
        cancelText="Hủy"
        confirmLoading={loading}
      >
        <input
          type="text"
          value={formData.className}
          name="className"
          onChange={(e) => setFormData({ className: e.target.value })}
          placeholder="Tên lớp..."
          className="w-full p-2 border rounded-lg"
        />
      </Modal>
    </div>
  );
};

export default ClassBoxMob;
