import { useDevice } from "../../hooks/UseDevice";
import AttendanceHistoryDetailsCom from "./AttendanceHistoryDetailsCom";
import AttendanceHistoryDetailsMob from "./AttendanceHistoryDetailsMob";

const AttendanceHistoryDetails = () => {
  const device = useDevice();
  return device === "mobile" ? (
    <AttendanceHistoryDetailsMob />
  ) : (
    <AttendanceHistoryDetailsCom />
  );
};

export default AttendanceHistoryDetails;
