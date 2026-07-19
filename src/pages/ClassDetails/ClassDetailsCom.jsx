import axios from "axios";
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, Table, Spin, Button, Modal, Input } from "antd";

const ClassDetailsCom = () => {
  const [classData, setClassData] = useState(null);
  const [studentNoClassData, setStudentNoClassData] = useState(null);
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [selectedInClassStudents, setSelectedInClassStudents] = useState([]);
  const [studentInClassData, setStudentInClassData] = useState(null);

  const navigate = useNavigate();
  const { id } = useParams();

  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [isOpenModalInClass, setIsOpenModalInClass] = useState(false);
  const [uidInput, setUidInput] = useState("");

  const togleOpenModal = () => {
    setIsOpen((prev) => !prev);
    fetchStudentNotInClass();
  };

  const togleOpenModalInClass = () => {
    setIsOpenModalInClass((prev) => !prev);
    fetchStudentInClass();
  };

  const handleAddStudent = async () => {
    if (selectedStudents.length === 0)
      return alert("Hãy chọn ít nhất 1 học sinh!");

    try {
      await axios.post("http://localhost:5000/api/class/add-student", {
        classId: id,
        ids: selectedStudents,
      });

      alert("Thêm học sinh thành công!");
      fetchClassDetails();
      fetchStudentNotInClass();
      setSelectedStudents([]);
      setIsOpen(false);
    } catch {
      alert("Không thể thêm học sinh!");
    }
  };

  const handleRemoveStudent = async () => {
    if (selectedInClassStudents.length === 0)
      return alert("Hãy chọn ít nhất 1 học sinh!");

    try {
      await axios.post("http://localhost:5000/api/class/remove-student", {
        classId: id,
        ids: selectedInClassStudents,
      });

      alert("Xóa học sinh thành công!");
      fetchClassDetails();
      fetchStudentInClass();
      setSelectedInClassStudents([]);
      setIsOpenModalInClass(false);
    } catch {
      alert("Không thể xóa học sinh!");
    }
  };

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

  const fetchStudentNotInClass = async () => {
    try {
      const res = await axios.get(
        `http://localhost:5000/api/user/students-not-in-class`
      );
      setStudentNoClassData(res.data);
    } catch {}
  };

  const fetchStudentInClass = async () => {
    try {
      const res = await axios.get(
        `http://localhost:5000/api/class/students-in-class/${id}`
      );
      setStudentInClassData(res.data);
    } catch {}
  };

  useEffect(() => {
    fetchClassDetails();
  }, []);

  const columns = [
    { title: "Tên học sinh", dataIndex: "name", key: "name" },
    { title: "UID", dataIndex: "uid", key: "uid" },
    { title: "Trạng thái", dataIndex: "role", key: "role" },
  ];

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Spin size="large" />
      </div>
    );
  }

  if (!classData) return <div>Không tìm thấy lớp học</div>;

  return (
    <div className="p-10 max-w-4xl mx-auto">
      <Card title={`Thông tin lớp: ${classData.className}`} bordered={false}>
        <p>
          <strong>Tổng số học sinh:</strong> {classData.student.length}
        </p>
      </Card>

      <Card
        className="mt-4"
        title="Danh sách học sinh"
        extra={
          <div className="flex gap-3">
            <Button
              type="primary"
              onClick={() => navigate(`/class/attendance/${id}`)}
            >
              Điểm Danh
            </Button>
            <Button onClick={togleOpenModal}>Thêm học sinh</Button>
            <Button danger onClick={togleOpenModalInClass}>
              Xóa học sinh
            </Button>
          </div>
        }
      >
        <Table
          dataSource={classData.student}
          columns={columns}
          rowKey="_id"
          pagination={{ pageSize: 8 }}
        />
      </Card>

      {/* MODAL THÊM HỌC SINH */}
      <Modal
        open={isOpen}
        title="Thêm học sinh vào lớp"
        onCancel={() => setIsOpen(false)}
        onOk={handleAddStudent}
      >
        <Table
          rowSelection={{
            selectedRowKeys: selectedStudents,
            onChange: setSelectedStudents,
          }}
          columns={columns}
          dataSource={studentNoClassData}
          rowKey="_id"
          pagination={{ pageSize: 5 }}
        />
      </Modal>

      {/* MODAL XOÁ HỌC SINH */}
      <Modal
        open={isOpenModalInClass}
        title="Xóa học sinh khỏi lớp"
        onCancel={() => setIsOpenModalInClass(false)}
        onOk={handleRemoveStudent}
      >
        <Table
          rowSelection={{
            selectedRowKeys: selectedInClassStudents,
            onChange: setSelectedInClassStudents,
          }}
          columns={columns}
          dataSource={studentInClassData}
          rowKey="_id"
          pagination={{ pageSize: 5 }}
        />
      </Modal>
    </div>
  );
};

export default ClassDetailsCom;
