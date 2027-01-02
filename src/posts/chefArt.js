import { drawLoaf } from "./loafArt";

/* Pradnyesh in his rooftop kitchen, drawn pixel by pixel on a small canvas that CSS scales up: a stove on
   the left, a barbecue on the right, and him walking between them. Everything is worked out from the frame
   number, so any frame can be drawn on its own. */
export const WORLD = 146, HEIGHT = 74, FPS = 12, LOOP = 36;
// where he stands (his left edge), the middle of each cooker, and where Loaf waits meanwhile
export const PLACES = { stove: { stand: 56, middle: 29, cat: 97 }, grill: { stand: 84, middle: 127, cat: 68 } };
const TOP = 57; // the top of the stove
const PAN_X = 28, PAN_Y = 48;
const GRILL_X = 112, GRILL_W = 30, GRATE = 51;

/* One loop: three shakes, back and forth, then a big toss. x and tip (the far edge going up) per frame. */
const SHAKE = [0, -3, -5, -4, -1, 2, 3, 2];
const TOSS_X = [0, 2, 4, 3, -3, -7, -6, -3, -1, 0, 0, 0];
const TOSS_TIP = [0, 0, -1, -1, 1, 4, 5, 3, 1, 0, -1, 0];
const TOSS_AT = 24, LAUNCH = TOSS_AT + 5, LAND = TOSS_AT + 11;

function pose(f) {
  if (f < TOSS_AT) return { x: SHAKE[f % 8], tip: [0, 1, 1, 0, 0, -1, 0, 0][f % 8] };
  return { x: TOSS_X[f - TOSS_AT], tip: TOSS_TIP[f - TOSS_AT] };
}

// how high the pan's fire is, 0 to 1: a simmer, a lick on each shake, a whoosh on the toss
function panFire(frame, burst) {
  const f = frame % LOOP;
  const since = f >= LAUNCH - 1 ? f - LAUNCH + 1 : f + LOOP - LAUNCH + 1;
  const whoosh = since < 13 ? Math.min(1, (since + 1) / 3) * Math.max(0, 1 - Math.max(0, since - 4) / 8) : 0;
  const lick = f < TOSS_AT && f % 8 > 1 && f % 8 < 6 ? 0.34 : 0.16;
  return Math.max(lick, whoosh, burst);
}

const noise = (a, b) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n); };

// What's in the pan, on a bed of noodles. `at` is how far from the middle, `up` how high it flies.
const FOOD = [
  { at: -8, up: 17, art: [".GGgG.", "GgGGGg", "gGGgGG", ".gGGg.", "..ll..", "..ll.."] }, // broccoli
  { at: 7, up: 19, art: [".nnnnn.", "ncccccn", "ncncncn", "..ccc..", "..ccc.."] }, // mushroom
  { at: -2, up: 29, art: ["..ooo..", ".oOoOo.", "oo...Oo", "oO...oo", ".t..oO.", "tt....."] }, // shrimp
  { at: 3, up: 23, art: ["rr...", "rwr..", ".rwr.", "..rrr", "...rr"] }, // red pepper
  { at: -5, up: 23, art: [".aaa.", "aAaAa", "aaAaa", ".aaa."] }, // carrot
  { at: 10, up: 13, art: ["yy..", ".yyy", "..yy"] }, // yellow pepper
];
const INK = { w: "#ff9d8c", y: "#ffd84a", g: "#2f8a3f", c: "#f6e8cc", r: "#e2483d", G: "#58b54a", l: "#b9dd8a", n: "#a56f45", o: "#ffa27e", O: "#f0694a", t: "#c93f2c", a: "#ff9130", A: "#ffbf6b", m: "#b5532e", d: "#5a2416", s: "#d9c08a", e: "#7a3b20" };

function flame(px, x, base, height, f, seed) {
  // three tongues inside one another
  for (const [color, scale] of [["#e8452c", 1], ["#ff8a24", 0.72], ["#ffd24a", 0.44], ["#fff3c4", 0.2]]) {
    const h = Math.round(height * scale * (0.65 + 0.5 * noise(x + seed, Math.floor(f / 1.5))));
    if (h > 0) px(color, x, base - h, 1, h);
  }
}

