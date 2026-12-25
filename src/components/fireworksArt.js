import { CYCLE_MS, dice, weatherAt } from "./skyClock";

const LAUNCH = 900, BURST = 2100; // ms climbing, ms opening and fading
// Two or three in every minute and a half of night, each at a random moment within its slot.
const LAP = 90000, SLOTS = [[0.06, 0.24], [0.4, 0.58], [0.72, 0.92]];
const COLORS = [["#ff86c8", "#ffd3ec"], ["#4fe3f5", "#d6fbff"], ["#b79bff", "#efe6ff"], ["#ffd36b", "#fff3cf"], ["#ff9270", "#ffe0d2"]];

const pseudo = (n) => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };

function paintShell(ctx, w, h, seed, age) {
  const small = Math.min(1, w / 340 + 0.4);
  const x = Math.round(w * (0.08 + pseudo(seed) * 0.84)), top = h * (0.16 + pseudo(seed + 1) * 0.2), ground = h * 0.62;
  const [color, pale] = COLORS[Math.floor(pseudo(seed + 2) * COLORS.length)];
  const dot = (px, py, alpha, c, size = 1) => { ctx.globalAlpha = Math.max(0, Math.min(1, alpha)); ctx.fillStyle = c; ctx.fillRect(Math.round(px), Math.round(py), size, size); };

  if (age < LAUNCH) { // a spark climbing from somewhere behind the buildings
    const at = (a) => ground + (top - ground) * (1 - (1 - a) ** 2);
    for (let k = 0; k < 5; k++) dot(x, at(Math.max(0, age / LAUNCH - k * 0.03)), 0.8 - k * 0.16, k ? color : pale);
    return;
  }

  const t = (age - LAUNCH) / BURST, kind = pseudo(seed + 3);
  const willow = kind > 0.72, ring = kind < 0.28;
  const radius = (18 + pseudo(seed + 4) * 11) * small, rays = ring ? 20 : 18;
  const at = (angle, reach, q) => { // quick to open, then drifting down
    const open = reach * radius * (1 - (1 - q) ** 3), fall = q * q * (willow ? 16 : 7) * small;
    return [x + Math.cos(angle) * open, top + Math.sin(angle) * open + fall];
  };
  for (const [reach, count] of ring ? [[1, rays]] : [[1, rays], [0.64, 13], [0.3, 7]]) {
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + reach * 2;
      const twinkle = t > 0.55 && (i + Math.floor(age / 120)) % 3 === 0 ? 0.35 : 1;
      const trail = willow ? 8 : 5;
      for (let k = trail; k >= 0; k--) {
        const q = t - k * 0.035;
        if (q <= 0) continue;
        const [px, py] = at(angle, reach, q);
        dot(px, py, (1 - t) * 2.6 * twinkle * (1 - k / (trail + 1)), k || t > 0.4 ? (willow ? "#ffd36b" : color) : pale, k === 0 && t < 0.6 && reach === 1 ? 2 : 1);
      }
    }
  }
  // a soft, blocky glow on the sky around the burst
  for (const [size, alpha] of [[1.3, 0.05], [0.9, 0.06], [0.5, 0.08]]) {
    const r = Math.round(radius * size);
    ctx.globalAlpha = alpha * Math.max(0, 1 - t * 1.4) * Math.min(1, t * 8); ctx.fillStyle = color;
    for (let y = -r; y <= r; y += 2) { const half = Math.round(Math.sqrt(r * r - y * y) / 2) * 2; ctx.fillRect(x - half, Math.round(top) + y, half * 2, 2); }
  }
  if (t < 0.25) dot(x - 1, top - 1, 1 - t * 4, pale, 3);
}

// Paints whatever is in the air right now; tells you if there was anything.
export function paintFireworks(ctx, w, h, time, motion) {
  const p = (time / CYCLE_MS) % 1;
  if ((p > 0.12 && p < 0.95) || weatherAt(time).gloom > 0.1) return false; // dark, clear skies only
  let drawn = false;
  const lap = Math.floor(motion / LAP);
  SLOTS.forEach(([from, to], i) => {
    if (i === 2 && dice(lap, 20) < 0.5) return;
    const age = motion - (lap + from + dice(lap, 21 + i) * (to - from)) * LAP;
    if (age < 0 || age > LAUNCH + BURST) return;
    paintShell(ctx, w, h, Math.floor(dice(lap, 31 + i) * 10000), age);
    drawn = true;
  });
  ctx.globalAlpha = 1;
  return drawn;
}
