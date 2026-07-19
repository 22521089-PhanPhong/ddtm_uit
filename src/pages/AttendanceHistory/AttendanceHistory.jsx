import { useDevice } from "../../hooks/UseDevice";
import AttendanceHistoryCom from "./AttendanceHistoryCom";
import AttendanceHistoryMob from "./AttendanceHistoryMob";

const AttendanceHistory = () => {
  const device = useDevice();
  return device === "mobile" ? (
    <AttendanceHistoryMob />
  ) : (
    <AttendanceHistoryCom />
  );
};

export default AttendanceHistory;
