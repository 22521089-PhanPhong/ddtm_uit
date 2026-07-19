import { useDevice } from "../../hooks/UseDevice";
import ClassDetailsCom from "./ClassDetailsCom";
import ClassDetailsMob from "./ClassDetailsMob";

const ClassDetails = () => {
  const device = useDevice();
  return device === "mobile" ? <ClassDetailsMob /> : <ClassDetailsCom />;
};

export default ClassDetails;
