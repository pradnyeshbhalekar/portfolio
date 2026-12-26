// Easter egg: two people slow dancing on a lit balcony after sunset, with a kiss at the end of each dance.
// They are painted only into the window by the PS5; the same balcony on the home page never shows them.
const BALCONY = { x: 207, y: 118, w: 18, bar: 213, rail: 123 }; // top floor of the front balcony block in skylineCity.js
const ROUND = 15000; // one dance, in ms
const COLORS = { H: "#2a1a1c", W: "#7a3b22", S: "#ffcfa3", B: "#3f6fd8", P: "#f0568f", L: "#2b2f55" };
// waist up above the railing; the last row is their legs, seen between its bars
const DANCE = [".HH.WW.", ".HS.SW.", ".BBBPW.", ".BBPPP.", ".BBPPP.", ".LL.PP."];
const KISS = ["..HHWW.", "..HSSW.", ".BBBPW.", ".BBPPP.", ".BBPPP.", ".LL.PP."];

// `day` is the drawn fraction of the day, 0 to 1; `still` holds one pose for visitors who prefer less motion
export function paintCouple(ctx, left, top, day, time, still) {
  const p = day < 0.4 ? day + 1 : day; // the night runs past midnight
  if (p < 0.72 || p > 1.15) return;
  const t = still ? 0 : time % ROUND, kissing = t > 11000 && t < 14000;
  const { x, y, w, bar, rail } = BALCONY;
  const dot = (px, py, color) => { ctx.fillStyle = color; ctx.fillRect(px - left, py - top, 1, 1); };
  const open = (px, py) => py < rail || (py > rail && px % 2 === 1); // not behind the railing
  for (let py = y; py < rail + 3; py++) for (let px = x; px < x + w; px++) if (px !== bar && open(px, py)) dot(px, py, "#ffd98a"); // the room is lit
  const x0 = 214 + (kissing ? 0 : Math.floor(t / 900) % 2); // swaying from foot to foot
  (kissing ? KISS : DANCE).forEach((row, j) => [...row].forEach((c, i) => {
    if (c === ".") return;
    for (const py of j < 5 ? [y + j] : [rail + 1, rail + 2]) if (open(x0 + i, py)) dot(x0 + i, py, COLORS[c]);
  }));
}
