import { useEffect, useState } from "react";
import { CONFIG } from "../lib/layout";

export default function useIsMobile() {
  const [isMobile, setIsMobile] = useState(() => matchMedia(CONFIG.mobileQuery).matches);

  useEffect(() => {
    const mediaQueryList = matchMedia(CONFIG.mobileQuery);

    const updateIsMobile = () => setIsMobile(mediaQueryList.matches);

    mediaQueryList.addEventListener("change", updateIsMobile);
    return () => mediaQueryList.removeEventListener("change", updateIsMobile);
  }, []);

  return isMobile;
}
