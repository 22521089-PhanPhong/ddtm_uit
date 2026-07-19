import { useDevice } from "../../hooks/UseDevice";
import AttendanceCom from "./AttendanceCom";
import AttendanceMob from "./AttendanceMob";

const Attendance = () => {
  const device = useDevice();

  return device === "mobile" ? <AttendanceMob /> : <AttendanceCom />;
};

export default Attendance;
