import { useEffect, useState } from "react";
import "./ClassBox.scss";
import axios from "axios";
import { Modal, Table } from "antd";
import { useNavigate } from "react-router-dom";

const ClassBoxCom = () => {
  const [classData, setClassData] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    className: "",
  });

  const navigate = useNavigate();

  const fetchClass = async () => {
    try {
      const response = await axios.get(
        "http://localhost:5000/api/class/get-all-class"
      );

      const sorted = response.data.sort((a, b) => {
        const regex = /^([A-Z]+)(\d{3})\.([A-Z])(\d{2})$/i;

        const [, , num3A, charA, num2A] = a.className.match(regex);
        const [, , num3B, charB, num2B] = b.className.match(regex);

        if (Number(num3A) !== Number(num3B)) {
          return Number(num3A) - Number(num3B);
        }
        if (charA !== charB) {
          return charA.localeCompare(charB);
        }
        return Number(num2A) - Number(num2B);
      });

      setClassData(sorted);
    } catch (error) {
      console.log(error);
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
      setLoading(false);
      toggleOpenModal();
      fetchClass();
    } catch (error) {
      console.log("error create class: ", error);
      setLoading(false);
    }
  };

  const columns = [
    {
      title: "Class Name",
      dataIndex: "className",
      key: "className",
      ellipsis: true,
      onCell: (record) => ({
        onClick: () => navigate(`/class/${record._id}`),
        style: { cursor: "pointer" },
      }),
    },
    {
      title: "Total Student",
      dataIndex: "student",
      key: "student",
      onCell: (record) => ({
        onClick: () => navigate(`/class/${record._id}`),
        style: { cursor: "pointer" },
      }),
      render: (student) => <div>{student.length}</div>,
    },
  ];

  const toggleOpenModal = () => {
    setIsOpen(!isOpen);
  };

  const handleOnChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  useEffect(() => {
    fetchClass();
  }, []);

  return (
    <div className="flex flex-col items-center justify-center pt-10">
      <div className="w-1/2">
        <div className="flex justify-end">
          <button
            onClick={toggleOpenModal}
            className="flex cursor-pointer bg-blue-400 rounded-xl px-3 py-2 hover:bg-blue-600 transition-all duration-300"
          >
            Thêm Lớp
          </button>
        </div>

        <Table
          dataSource={classData}
          columns={columns}
          pagination={{ pageSize: 7 }}
          rowKey="_id"
        />
      </div>

      <Modal
        open={isOpen}
        title="Tạo Lớp Mới"
        onOk={handleSubmit}
        onCancel={toggleOpenModal}
        okText="Tạo Lớp"
        cancelText="Đóng"
        centered
        width={500}
        confirmLoading={loading}
      >
        <div>
          <p>Tên Lớp</p>
          <input
            type="text"
            value={formData.className}
            name="className"
            onChange={handleOnChange}
            placeholder="Nhập tên lớp mới..."
            className="w-full p-2 border rounded-lg"
          />
        </div>
      </Modal>
    </div>
  );
};

export default ClassBoxCom;
