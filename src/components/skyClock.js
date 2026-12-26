export const CYCLE_MS = 64000; // the length of one day in sky units; keep in step with DaySky.css

/* The sky follows the visitor's own clock. Local hours map onto the drawn day like this, so sunrise,
   sunset and dark land at believable times. Fractions are positions in DaySky.css's keyframes. */
const HOURS = [[0, 0], [5.5, 0.155], [7, 0.25], [12, 0.5], [17, 0.68], [18.75, 0.82], [20, 0.95], [24, 1]];
const SKIP_MS = 2 * 3600000; // one press of fast-forward
const DAY_MS = 86400000;

let shift = 0, target = 0, run = null; // how far ahead of the real clock the sky is, and where it is heading
const listeners = new Set();

const localMs = (ms) => ms - new Date(ms).getTimezoneOffset() * 60000;
const hourOf = (ms) => ((localMs(ms) % DAY_MS) + DAY_MS) % DAY_MS / 3600000;
export const skyDate = () => new Date(Date.now() + shift);

// Where the sky is: whole days since 1970 (local) plus the drawn fraction of today, in sky units.
export function skyTime() {
  const now = Date.now() + shift, hour = hourOf(now);
  const k = HOURS.findIndex(([h]) => h > hour), [h0, f0] = HOURS[k - 1], [h1, f1] = HOURS[k];
  return (Math.floor(localMs(now) / DAY_MS) + f0 + ((hour - h0) / (h1 - h0)) * (f1 - f0)) * CYCLE_MS;
}
// For things that move at their own pace whatever the hour: rain, people, fireworks, twinkling.
export const motionTime = () => performance.now();

export const isShifted = () => target !== 0;

/* Eases towards the target and carries its speed over when the target moves, so quick clicks run
   together into one smooth sweep instead of starting again each time. */
let speed = 0, last = 0, ease = 0;
function glide(to, seconds) {
  target = to;
  ease = seconds;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) shift = target;
  if (run === null) { last = performance.now(); run = requestAnimationFrame(step); }
  listeners.forEach((tell) => tell());
}
function step() {
  const now = performance.now(), dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000)), k = 2 / ease;
  last = now;
  // a critically damped spring: quick, no overshoot
  const gap = shift - target, pull = (speed + k * gap) * dt, fade = Math.exp(-k * dt);
  speed = (speed - k * pull) * fade;
  shift = target + (gap + pull) * fade;
  if (Math.abs(shift - target) < 20000 && Math.abs(speed) < 200000) { shift = target; speed = 0; run = null; }
  else run = requestAnimationFrame(step);
  listeners.forEach((tell) => tell());
}
export const fastForward = () => glide(target + SKIP_MS, 0.2);
// Home by the shortest way round the clock: never more than half a day, however far ahead we were.
export function backToNow() {
  shift -= Math.round(shift / DAY_MS) * DAY_MS;
  glide(0, 0.28);
}
export function onSkyChange(tell) {
  listeners.add(tell);
  return () => listeners.delete(tell);
}

// Every visit gets its own seed, so no two visits play out the same.
export const SEED = Math.floor(Math.random() * 1e6);
// A repeatable random number (0–1) for this visit: same day and same salt, same answer.
export function dice(day, salt) {
  let n = Math.imul(day * 7919 + salt * 104729 + SEED, 0x9e3779b1);
  n = Math.imul(n ^ (n >>> 15), 0x85ebca6b);
  n = Math.imul(n ^ (n >>> 13), 0xc2b2ae35);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

/* Each day rolls its own weather, at its own time and for its own length. Rain comes about one day in seven; snow is rarer still.
   Within a day: .17–.25 sunrise · .47–.62 afternoon · .70–.83 sunset · .93–1.17 night */
const RAIN = 0.15, SNOW = 0.045, FOG = 0.12, CLOUD = 0.14; // chance of each; the other days stay clear
const rolled = new Map();
function spellsFor(day) {
  if (rolled.has(day)) return rolled.get(day);
  const roll = dice(day, 1), between = (a, b, salt) => a + dice(day, salt) * (b - a);
  let spells = [];
  if (roll < RAIN) {
    const from = day + between(0.25, 0.68, 2), to = from + between(0.14, 0.26, 3), heavy = dice(day, 4) < 0.4;
    spells = [{ from, to, rain: heavy ? 1 : 0.75, gloom: heavy ? 1 : 0.7, storm: heavy ? 1 : 0 }];
    if (to < day + 0.6) spells.push({ from: to - 0.02, to: to + 0.12, rainbow: 1 }); // the sun is still up
  } else if (roll < RAIN + SNOW) {
    const from = day + between(0.2, 0.6, 2);
    spells = [{ from, to: from + between(0.25, 0.45, 3), snow: 1, gloom: 0.45 }];
  } else if (roll < RAIN + SNOW + FOG) {
    const from = day + between(0.13, 0.22, 2);
    spells = [{ from, to: from + between(0.14, 0.26, 3), fog: 1, gloom: 0.15 }];
  } else if (roll < RAIN + SNOW + FOG + CLOUD) {
    const from = day + between(0.25, 0.55, 2);
    spells = [{ from, to: from + between(0.12, 0.25, 3), gloom: between(0.25, 0.5, 4) }];
  }
  rolled.set(day, spells);
  return spells;
}
const EASE = 0.035;
export function weatherAt(time) {
  const now = { rain: 0, snow: 0, fog: 0, gloom: 0, storm: 0, rainbow: 0, settled: 0 };
  const d = time / CYCLE_MS, day = Math.floor(d);
  for (const spell of [...spellsFor(day - 1), ...spellsFor(day)]) { // yesterday's may run past midnight
    const k = Math.max(0, Math.min(1, (d - spell.from) / EASE, (spell.to - d) / EASE));
    for (const key of Object.keys(now)) if (spell[key]) now[key] = Math.max(now[key], spell[key] * k);
    // snow settles slowly and melts slowly
    if (spell.snow) now.settled = Math.max(now.settled, Math.max(0, Math.min(1, (d - spell.from - 0.03) / 0.15, (spell.to + 0.14 - d) / 0.14)));
  }
  return now;
}
