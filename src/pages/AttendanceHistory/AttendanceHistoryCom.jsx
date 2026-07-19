import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";
import { Table } from "antd";

const AttendanceHistoryCom = () => {
  const [classData, setClassData] = useState([]);
  const navigate = useNavigate();

  const fetchClass = async () => {
    try {
      const response = await axios.get(
        "http://localhost:5000/api/class/get-all-class",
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

  const columns = [
    {
      title: "Class Name",
      dataIndex: "className",
      key: "className",
      ellipsis: true,
      onCell: (record) => ({
        onClick: () => navigate(`/teacher/history/details/${record._id}`),
        style: { cursor: "pointer" },
      }),
    },
    {
      title: "Total Student",
      dataIndex: "student",
      key: "student",
      render: (student) => <div>{student.length}</div>,
    },
  ];

  useEffect(() => {
    fetchClass();
  }, []);

  return (
    <div className="flex flex-col items-center justify-center pt-10">
      <div className="w-1/2">
        <Table
          dataSource={classData}
          columns={columns}
          pagination={{ pageSize: 7 }}
          rowKey="_id"
        />
      </div>
    </div>
  );
};

export default AttendanceHistoryCom;
