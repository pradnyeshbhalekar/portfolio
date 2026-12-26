// Easter egg: two people slow dancing in one lit flat after sunset. They are painted only into the
// window by the PS5; the same flat on the home page never shows them.
const FLAT = { x: 228, y: 119, w: 5, h: 6 }; // a top-floor window, clear of the TV, of the front balcony block in skylineCity.js
const ROUND = 15000; // one dance, in ms
const SWAY = [[".....", ".#.#.", "#####", "##.##", "##.##", "#..##"], [".....", "#.#..", "#####", "##.##", "##.##", "##..#"]];
const KISS = [".....", ".##..", "####.", "####.", "####.", "#..#."];

// `day` is the drawn fraction of the day, 0 to 1; `still` holds one pose for visitors who prefer less motion
export function paintCouple(ctx, left, top, day, time, still) {
  const p = day < 0.4 ? day + 1 : day; // the night runs past midnight
  if (p < 0.72 || p > 1.15) return;
  const t = still ? 0 : time % ROUND;
  const pose = t > 11000 && t < 14000 ? KISS : SWAY[Math.floor(t / 900) % 2];
  const x0 = FLAT.x - left, y0 = FLAT.y - top;
  ctx.fillStyle = "#ffd36b"; ctx.fillRect(x0, y0, FLAT.w, FLAT.h);
  ctx.fillStyle = "#6b3f4e";
  pose.forEach((row, y) => [...row].forEach((c, x) => { if (c === "#") ctx.fillRect(x0 + x, y0 + y, 1, 1); }));
}
