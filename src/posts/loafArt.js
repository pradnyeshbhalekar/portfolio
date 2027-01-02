import sheet from "../assets/loaf_kitchen.png";

/* Loaf, the sous-chef, in front of the kitchen. His body is the artwork from the rest of the site at the kitchen's
   pixel size (three 44 × 34 cells, his tail swaying, no face); the hat, apron, face, paws and pan are drawn here.
   By the stove he tosses a fish in a pan of his own, a moment behind the chef. By the barbecue he holds
   up a plate and licks his lips until a sausage is thrown to him. */
const CELL_W = 44, CELL_H = 34, MIDDLE = 20;
const FLOOR = 66; // the counter top: rows below it are hidden behind the counter
const LOOP = 36;
const INK = "#3b2a10", CREAM = "#fff0c0", SHADE = "#d8cb92", RED = "#d8483a", DARK_RED = "#a8322a", WHITE = "#ffffff";
export const DUCKED = 20; // how far he sinks to sneak along behind the counter, hat and eyes still showing

const image = new Image();
image.src = sheet;
export const loafReady = image.decode().catch(() => {}); // without the picture there is simply no cat

const HAT = ["..KKKKKKK..", ".KWWWWWWWK.", "KWWWWSWWWWK", "KWWSWWWSWWK", ".KWSWWWSWK.", "..KWWWWWK..", "..KRRRRRK.."];
const FISH = [".BBB..B", "BkBBBBB", "bbbbbBB", ".bbb..b"];
const SAUSAGE = [".mmmmm.", "mmdmdmm", ".mmmmm."];
const HEART = [".r.r.", "rrrrr", ".rrr.", "..r.."];
const COLORS = { K: INK, W: WHITE, S: "#cfd3ea", R: RED, B: "#8fd0f0", b: "#4f94c8", k: "#17151c", m: "#c25a30", d: "#6e2c18", r: "#ff6b7d" };

/* Draws him facing left with his middle at x. `loaf` is { x, right, frame, ducked, cool, petted }; `at` and `beat`
   are where the chef is cooking and his frame there. */
