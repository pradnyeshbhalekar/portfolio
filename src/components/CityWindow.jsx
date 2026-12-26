import React, { useEffect, useRef, useState } from "react";
import cloud from "../assets/sky/cloud.png";
import { CYCLE_MS, motionTime, skyTime, weatherAt } from "./skyClock";
import { paintBack, paintFog, paintFront } from "./weatherArt";
import { paintFireworks } from "./fireworksArt";
import { CITY_H, CITY_W } from "./skylineCity";
import { paintCouple } from "./hiddenCouple";
import "./CityWindow.css";

const DROP = 8; // sets the city a little lower in the glass, with the rooftops still clear of the TV
const FROM = 68; // the view starts at the clock tower, so the landmarks fall in the gaps around the sofa and TV
const SKIES = { // the same colours as DaySky.css
  evening: ["#1e1b4b", "#4b2f86", "#a94f96", "#f28d7d"],
  afternoon: ["#3347ad", "#6480e6", "#a5b8fa", "#d3dcff"],
  morning: ["#3a479f", "#8794e2", "#e6b8dc", "#ffcfb4"],
};
const STARS = Array.from({ length: 46 }, (_, i) => [(i * 0.618) % 1, ((i * 0.377) % 1) * 0.6, i % 6 === 0 ? 2 : 1]);
const STORM = [[-0.05, -14, 200], [0.24, -22, 220], [0.55, -12, 200], [0.8, -20, 210]];
const opacity = (el) => (el ? Number(getComputedStyle(el).opacity) : 0);

// treetops and lamps along the street, only visible from down here
function paintStreet(ctx, w, h, night, day) {
  for (let i = 0; i * 34 < w + 40; i++) {
    const x = i * 34 - 12 + ((i * 13) % 11), top = h - 20 - ((i * 7) % 10);
    [["#1d2b52", 0, 34], ["#28406a", 3, 26], ["#345a78", 7, 14]].forEach(([color, inset, width], k) => {
      ctx.fillStyle = color;
      ctx.fillRect(x + inset, top + 6 - k * 2, width, h); ctx.fillRect(x + inset + 4, top + 2 - k * 2, Math.max(4, width - 10), 6);
    });
    if (day > 0.02) { ctx.globalAlpha = day * 0.55; ctx.fillStyle = "#5fa88f"; ctx.fillRect(x + 4, top + 1, 20, 5); ctx.fillRect(x + 1, top + 6, 28, 7); ctx.globalAlpha = 1; }
  }
  for (let x = 58; x < w; x += 150) {
    ctx.fillStyle = "#12152f"; ctx.fillRect(x, h - 46, 2, 46); ctx.fillRect(x - 6, h - 47, 14, 2);
    [x - 7, x + 5].forEach((lx) => {
      ctx.fillStyle = "#3b4170"; ctx.fillRect(lx, h - 45, 4, 4);
      if (night < 0.02) return;
      ctx.fillStyle = "#ffdf9a"; ctx.globalAlpha = night; ctx.fillRect(lx, h - 45, 4, 4);
      [[4, 0.16], [8, 0.09], [13, 0.05]].forEach(([r, a]) => { ctx.globalAlpha = night * a; ctx.fillRect(lx + 2 - r, h - 43 - r, r * 2, r * 2); });
      ctx.globalAlpha = 1;
    });
  }
}

/* A live view of the home page's sky and city, copied from the real thing each tick,
   so the time, weather, moon phase, lights and people in it always match. */
