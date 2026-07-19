import { useDevice } from "../../hooks/UseDevice";
import ClassBoxCom from "./ClassBoxCom";
import ClassBoxMob from "./ClassBoxMob";

const ClassBox = () => {
  const device = useDevice();
  return device === "mobile" ? <ClassBoxMob /> : <ClassBoxCom />;
};

export default ClassBox;
