import React, { useEffect, useRef } from "react";
import cloud from "../assets/sky/cloud.png";
import { motionTime, skyTime, weatherAt } from "./skyClock";
import { paintBack, paintFog, paintFront } from "./weatherArt";

const PX = 3; // screen pixels per weather pixel

function useWeatherCanvas(paint) {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current, ctx = canvas.getContext("2d");
    const fit = () => { canvas.width = Math.ceil(canvas.clientWidth / PX); canvas.height = Math.ceil(canvas.clientHeight / PX); };
    fit();
    window.addEventListener("resize", fit);
    let timer = null, dirty = true;
    const tick = () => {
      const now = weatherAt(skyTime());
      const active = now.rain || now.snow || now.fog || now.gloom || now.rainbow;
      if (!active && !dirty) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.globalAlpha = 1;
      if (active) paint(ctx, canvas.width, canvas.height, now, motionTime());
      if (paint === paintBack) canvas.parentElement.parentElement.style.setProperty("--gloom", now.gloom.toFixed(2));
      dirty = Boolean(active);
    };
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const observer = new IntersectionObserver(([entry]) => {
      clearInterval(timer);
      timer = entry.isIntersecting && !still ? setInterval(tick, 40) : null;
    });
    observer.observe(canvas);
    return () => { observer.disconnect(); clearInterval(timer); window.removeEventListener("resize", fit); };
  }, [paint]);
  return ref;
}

const STORM_CLOUDS = [[-4, -3, 30], [18, 2, 26], [39, -4, 32], [62, 1, 27], [80, -3, 30], [8, 10, 20], [52, 11, 21]];

export function WeatherBack() {
  const ref = useWeatherCanvas(paintBack);
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
      <canvas ref={ref} className="absolute inset-0 w-full pixel-perfect" style={{ height: "calc(100% - 3rem)" }} />
      <div className="storm-clouds absolute inset-0">
        {STORM_CLOUDS.map(([left, top, width], i) => (
          <img key={i} src={cloud} alt="" draggable={false} className="absolute pixel-perfect" style={{ left: `${left}%`, top: `${top}%`, width: `${width}vw`, minWidth: "170px" }} />
        ))}
      </div>
    </div>
  );
}
export function WeatherFront() {
  const ref = useWeatherCanvas(paintFront);
  return <div className="absolute inset-0 pointer-events-none" aria-hidden="true"><canvas ref={ref} className="absolute inset-0 w-full h-full pixel-perfect" /></div>;
}
export function Fog() {
  const ref = useWeatherCanvas(paintFog);
  return <div className="absolute inset-0 z-[52] pointer-events-none" aria-hidden="true"><canvas ref={ref} className="absolute inset-0 w-full h-full pixel-perfect" /></div>;
}