export function drawLoaf(ctx, loaf, at, beat, camera) {
  if (!image.naturalWidth) return;
  const { frame, ducked, cool, petted } = loaf, X = Math.round(loaf.x) - Math.round(camera);
  ctx.setTransform(loaf.right ? -1 : 1, 0, 0, 1, X, 0); // 0 is his middle
  const px = (color, x, y, w = 1, h = 1) => { ctx.fillStyle = color; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
  const art = (rows, x, y) => rows.forEach((row, r) => [...row].forEach((c, k) => { if (COLORS[c]) px(COLORS[c], Math.round(x) + k, y + r); }));
  const spun = (rows, turn) => [rows, rows.map((r) => [...r].reverse().join("")), [...rows].reverse()][turn % 3];

  // what he is up to
  const sneaking = ducked > 0 || !at;
  const cooking = !sneaking && at === "stove", waiting = !sneaking && at === "grill";
  const late = Math.max(0, beat - 8), f = late % LOOP, turn = Math.floor(late / LOOP) % 3; // every third fish is his
  const shaking = cooking && f < 24, panX = -17 + (shaking ? Math.round(2 * Math.sin((f / 8) * 2 * Math.PI)) : 0);
  const panY = FLOOR - 13 - (cooking && f > 24 && f < 28 ? 2 : 0);
  const chewingFish = cooking && turn === 0 && late >= LOOP && f < 15;
  const second = beat % (2 * LOOP); // a sausage every other turn of the barbecue
  const chewingSausage = waiting && beat >= 2 * LOOP && second < 24;
  const chewing = chewingFish || chewingSausage;
  const fishUp = cooking && f >= 26 && f < 35 ? (f - 26) / 9 : null;
  const sausageUp = waiting && second >= 54 && second < 71 ? (second - 54) / 17 : null;
  const gape = (fishUp !== null && turn === 2 && fishUp > 0.3) || (sausageUp !== null && sausageUp > 0.35);
  const hoping = waiting && !chewing && !gape, licking = hoping && beat % 30 >= 20 && beat % 30 < 27;

  const hop = petted > 0 ? Math.abs(Math.sin(petted * 12)) * 3 : 0;
  const base = FLOOR + Math.round(ducked) - Math.round(hop);
  const nod = shaking ? (f % 8 < 4 ? 1 : 0) : chewing ? Math.floor(frame / 2) % 2 : gape || fishUp !== null ? -1 : 0;
  const top = base - 32 + nod; // the top of his ears

  // body, then head, so the head can nod
  const cell = [0, 1, 2, 1][Math.floor(frame / 6) % 4] * CELL_W;
  ctx.drawImage(image, cell, 18, CELL_W, 16, -MIDDLE, base - 16, CELL_W, 16);
  px(INK, -7, base - 17, 13, 2); px(CREAM, -6, base - 17, 11, 2);

  // red apron with a pocket, and two feet sticking out below it
  px(INK, -7, base - 14, 13, 12); px(RED, -6, base - 14, 11, 11); px(DARK_RED, -6, base - 4, 11, 1);
  px(DARK_RED, -3, base - 9, 5, 1); px(DARK_RED, -3, base - 9, 1, 4); px(DARK_RED, 1, base - 9, 1, 4); px(DARK_RED, -3, base - 6, 5, 1);
  for (const x of [-7, 0]) { px(INK, x, base - 4, 6, 4); px(CREAM, x + 1, base - 3, 4, 2); px(SHADE, x + 2, base - 2, 1, 1); }

  ctx.drawImage(image, cell, 2, 30, 16, -MIDDLE, top, 30, 16);
  px(DARK_RED, -7, top + 16, 12, 1);
  const lift = petted > 0.75 ? Math.round((petted - 0.75) * 16) : 0; // the hat pops up when he is stroked
  art(HAT, -7, top - 3 - lift);

  // face
  const blink = frame % 44 < 2;
  const happy = petted > 0 || chewing, up = gape || fishUp !== null;
  for (const [i, x] of [[0, -5], [1, 1]]) {
    if (happy) { px(INK, x + 1, top + 10); px(INK, x, top + 11); px(INK, x + 2, top + 11); }
    else if (blink) px(INK, x, top + 11, 3, 1);
    else px(INK, x + i, top + (up ? 9 : 10), 2, 2);
  }
  if (gape) { px(INK, -4, top + 11, 6, 5); px("#a8323a", -3, top + 12, 4, 3); px("#f07c7c", -2, top + 14, 2, 1); }
  else if (chewing) { // full cheeks
    px(INK, -2, top + 12, 2, 1); px(INK, frame % 4 < 2 ? -3 : -2, top + 14, frame % 4 < 2 ? 4 : 2, 1);
    px("#f5b39a", -7, top + 12, 2, 2); px("#f5b39a", 4, top + 12, 2, 2);
    for (let i = 0; i < 3; i++) { const age = (frame + i * 3) % 9; px(chewingFish ? COLORS.B : COLORS.m, [-5, -1, 3][i], top + 14 + age); }
  } else { px(INK, -2, top + 12, 2, 1); px(INK, -4, top + 13); px(INK, 1, top + 13); px(INK, -3, top + 14, 4, 1); }
  if (licking) px("#f07c7c", beat % 30 < 23 ? -3 : beat % 30 < 25 ? -2 : -1, top + 14, 2, 2); // his tongue goes from one side to the other

  // the shades drop on when the chef makes a big flame
  if (cool > 0) {
    const y = top + 9 - Math.round(Math.max(0, cool - 0.9) * 200);
    px("#17151c", -7, y, 13, 1); px("#17151c", -7, y, 6, 4); px("#17151c", 0, y, 6, 4);
    px("#5b587e", -6, y + 1, 3, 1); px("#5b587e", 1, y + 1, 3, 1); px(WHITE, -6, y + 1); px(WHITE, 1, y + 1);
    const age = Math.floor((0.88 - cool) * 50); // a glint once they land
    if (age >= 0 && age < 8) { const r = age < 4 ? age : 7 - age; px(WHITE, 5 - r, y, r * 2 + 1, 1); px(WHITE, 5, y - r, 1, r * 2 + 1); }
  }

  // arms: shoulder to paw, outlined like the rest of him
  const arm = (x1, y1, x2, y2) => {
    for (const [color, w] of [[INK, 5], [CREAM, 3]]) for (let s = 0; s <= 10; s++) px(color, x1 + ((x2 - x1) * s) / 10 - w / 2, y1 + ((y2 - y1) * s) / 10 - w / 2, w, w);
  };
  if (cooking) {
    // the pan, and its flames when the shades are on
    const flare = cool > 0.3 ? 9 : 3;
    for (let x = -4; x <= 4; x++) {
      const h = (flare * (1 - Math.abs(x) / 6)) * (0.6 + 0.4 * Math.sin(frame * 2.1 + x * 2.7));
      if (cool > 0.3) { px("#e8452c", panX + x, panY - h, 1, h); px("#ffb02e", panX + x, panY - h * 0.6, 1, h * 0.6); }
    }
    if (fishUp !== null) {
      const eaten = turn === 2, endX = eaten ? -4 : panX - 3, endY = eaten ? top + 11 : panY - 3;
      const x = panX - 3 + (endX - panX + 3) * fishUp, y = panY - 3 + (endY - panY + 3) * fishUp - 88 * fishUp * (1 - fishUp);
      art(spun(FISH, Math.floor(fishUp * 7)), x, Math.round(y));
    } else if (turn !== 0 || late < LOOP || f >= 21) {
      if (!(turn === 2 && f === 35)) art(FISH, panX - 3, panY - 3 - (shaking && f % 8 > 4 ? 1 : 0));
    } else if (f >= 15) { // the next fish comes out of his pocket
      const t = (f - 15) / 6;
      art(FISH, -4 + (panX + 1) * t, Math.round(base - 9 + (panY - 3 - base + 9) * t - 30 * t * (1 - t)));
    }
    px(INK, panX - 7, panY, 15, 3); px(INK, panX - 6, panY + 3, 13, 2);
    px("#f2b27a", panX - 6, panY, 13, 1); px("#d07a3c", panX - 6, panY + 1, 13, 2); px("#a85a28", panX - 5, panY + 3, 11, 1); // copper
    px(INK, panX + 8, panY, 5, 2);
    arm(-5, base - 13, panX + 11, panY + 1);
    arm(4, base - 13, 6, base - 8);
  } else if (waiting) { // an empty plate, held in both paws and lifted a little now and then
    const y = base - 9 - (hoping && beat % 24 >= 12 ? 1 : 0);
    arm(-6, base - 13, -8, y); arm(4, base - 13, 7, y);
    px(INK, -9, y - 1, 17, 3); px(INK, -6, y + 2, 11, 1);
    px(WHITE, -8, y, 15, 1); px(COLORS.S, -6, y + 1, 11, 1);
    for (const x of [-9, 5]) { px(INK, x - 1, y, 5, 4); px(CREAM, x, y + 1, 3, 2); } // paws over its edges
  } else if (!sneaking) { // paws together over his tummy
    arm(-6, base - 13, -4, base - 9); arm(4, base - 13, 2, base - 9);
  }

  // these fly in the kitchen's own directions, whichever way he faces
  ctx.setTransform(1, 0, 0, 1, X, 0);
  if (sausageUp !== null) {
    const from = 122 - loaf.x, x = from * (1 - sausageUp), y = 40 + (top + 12 - 40) * sausageUp - 150 * sausageUp * (1 - sausageUp);
    if (sausageUp < 0.95) art(spun(SAUSAGE, Math.floor(sausageUp * 8)), x - 3, Math.round(y));
  }
  if (petted > 0) for (let i = 0; i < 3; i++) {
    const age = (1 - petted) * 26 - i * 5;
    if (age > 0 && age < 18) art(HEART, [-13, 8, -3][i] + Math.sin(age / 3 + i), Math.round(top - 8 - age * 0.8));
  }
}
