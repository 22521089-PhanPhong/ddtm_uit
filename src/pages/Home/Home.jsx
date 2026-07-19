import { useDevice } from "../../hooks/UseDevice";
import HomeCom from "./HomeCom";
import HomeMob from "./HomeMob";

const Home = () => {
  const device = useDevice();
  return device === "mobile" ? <HomeMob /> : <HomeCom />;
};

export default Home;
