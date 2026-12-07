import { useState, useEffect } from "react";

const useScrollIdle = (idleDelay = 200, scrollThreshold = 100) => {
  const [isIdle, setIsIdle] = useState(true);

  useEffect(() => {
    let idleTimeout: ReturnType<typeof setTimeout> | undefined;
    let lastScrollY = window.scrollY;

    const handleScroll = () => {
      const scrollY = window.scrollY;
      if (Math.abs(scrollY - lastScrollY) <= scrollThreshold) return;

      setIsIdle(false);
      lastScrollY = scrollY;
      clearTimeout(idleTimeout);
      idleTimeout = setTimeout(() => setIsIdle(true), idleDelay);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      clearTimeout(idleTimeout);
    };
  }, [idleDelay, scrollThreshold]);

  return isIdle;
};

export default useScrollIdle;
