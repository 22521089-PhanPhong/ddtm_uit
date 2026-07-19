import { useDevice } from "../../hooks/UseDevice";
import StudentClassBoxCom from "./StudentClassBoxCom";
import StudentClassBoxMob from "./StudentClassBoxMob";

const StudentClassBox = () => {
  const device = useDevice();
  return device === "mobile" ? <StudentClassBoxMob /> : <StudentClassBoxCom />;
};

export default StudentClassBox;
