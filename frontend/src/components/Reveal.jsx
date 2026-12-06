import { useEffect, useRef, useState } from "react";
// sideways slides only from md up, so phones never get horizontal overflow
const FROM = { up: "translate-y-8", left: "translate-y-8 md:translate-y-0 md:-translate-x-10", right: "translate-y-8 md:translate-y-0 md:translate-x-10", zoom: "scale-95" };
export default function Reveal({ from = "up", delay = 0, className = "", children }) {
  const ref = useRef(), [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!("IntersectionObserver" in window)) return setOn(true);
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { threshold: 0.12 });
    io.observe(el); return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} style={{ transitionDelay: `${delay}ms` }}
      className={`transition duration-700 ease-out ${on ? "opacity-100 translate-x-0 md:translate-x-0 translate-y-0 md:translate-y-0 scale-100" : "opacity-0 " + FROM[from]} ${className}`}>
      {children}
    </div>
  );
}
