import React, { useEffect, useRef } from "react";
import moon from "../assets/first/moon.png";
import { CYCLE_MS, skyTime } from "./skyClock";

const SIZE = 104;
const CELL = 2;     // shade in chunky pixels, like the moon's own texture
const TILT = -0.42; // lean the shadow, so half and crescent moons don't look sliced
const NIGHT = [30, 30, 92]; // night sky mixed into the texture: turns its yellow into cream
const SHADOW = [92, 98, 168];

// Tonight's real phase (0 new, .5 full), counted from the new moon of 6 January 2000. It changes at midday,
// while the moon is out of sight, and always leaves a sliver to see.
const phaseFor = (time) => {
  const night = Math.floor(time / CYCLE_MS + 0.5), age = (((night - 10962.76) / 29.530588) % 1 + 1) % 1;
  return Math.abs(age - 0.5) < 0.03 ? 0.5 : Math.min(0.9, Math.max(0.1, age));
};

export default function Moon() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const ctx = canvasRef.current.getContext("2d", { willReadFrequently: true });
    const image = new Image();
    let source = null, disc = null, shown = null;

    const draw = () => {
      const phase = phaseFor(skyTime());
      if (!source || phase === shown) return;
      shown = phase;
      const out = ctx.createImageData(SIZE, SIZE);
      const edge = Math.cos(phase * 2 * Math.PI); // where the shadow crosses the disc
      const side = phase < 0.5 ? 1 : -1; // lit from the right while growing, from the left while shrinking
      const cos = Math.cos(TILT), sin = Math.sin(TILT);
      for (let i = 0; i < SIZE * SIZE; i++) {
        if (source.data[i * 4 + 3] < 128) continue;
        const cx = Math.floor((i % SIZE) / CELL), cy = Math.floor(i / SIZE / CELL);
        const x = ((cx + 0.5) * CELL - disc.x) / disc.r, y = ((cy + 0.5) * CELL - disc.y) / disc.r;
        const u = (x * cos + y * sin) * side, v = y * cos - x * sin;
        const depth = u - edge * Math.sqrt(Math.max(0, 1 - v * v));
        // full light, two dimmer bands with a dithered seam, then shadow
        const d = depth + ((cx + cy) % 2 ? 0.02 : -0.02);
        const light = phase === 0.5 || d > 0.16 ? 1 : d > 0.08 ? 0.8 : d > 0 ? 0.5 : 0;
        for (let ch = 0; ch < 3; ch++) out.data[i * 4 + ch] = light ? 255 - ((255 - source.data[i * 4 + ch]) * (255 - NIGHT[ch])) / 255 : SHADOW[ch];
        out.data[i * 4 + 3] = light ? 255 * light : 34;
      }
      ctx.putImageData(out, 0, 0);
    };

    image.onload = () => {
      ctx.drawImage(image, 0, 0, SIZE, SIZE);
      source = ctx.getImageData(0, 0, SIZE, SIZE);
      let x0 = SIZE, x1 = 0, y0 = SIZE, y1 = 0;
      for (let i = 0; i < SIZE * SIZE; i++) {
        if (source.data[i * 4 + 3] < 128) continue;
        const x = i % SIZE, y = Math.floor(i / SIZE);
        x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1);
      }
      disc = { x: (x0 + x1) / 2, y: (y0 + y1) / 2, r: Math.max(x1 - x0, y1 - y0) / 2 };
      draw();
    };
    image.src = moon;
    const timer = setInterval(draw, 500);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="sky-moon absolute right-[6%] top-[3.5%] w-24 h-24 sm:w-36 sm:h-36 md:w-44 md:h-44 lg:w-52 lg:h-52 pointer-events-none">
      <canvas ref={canvasRef} width={SIZE} height={SIZE} role="img" aria-label="moon" className="absolute inset-0 w-full h-full pixel-perfect" />
    </div>
  );
}