const SKIN = "#fdbb8c", SHADE = "#eb9a6c", BLACK = "#17151c", SWEATER = "#26242c", APRON = "#f0e4c4", CREASE = "#cfc09a";
const HAIR = "#3a1a10", HAIR_LIGHT = "#5c2c14", JEANS = "#a9d5dc", SEAM = "#7ba6b4";

/* Him, standing and facing left. `B` is his left edge; the cooking arm is drawn separately, over whatever he is holding. */
function drawBody(px, B, { hot, up, nod = 0 }) {
  for (const [x, w] of [[B + 13, 9], [B + 3, 10]]) { px(BLACK, x, 53, w, 21); px(SEAM, x + 1, 55, w - 2, 19); px(JEANS, x + 2, 56, w - 3, 18); }
  px(BLACK, B + 2, 30, 21, 25); px(BLACK, B + 4, 29, 17, 1);
  px(SWEATER, B + 3, 31, 19, 23);
  px(SKIN, B + 9, 27, 7, 4); px(SHADE, B + 9, 28, 7, 1);
  px(APRON, B + 7, 38, 12, 23); px(CREASE, B + 7, 60, 12, 1); px(APRON, B + 8, 31, 1, 7); px(APRON, B + 17, 31, 1, 7);
  px(CREASE, B + 9, 46, 8, 1); px(CREASE, B + 9, 46, 1, 6); px(CREASE, B + 16, 46, 1, 6); px(CREASE, B + 9, 52, 8, 1);
  if (hot) px("#6b3a2a", B + 2, 31, 1, 22);
  // the resting arm
  px(BLACK, B + 21, 32, 5, 19); px(SWEATER, B + 22, 33, 3, 17); px(SKIN, B + 21, 51, 5, 5); px(SHADE, B + 21, 55, 5, 1);
  drawHead(px, B, 4 + nod, { hot, up });
}

function drawHead(px, H, hy, { hot, up }) {
  const lit = hot ? "#ffd7a0" : SKIN;
  px(lit, H + 3, hy + 9, 2, 15); px(SKIN, H + 5, hy + 9, 13, 15); px(SKIN, H + 6, hy + 24, 11, 1); px(SHADE, H + 7, hy + 25, 9, 1);
  px(lit, H + 1, hy + 15, 2, 4); px(SHADE, H + 2, hy + 16, 1, 2);
  px(SKIN, H + 18, hy + 14, 4, 6); px(SHADE, H + 19, hy + 15, 2, 4); px(BLACK, H + 18, hy + 20, 2, 1);
  // hair
  px(HAIR, H + 6, hy, 12, 2); px(HAIR, H + 4, hy + 2, 18, 2); px(HAIR, H + 2, hy + 4, 21, 2); px(HAIR, H, hy + 6, 24, 5);
  px(HAIR, H + 1, hy + 11, 3, 3); px(HAIR, H + 17, hy + 11, 7, 3); px(HAIR, H + 21, hy + 14, 3, 3);
  px(HAIR_LIGHT, H + 6, hy + 2, 5, 2); px(HAIR_LIGHT, H + 13, hy + 2, 5, 2); px(HAIR_LIGHT, H + 3, hy + 5, 6, 2); px(HAIR_LIGHT, H + 12, hy + 4, 7, 2);
  px(HAIR_LIGHT, H + 2, hy + 7, 3, 2); px(HAIR_LIGHT, H + 8, hy + 6, 3, 3); px(HAIR_LIGHT, H + 16, hy + 7, 4, 2);
  px(SKIN, H + 5, hy + 10, 3, 1); px(SKIN, H + 11, hy + 10, 2, 1); px(SKIN, H + 15, hy + 10, 2, 1);
  // brows go up with the food
  const brow = hy + (up ? 10 : 11);
  px(HAIR, H + 4, brow, 5, 1); px(HAIR, H + 11, brow, 5, 1);
  // black shades, with the sky in them, or the fire when it flares
  px(BLACK, H + 3, hy + 13, 15, 2); px(BLACK, H + 17, hy + 14, 2, 1);
  for (const gx of [H + 3, H + 10]) {
    px(BLACK, gx, hy + 13, 7, 4); px(BLACK, gx + 1, hy + 17, 5, 1);
    px("#34324a", gx + 1, hy + 14, 5, 1);
    if (hot) { px("#ff8a24", gx + 1, hy + 15, 2, 2); px("#ffd24a", gx + 1, hy + 16, 1, 1); px("#ff8a24", gx + 3, hy + 16, 1, 1); px("#e8452c", gx + 1, hy + 14, 1, 1); }
    else { px("#f7f3e8", gx + 1, hy + 14, 2, 1); px("#8f8cb0", gx + 1, hy + 15, 1, 1); }
  }
  // nose and mouth: a smirk that opens on the toss
  px(SHADE, H + 8, hy + 19, 2, 1);
  if (up) { px("#7c2f2a", H + 7, hy + 21, 5, 2); px("#f7f3e8", H + 8, hy + 21, 3, 1); }
  else { px("#c9724f", H + 6, hy + 22, 5, 1); px("#c9724f", H + 11, hy + 21, 1, 1); }
}

