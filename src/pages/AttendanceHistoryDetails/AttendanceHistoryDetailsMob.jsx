import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { DatePicker, Spin, Tag } from "antd";
import axios from "axios";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";

dayjs.extend(utc);

const AttendanceHistoryDetailsMob = () => {
  const { classId } = useParams();
  const [date, setDate] = useState(dayjs());
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [className, setClassName] = useState("");

  const fetchHistory = async () => {
    if (!classId) return;
    setLoading(true);

    try {
      const formattedDate = date.format("YYYY-MM-DD");

      const res = await axios.get(
        `http://localhost:5000/api/attendance/attendance-history/${classId}/${formattedDate}`
      );

      setRecords(res.data);

      if (res.data.length > 0) {
        setClassName(res.data[0].classId.className);
      }
    } catch (err) {
      console.error(err);
    }

    setLoading(false);
  };

  useEffect(() => {
    fetchHistory();
  }, [classId, date]);

  return (
    <div className="p-4">
      <h2 className="text-lg font-bold mb-2 text-center">
        Lịch sử điểm danh - {className}
      </h2>

      <div className="flex justify-center mb-4">
        <DatePicker
          value={date}
          onChange={(value) => setDate(value)}
          format="YYYY-MM-DD"
        />
      </div>

      {loading ? (
        <div className="flex justify-center mt-10">
          <Spin size="large" />
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {records.map((r) => (
            <div
              key={r._id}
              className="bg-white rounded-lg shadow p-4 flex flex-col gap-1"
            >
              <div className="font-semibold">
                {r.studentId.name} ({r.studentId.uid})
              </div>

              <div>
                {r.status === "present" ? (
                  <Tag color="green">Có mặt</Tag>
                ) : (
                  <Tag color="red">Vắng</Tag>
                )}
              </div>

              <div className="text-sm text-gray-500">
                Giờ điểm danh:{" "}
                {dayjs(r.timestamp).utcOffset(7).format("HH:mm:ss")}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AttendanceHistoryDetailsMob;
