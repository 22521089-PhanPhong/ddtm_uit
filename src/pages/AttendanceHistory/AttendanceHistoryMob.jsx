import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";

const AttendanceHistoryMob = () => {
  const [classData, setClassData] = useState([]);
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

  useEffect(() => {
    fetchClass();
  }, []);

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4 text-center">Lịch sử điểm danh</h2>

      <div className="flex flex-col gap-3">
        {classData.map((cls) => (
          <div
            key={cls._id}
            onClick={() => navigate(`/teacher/history/details/${cls._id}`)}
            className="bg-white shadow-md rounded-lg p-4 active:scale-95 transition"
          >
            <div className="text-lg font-semibold">{cls.className}</div>
            <div className="text-sm text-gray-500">
              Tổng số học sinh: {cls.student.length}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AttendanceHistoryMob;