/* Him, walking to the left, side on. `stride` is where he is in the step, in radians: 0 is legs furthest apart. */
function drawWalk(ink, B, stride) {
  const swing = Math.cos(stride), bob = Math.round(1.3 * Math.cos(stride * 2)); // lowest at full stretch, tallest as the legs pass
  const px = (color, x, y, w, h) => ink(color, x, y + bob, w, h);
  // way: 1 for the near leg, -1 for the far one; the leg coming forward bends at the knee
  const leg = (way, cloth, seam) => {
    const lift = Math.max(0, Math.sin(stride) * way) * 3;
    for (let y = 52; y < HEIGHT; y++) {
      const down = (y - 52) / 14, x = B + 7 - way * swing * 8 * down - lift * Math.sin(Math.min(1, down) * Math.PI * 0.5);
      ink(BLACK, x, y, 11, 1); ink(seam, x + 1, y, 9, 1); ink(cloth, x + 2, y, 7, 1);
    }
  };
  // way as for the legs, and always the opposite of the leg on the same side; elbows bend more in front
  const arm = (way, sleeve) => {
    const s = way * swing, front = Math.max(0, -s), x = B + 12;
    drawArm(px, [x, 34], [x + 1 + s * 5, 43], [x + 1 + s * 9 - front * 2, 51 - front * 5], false, sleeve);
  };

  arm(-1, "#1f1d25");
  leg(-1, "#86b3c0", "#5f8a98");
  leg(1, JEANS, SEAM);
  px(BLACK, B + 4, 30, 17, 25); px(BLACK, B + 6, 29, 13, 1); px(SWEATER, B + 5, 31, 15, 23);
  px(SKIN, B + 8, 27, 7, 4); px(SHADE, B + 8, 28, 7, 1);
  // the apron from the side: its hem lags behind the legs, and the bow at the back flaps
  for (let y = 37; y < 60; y++) px(y === 59 ? CREASE : APRON, B + 3 + Math.max(0, (y - 48) / 11) * swing * 1.5, y, 10, 1);
  px(CREASE, B + 13, 45, 7, 1); px(APRON, B + 8, 31, 1, 6);
  const flap = Math.round(Math.sin(stride * 2));
  px(APRON, B + 20, 43 + flap, 3, 2); px(APRON, B + 20, 46 - flap, 4, 2); px(CREASE, B + 19, 44, 2, 3);
  drawHead(px, B - 1, 4 + (Math.cos(stride * 2 - 0.9) > 0.6 ? 1 : 0), { hot: false, up: false }); // the head nods a moment after the step
  arm(1, "#35323e");
}

// shoulder to elbow to hand, all in his own left-facing coordinates
function drawArm(px, shoulder, elbow, hand, hot, sleeve = SWEATER) {
  const joints = [shoulder, elbow, hand];
  for (const [color, w] of [[BLACK, 6], [sleeve, 4]]) {
    joints.slice(1).forEach(([x2, y2], j) => {
      const [x1, y1] = joints[j];
      for (let s = 0; s <= 14; s++) px(color, x1 + ((x2 - x1) * s) / 14 - w / 2 + 1, y1 + ((y2 - y1) * s) / 14 - w / 2, w, w);
    });
  }
  const [x, y] = hand;
  px(hot ? "#ffd7a0" : SKIN, x - 4, y - 3, 5, 5); px(SHADE, x - 4, y + 1, 5, 1); px(SHADE, x - 2, y - 1, 1, 2);
}

