import { useEffect, useState } from "react";

export const useDevice = () => {
  const [device, setDevice] = useState("desktop");

  useEffect(() => {
    const checkDevice = () => {
      const w = window.innerWidth;
      if (w <= 640) setDevice("mobile");
      else setDevice("desktop");
    };

    checkDevice();
    window.addEventListener("resize", checkDevice);
    return () => window.removeEventListener("resize", checkDevice);
  }, []);

  return device;
};
export default useDevice;
