import React, { useEffect, useRef } from "react";
import { motionTime, skyTime } from "./skyClock";
import { paintFireworks } from "./fireworksArt";

const PX = 3;            // screen pixels per firework pixel
// Small, far-off fireworks behind the skyline on clear nights.
export default function Fireworks() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current, ctx = canvas.getContext("2d");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const fit = () => { canvas.width = Math.ceil(canvas.clientWidth / PX); canvas.height = Math.ceil(canvas.clientHeight / PX); };
    fit();
    window.addEventListener("resize", fit);
    let dirty = false, timer = null;
    const tick = () => {
      if (dirty) { ctx.clearRect(0, 0, canvas.width, canvas.height); dirty = false; }
      dirty = paintFireworks(ctx, canvas.width, canvas.height, skyTime(), motionTime());
    };
    const observer = new IntersectionObserver(([entry]) => {
      clearInterval(timer);
      timer = entry.isIntersecting ? setInterval(tick, 50) : null;
    });
    observer.observe(canvas);
    return () => { observer.disconnect(); clearInterval(timer); window.removeEventListener("resize", fit); };
  }, []);
  return <canvas ref={ref} aria-hidden="true" className="absolute inset-0 w-full h-full pointer-events-none pixel-perfect" />;
}