/* The stove, with the pan on it. Returns where the pan's handle ends. */
function drawStove(px, f, { dx, tip, heat, flying }) {
  const hot = heat > 0.45;
  px("#17182a", 7, TOP, 44, 17); px("#4a4e78", 8, TOP + 1, 42, 16); px("#7d83b0", 7, TOP, 44, 1); px("#5d628f", 8, TOP + 1, 42, 1);
  for (const x of [12, 18, 38, 44]) { px("#17182a", x, TOP + 3, 3, 3); px("#ffd48a", x + 1, TOP + 3, 1, 1); } // knobs
  px("#17182a", 13, TOP + 8, 32, 9); px("#b7bcdf", 15, TOP + 8, 28, 1); // oven door and its handle
  px(hot ? "#ff8a24" : "#b4502a", 16, TOP + 11, 26, 6); px(hot ? "#ffd24a" : "#e07a30", 18, TOP + 13, 22, 4);
  px("#17182a", 8, TOP - 1, 42, 1); px("#3b3e60", 12, TOP - 3, 3, 2); px("#3b3e60", 41, TOP - 3, 3, 2); px("#3b3e60", 26, TOP - 3, 3, 2);
  for (let x = 15; x < 42; x++) { // gas ring under the pan
    const h = 2 + Math.round(2.4 * noise(x, f) + heat * 1.5);
    px("#3f7bf0", x, TOP - 1 - h, 1, h);
    if (noise(x, f + 9) > 0.45) px("#a8d4ff", x, TOP - 2, 1, 1);
    if (noise(x, f + 5) > 0.7) px("#ff9a2e", x, TOP - 1 - h, 1, 1);
  }

  // fire out of the pan, behind the food
  const cx = PAN_X + dx, half = 12;
  const rim = (x) => PAN_Y - Math.round((tip * (cx - x)) / half / 1.4); // the pan's edge at x, once tipped
  for (let x = cx - half + 1; x < cx + half; x++) {
    const across = 1 - Math.abs(x - cx) / half; // tallest in the middle
    flame(px, x, rim(x) + 1, heat * (7 + 34 * Math.pow(across, 0.7)), f, 3);
  }
  sparks(px, f, cx, PAN_Y - 6, heat);

  // the food rides in the pan, and goes up and over on the toss
  FOOD.forEach(({ at, up: height, art }, i) => {
    const t = (f - LAUNCH) / (LAND - LAUNCH);
    const hop = dx && f < TOSS_AT && f % 8 > 2 && f % 8 < 5 ? 2 + (i % 2) : 0; // jiggles on the shakes
    const x = cx + at * (flying ? 1 + 0.35 * Math.sin(Math.PI * t) : 1);
    const y = flying ? PAN_Y - 4 * height * t * (1 - t) * 1.15 : rim(x) - 2 - hop;
    const rows = flying && Math.floor(t * 6 + i) % 2 ? [...art].reverse() : art;
    for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) drawArt(px, rows, x + ox, y + oy, "#3a1a10");
    drawArt(px, rows, x, y);
  });
  for (let x = cx - half + 2; x < cx + half - 1; x++) { // noodles, heaped in the middle
    const heap = 1 + Math.round(1.4 * (1 - Math.abs(x - cx) / half) + noise(x - cx, 3));
    for (let k = 0; k < heap; k++) px((x - cx + k * 2 + 40) % 4 < 2 ? "#ffe08a" : "#e0a040", x, rim(x) - k, 1, 1);
  }

  // the pan: dark iron, over the food's feet
  for (let x = cx - half; x <= cx + half; x++) {
    const y = rim(x), side = Math.abs(x - cx);
    px("#565a78", x, y, 1, 1);
    px(hot ? "#4a2f38" : "#2c2e44", x, y + 1, 1, side > half - 1 ? 1 : side > half - 3 ? 3 : 4);
    if (side < half - 3) px("#1a1b2e", x, y + 4, 1, 1);
  }
  const endX = 51 + dx, endY = 47 + (tip > 2 ? 1 : 0), startY = rim(cx + half) + 1;
  for (let x = cx + half + 1; x <= endX + 3; x++) px(BLACK, x, startY + ((endY - startY + 1) * (x - cx - half)) / (endX - cx - half), 1, 2);
  return [endX, endY];
}