export default function CityWindow() {
  const canvasRef = useRef(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current, ctx = canvas.getContext("2d");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // the terrace's layers never change, so each is looked up once
    const found = new Map();
    const all = (q) => { if (!found.get(q)?.length) found.set(q, [...document.querySelectorAll(q)]); return found.get(q); };
    const one = (q) => all(q)[0];
    const cloudImage = new Image(), storm = document.createElement("canvas");
    cloudImage.onload = () => { // a dark copy for bad weather
      storm.width = cloudImage.width; storm.height = cloudImage.height;
      const c = storm.getContext("2d");
      c.drawImage(cloudImage, 0, 0);
      c.globalCompositeOperation = "source-atop"; c.fillStyle = "rgba(74, 74, 120, 0.82)"; c.fillRect(0, 0, storm.width, storm.height);
    };
    cloudImage.src = cloud;
    // w x h in the drawing's own pixels, each `fine` screen pixels wide: the art stays chunky but can glide between them
    let w = 0, h = 0, fine = 1;
    const fit = () => {
      w = Math.min(CITY_W, Math.round(canvas.clientWidth)); h = Math.round(canvas.clientHeight);
      fine = Math.min(4, Math.max(1, Math.round((canvas.getBoundingClientRect().width / Math.max(1, w)) * Math.min(2, window.devicePixelRatio || 1))));
      canvas.width = w * fine; canvas.height = h * fine;
    };
    const units = (n) => ctx.setTransform(n * fine, 0, 0, n * fine, 0, 0);
    const snap = (v) => Math.round(v * fine) / fine;

    const draw = () => {
      const sky = one(".sky-layer")?.getBoundingClientRect();
      if (!sky || !w) return;
      const time = motionTime(), now = weatherAt(skyTime());
      // where something in the terrace's sky sits in this window, kept high so it clears the TV
      const place = (el) => { const b = el.getBoundingClientRect(); return [((b.left + b.width / 2 - sky.left) / sky.width) * w, ((b.top + b.height / 2 - sky.top) / sky.height) * h * 0.9]; };
      const put = (image, x, y, width, alpha) => {
        const ready = image && (image.width || image.naturalWidth);
        if (!ready || alpha <= 0.01) return;
        const height = (width * (image.naturalHeight || image.height)) / (image.naturalWidth || image.width);
        ctx.globalAlpha = alpha; ctx.drawImage(image, snap(x - width / 2), snap(y - height / 2), Math.round(width), Math.round(height)); ctx.globalAlpha = 1;
      };
      const wash = (stops, alpha) => {
        if (alpha <= 0.01) return;
        ctx.globalAlpha = alpha;
        const g = ctx.createLinearGradient(0, 0, 0, h * 0.85);
        stops.forEach((color, i) => g.addColorStop([0, 0.4, 0.75, 1][i], color));
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
        ctx.globalAlpha = 1;
      };
      ctx.imageSmoothingEnabled = false;
      units(1);
      wash(["#15153c", "#1a1a4e", "#1f1f5e", "#26266c"], 1);
      const night = opacity(one(".sky-night")), clear = opacity(one(".sky-bodies"));
      ctx.fillStyle = "#ffffff";
      STARS.forEach(([x, y, size], i) => { ctx.globalAlpha = night * clear * (0.45 + 0.4 * Math.sin(time / 700 + i * 2)); ctx.fillRect(Math.round(x * w), Math.round(y * h), size, size); });
      for (const phase of ["evening", "afternoon", "morning"]) wash(SKIES[phase], opacity(one(`.sky-${phase}`)));

      const sun = one(".sky-sun"), up = opacity(sun) * clear;
      if (up > 0.01) {
        const [x, y] = place(sun), [day, set] = sun.querySelectorAll("img");
        put(day, x, y, 40, up); put(set, x, y, 40, up * opacity(set));
      }
      const moon = one(".sky-moon"), risen = opacity(moon) * clear;
      if (risen > 0.01) {
        const [x, y] = place(moon);
        put(moon.querySelector("canvas"), x, y, 80, risen);
      }
      const cover = opacity(one(".sky-clouds")) * clear;
      if (cover > 0.01) all(".sky-cloud").forEach((el, i) => { const [x, y] = place(el); put(el, x, y * 0.8, 60 + (i % 3) * 14, cover); });

      if (!still) {
        units(2);
        paintBack(ctx, w / 2, h / 2, now, time);
        paintFireworks(ctx, w / 2, h / 2, skyTime(), time);
        units(1); ctx.globalAlpha = 1;
        if (now.gloom && storm.width) STORM.forEach(([x, y, width]) => put(storm, x * w + width / 2, y + width / 5, width, Math.min(1, now.gloom * 1.7)));
      }

      const left = Math.min(FROM, Math.round((CITY_W - w) / 2)), top = -DROP;
      all("canvas.city-layer").forEach((layer) => { // drawn in the page's own order: four times of day, snow, lights, people
        const alpha = opacity(layer);
        if (alpha > 0.01) { ctx.globalAlpha = alpha; ctx.drawImage(layer, -left, -top); }
      });
      ctx.globalAlpha = 1;
      paintCouple(ctx, left, top, (skyTime() % CYCLE_MS) / CYCLE_MS, time, still);
      paintStreet(ctx, w, h, Math.max(night, opacity(one(".city-evening")) * (1 - opacity(one(".city-afternoon"))) * (1 - opacity(one(".city-morning"))) * 0.8), Math.max(opacity(one(".city-afternoon")), opacity(one(".city-morning"))));
      if (!still) { units(2); paintFog(ctx, w / 2, h / 2, now, time); paintFront(ctx, w / 2, h / 2, now, time); }
      units(1); ctx.globalAlpha = 1;
    };

    fit();
    const resize = () => { fit(); draw(); };
    window.addEventListener("resize", resize);
    // smooth while it is on screen, at most 60 times a second; once a second if the visitor prefers less motion
    let frame = null, drawn = 0;
    const loop = (t) => {
      if (t - drawn > (still ? 1000 : 14)) { drawn = t; draw(); }
      frame = requestAnimationFrame(loop);
    };
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      frame = entry.isIntersecting ? requestAnimationFrame(loop) : null;
    });
    observer.observe(canvas);
    return () => { observer.disconnect(); cancelAnimationFrame(frame); window.removeEventListener("resize", resize); };
  }, []);

  return (
    <div className="cw-wall">
      <button type="button" className="cw-frame" aria-pressed={open} aria-label="Sliding window over the city" onClick={() => setOpen(!open)}>
        <canvas ref={canvasRef} data-city-view className="cw-view" />
        <span className="cw-balcony"><span className="cw-deck" /><span className="cw-glass" /></span>
        <span className="cw-sash cw-fixed" />
        <span className="cw-sash cw-slider"><span className="cw-handle" /></span>
      </button>
      <div className="cw-floor" />
    </div>
  );
}