function drawArt(px, rows, x, y, outline) {
  rows.forEach((row, r) => [...row].forEach((c, k) => { if (INK[c]) px(outline ?? INK[c], x - row.length / 2 + k, y - rows.length + r + 1); }));
}

function sparks(px, f, x, y, heat) {
  for (let i = 0; i < 9; i++) {
    const age = (f * 1.3 + i * 7) % 20;
    if (heat > 0.3 && age < 20 * heat) px(i % 2 ? "#ffd24a" : "#ff8a24", x - 11 + noise(i, 1) * 22 + Math.sin(age + i) * 2, y - age * (1 + heat));
  }
}

/* ── The barbecue: each loop the tongs lift the next thing, turn it over and put it down to a flare ── */
const MEAT = [
  { at: 6, art: [".mmmmmm.", "mmdmmdmm", "mmdmmdmm"] }, // sausage
  { at: 15, art: [".........", "srrsGGsys", "srrsGGsys"] }, // skewer
  { at: 24, art: [".eeeee.", "eeeeeee", "ddeddee"] }, // burger
];
const GRAB = 9, DROP = 21;
const grillFire = (f, burst, manned) => Math.max(0.12, manned && f >= DROP ? 0.75 * Math.max(0, 1 - (f - DROP) / 11) : 0, burst);

function grillPose(frame) {
  const f = frame % LOOP, item = Math.floor(frame / LOOP) % MEAT.length;
  const t = Math.min(1, Math.max(0, (f - GRAB) / (DROP - GRAB)));
  const lift = f < GRAB ? Math.max(0, 7 - f) : f < DROP ? 15 * Math.sin(Math.PI * t) : Math.min(7, (f - DROP) * 1.5);
  return { f, item, t, lift, holding: f >= GRAB && f < DROP };
}

function drawGrill(px, frame, heat, pose) {
  const f = frame % LOOP, G = GRILL_X;
  // legs, shelf and a wheel
  px(BLACK, G + 4, 62, 2, 12); px(BLACK, G + 24, 62, 2, 12); px("#4a4e78", G + 5, 68, 20, 1);
  // smoke
  for (let i = 0; i < 6; i++) {
    const age = (f + i * 6) % LOOP;
    const size = 1 + Math.floor(age / 12);
    px(age < 14 ? "rgb(190 196 232 / 0.4)" : "rgb(190 196 232 / 0.2)", G + 5 + noise(i, 4) * 20 + Math.sin(age / 4 + i) * 2, GRATE - 5 - age * 1.1, size, size);
  }
  for (let x = G + 2; x < G + GRILL_W - 2; x++) flame(px, x, GRATE + 1, heat * (6 + 20 * noise(x, 2)), f, 11);
  sparks(px, f, G + 15, GRATE - 4, heat);

  MEAT.forEach(({ at, art }, i) => {
    const mine = pose && pose.item === i;
    const up = mine && pose.holding ? pose.lift : 0;
    const turned = mine && pose.holding && pose.t > 0.35 && pose.t < 0.65 ? art.slice(1, 2) : art; // edge on, halfway over
    drawArt(px, turned, G + at, GRATE - 1 - up);
  });

  // the drum: red enamel, glowing vents
  px("#8c93bd", G, GRATE, GRILL_W, 1); for (let x = G + 1; x < G + GRILL_W; x += 3) px("#4a4e78", x, GRATE, 1, 1);
  [[0, 30], [0, 30], [0, 30], [0, 30], [1, 28], [1, 28], [2, 26], [3, 24], [5, 20], [7, 16]].forEach(([inset, w], r) => {
    px(BLACK, G + inset, GRATE + 1 + r, w, 1);
    px(r < 1 ? "#e8604e" : r < 6 ? "#c23a30" : "#8f2624", G + inset + 1, GRATE + 1 + r, w - 2, 1);
  });
  px("#f08a78", G + 3, GRATE + 3, 6, 1);
  for (const x of [10, 14, 18]) px(heat > 0.4 ? "#ffd24a" : noise(x, Math.floor(f / 4)) > 0.4 ? "#ff8a24" : "#e8602c", G + x, GRATE + 6, 2, 1);
  px(BLACK, G - 4, GRATE + 2, 4, 1); // handle
}

/* Draws one frame. `chef` is { at: "stove" | "grill" | null while walking, x: his left edge, right: facing right,
   stride, frame, burst, hint: whether to point at the barbecue }, `loaf` the cat (see loafArt.js). `camera` is how far the view is scrolled along the kitchen. Returns the fire he is at, 0 to 1. */
export function drawKitchen(ctx, { at, x, right, stride, frame, burst, hint }, loaf, camera) {
  const f = frame % LOOP;
  const px = (color, X, Y, w = 1, h = 1) => { ctx.fillStyle = color; ctx.fillRect(Math.round(X), Math.round(Y), w, h); };
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, ctx.canvas.width, HEIGHT);
  const view = () => ctx.setTransform(1, 0, 0, 1, -Math.round(camera), 0);
  const mirrored = () => ctx.setTransform(-1, 0, 0, 1, 2 * Math.round(x) + 24 - Math.round(camera), 0); // turns him round on the spot

  const cooking = at === "stove", grilling = at === "grill";
  const { x: dx, tip } = cooking ? pose(f) : { x: 0, tip: 0 };
  const flying = cooking && f >= LAUNCH && f < LAND;
  const pan = cooking ? panFire(frame, burst) : 0.12;
  const tongs = grilling ? grillPose(frame) : null;
  const coals = grillFire(f, grilling ? burst : 0, grilling);
  const heat = cooking ? pan : grilling ? coals : 0.15, hot = heat > 0.45;

  view();
  if (!grilling) drawGrill(px, frame, coals, null);
  const B = cooking ? x + Math.round(dx / 4) : Math.round(x); // his weight follows the pan a little
  if (right) mirrored();
  if (at) drawBody(px, B, { hot, up: flying || Boolean(tongs?.holding), nod: flying ? -1 : 0 });

  view();
  const [handleX, handleY] = drawStove(px, f, { dx, tip, heat: pan, flying });
  if (cooking) {
    drawArm(px, [B + 3, 34], [B - 1 + dx / 3, 43], [handleX + 3, handleY + 1], hot);
  } else if (grilling) {
    drawGrill(px, frame, coals, tongs);
    const tipX = GRILL_X + MEAT[tongs.item].at, tipY = GRATE - 3 - tongs.lift;
    const handX = Math.min(tipX - 5, B + 35), handY = Math.max(34, 44 - tongs.lift * 0.5);
    for (let s = 0; s <= 24; s++) { // tongs, open unless they are holding something
      const X = handX + ((tipX - handX) * s) / 24, Y = handY + ((tipY - handY) * s) / 24, gap = tongs.holding ? 1 : 1 + s / 12;
      px("#b7bcdf", X, Y - gap); px("#8c93bd", X, Y + gap);
    }
    mirrored();
    drawArm(px, [B + 3, 34], [B - 2, 42 - tongs.lift * 0.2], [2 * B + 24 - handX, handY], hot);
  } else {
    if (right) mirrored();
    drawWalk(px, B, stride);
  }
  if (hint) { // a bobbing arrow over the barbecue; its left end is what phones show
    view();
    const y = 33 + [0, 0, 1, 2, 2, 1][Math.floor(frame / 2) % 6];
    const arrow = [[3, 3], [3, 3], [0, 9], [1, 7], [2, 5], [3, 3], [4, 1]];
    arrow.forEach(([inset, w], r) => px(BLACK, GRILL_X + 1 + inset, y + r - 1, w + 2, 3)); // outlined, to show up by day too
    arrow.forEach(([inset, w], r) => px("#ffd48a", GRILL_X + 2 + inset, y + r, w, 1));
  }
  drawLoaf(ctx, loaf, at, frame, camera);
  return heat;
}
