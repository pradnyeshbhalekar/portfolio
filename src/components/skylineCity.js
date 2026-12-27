// Procedural pixel-art city. Everything is drawn once into a small pixel buffer in "true"
// daylight colours, then lit four ways (night / morning / afternoon / evening).
export const CITY_W = 720;
export const CITY_H = 330;

const NEON = { indigo: "#8b93ff", cyan: "#4fe3f5", pink: "#ff86c8" };
const WALL = 1, SIDE = 2, GLASS = 3, GLASS_SIDE = 4;

function rng(seed) {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const tone = (c, k) => c.map((v) => Math.max(0, Math.min(255, Math.round(v * k))));

class City {
  constructor() {
    const n = CITY_W * CITY_H;
    this.rgb = new Uint8ClampedArray(n * 3);
    this.mat = new Uint8Array(n);
    this.depth = new Float32Array(n);
    this.id = new Uint16Array(n);
    this.building = new Uint8Array(n);
    this.b = 0;
    this.windows = [null];
    this.cranes = []; // masts only; paintCranes draws the arms
    this.spots = []; // places on balconies and roofs where someone can stand
    this.d = 0;
    this.rand = rng(11);
  }
  px(x, y, c, mat = WALL, id = 0) {
    if (x < 0 || y < 0 || x >= CITY_W || y >= CITY_H) return;
    const i = y * CITY_W + x;
    this.rgb.set(c, i * 3);
    this.mat[i] = mat;
    this.depth[i] = this.d;
    this.id[i] = id;
    this.building[i] = this.b;
  }
  rect(x, y, w, h, c, mat = WALL) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.px(i, j, c, mat);
  }
  // one window = one light switch
  win(x, y, w, h, kind, { shape = "rect", side = false, bar = 0, color } = {}) {
    const id = this.windows.length;
    this.windows.push({ kind, color, pixels: [], x, y, w, h, side });
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        if (shape === "arch" && j === 0 && (i === 0 || i === w - 1)) continue;
        if (shape === "round" && (j === 0 || j === h - 1) && (i === 0 || i === w - 1)) continue;
        if (bar && i === bar) continue;
        this.px(x + i, y + j, [120, 150, 175], side ? GLASS_SIDE : GLASS, id);
      }
    }
  }
  // room to stand between x0 and x1, visible down to the top of the railing
  spot(x0, x1, rail) { this.spots.push({ x0, x1, rail, b: this.b }); }
  // glowing tube: `cells` is a list of [x, y]
  neon(cells, color) {
    const id = this.windows.length;
    this.windows.push({ kind: "sign", color, pixels: [] });
    const off = hex(color).map((v) => Math.round(v * 0.45 + 90));
    for (const [x, y] of cells) this.px(x, y, off, WALL, id);
  }
  // front wall plus a shaded side wall on the right
  body(x, w, h, c, side = 0, y0 = CITY_H) {
    this.rect(x, y0 - h, w - side, h, c);
    if (side) this.rect(x + w - side, y0 - h, side, h, c, SIDE);
  }
  bricks(x, w, h, c, side) {
    this.body(x, w, h, c, side);
    const top = CITY_H - h, mortar = tone(c, 0.86);
    for (let y = top; y < CITY_H; y++) {
      const row = y - top;
      for (let i = 0; i < w; i++) {
        const joint = row % 3 === 2 || (i + (Math.floor(row / 3) % 2) * 3) % 6 === 0;
        if (joint) this.px(x + i, y, mortar, i >= w - side ? SIDE : WALL);
      }
    }
  }
}

/* ───────── homes ───────── */
function waterTank(c, x, y) {
  const wood = hex("#8a5f42");
  c.rect(x + 1, y - 4, 1, 4, tone(wood, 0.5)); c.rect(x + 8, y - 4, 1, 4, tone(wood, 0.5));
  c.rect(x, y - 13, 10, 9, wood); c.rect(x + 7, y - 13, 3, 9, wood, SIDE);
  c.rect(x, y - 10, 10, 1, tone(wood, 0.7));
  for (let i = 0; i < 4; i++) c.rect(x + i, y - 14 - i, 10 - i * 2, 1, tone(wood, 0.6));
}
function brickFlats(c, x, w, h, color, { tank = true, escape = true } = {}) {
  const base = hex(color), trim = hex("#e8d9bf"), side = 11, top = CITY_H - h;
  c.bricks(x, w, h, base, side);
  c.rect(x - 1, top - 3, w + 2, 3, trim); c.rect(x - 1, top, w + 2, 1, tone(trim, 0.7));
  const cols = Math.floor((w - side - 4) / 11);
  for (let y = top + 8, r = 0; y < CITY_H - 8; y += 15, r++) {
    for (let k = 0; k < cols; k++) {
      const wx = x + 5 + k * 11;
      c.rect(wx - 1, y - 1, 7, 1, trim); c.rect(wx - 1, y + 8, 7, 1, trim);
      c.win(wx, y, 5, 8, "home", { bar: r % 3 === 1 && k === 0 ? 2 : 0 });
      c.rect(wx, y + 4, 5, 1, tone(trim, 0.8));
      if ((r * 3 + k) % 7 === 2) { c.rect(wx, y + 9, 5, 2, hex("#4f8a4c")); c.px(wx + 1, y + 8, hex("#e0607a")); c.px(wx + 3, y + 8, hex("#f2c14e")); }
    }
    c.win(x + w - side + 4, y, 3, 8, "home", { side: true });
  }
  if (escape) { // fire escape: landings with railings, joined by zigzag stairs
    const ex = x + 2 + (cols - 1) * 11, iron = hex("#3a3640");
    for (let y = top + 18, r = 0; y < CITY_H; y += 15, r++) {
      for (let i = 0; i < 15; i++) c.px(ex + 1 + Math.round((r % 2 ? 14 - i : i) * 0.64), y + i, iron);
      c.rect(ex, y, 12, 1, iron); c.rect(ex, y - 4, 12, 1, iron);
      for (const i of [0, 4, 8, 11]) c.rect(ex + i, y - 3, 1, 3, iron);
    }
  }
  if (tank) waterTank(c, x + 6, top - 3);
}
// Old-town apartment block. We look out from a high terrace, so these are tall buildings of
// which only the top floors and the roof rise above the ledge.
function townBlock(c, x, w, h, wall, roof, { top: style = "hip", shutters = "#4f7a6b", balcony = 1 } = {}) {
  const base = hex(wall), tile = hex(roof), trim = hex("#f6ecd8"), shut = hex(shutters), iron = hex("#3f3b46"), brick = hex("#a5604a");
  const top = CITY_H - h, side = 5, fw = w - side, cx = x + Math.floor(fw / 2);
  const chimney = (px, py, ph) => {
    c.rect(px, py - ph, 5, ph, brick); c.rect(px + 3, py - ph, 2, ph, brick, SIDE);
    c.rect(px - 1, py - ph, 7, 1, trim); c.rect(px, py - ph - 2, 2, 2, tone(brick, 0.75)); c.rect(px + 3, py - ph - 2, 2, 2, tone(brick, 0.75));
  };
  c.body(x, w, h, base, side);

  if (style === "hip") { // tiled roof sloping towards us, with two dormers
    chimney(x + w - 11, top - 8, 14);
    for (let j = 0; j < 17; j++) {
      const inset = Math.floor(j * 0.45);
      for (let i = inset - 1; i < w - inset + 1; i++) {
        const course = j % 4, lip = course === 0, joint = (i + (Math.floor(j / 4) % 2) * 2) % 4 === 0;
        c.px(x + i, top - 1 - j, tone(tile, lip ? 0.72 : joint ? 0.86 : 1.06 - course * 0.03), i > fw - inset ? SIDE : WALL);
      }
    }
    c.rect(x + 7, top - 19, w - 14, 2, tone(tile, 0.7));
    for (const dx of [x + 4, x + fw - 11]) {
      for (let k = 0; k < 4; k++) c.rect(dx + k, top - 11 - k, 8 - k * 2, 1, tone(tile, 0.62));
      c.rect(dx, top - 10, 8, 8, trim); c.win(dx + 2, top - 9, 4, 6, "home", { shape: "arch" });
    }
  } else if (style === "step") { // Dutch stepped gable
    chimney(x + w - 7, top, 13);
    for (let k = 0; k < 5; k++) {
      const inset = k * 3, sw = fw - inset * 2, y = top - (k + 1) * 4;
      c.rect(x + inset, y, sw, 4, base); c.rect(x + inset + sw - 1, y, 1, 4, base, SIDE);
      c.rect(x + inset - 1, y - 1, 4, 1, trim); c.rect(x + inset + sw - 3, y - 1, 4, 1, trim);
    }
    c.rect(cx - 2, top - 21, 4, 1, trim); c.rect(cx - 1, top - 25, 2, 4, trim);
    c.rect(cx - 4, top - 11, 8, 10, trim); c.win(cx - 3, top - 10, 6, 9, "home", { shape: "arch", bar: 3 });
  } else { // flat roof with a garden terrace
    const leaf = hex("#5b9553"), leaf2 = hex("#7db565"), wood = hex("#a9764c");
    c.rect(x + 2, top - 14, 1, 14, wood); c.rect(x + 14, top - 14, 1, 14, wood); c.rect(x, top - 15, 17, 1, wood);
    for (let i = 0; i < 17; i += 3) c.rect(x + i, top - 16, 2, 1, tone(wood, 0.8));
    for (const [i, d] of [[3, 3], [6, 5], [10, 2], [13, 4]]) c.rect(x + i, top - 14, 1, d, leaf);
    for (let i = 0; i < 9; i++) c.rect(x + 17 + i, top - 5 - [1, 3, 4, 2, 3, 5, 3, 2, 1][i], 1, 7, i % 3 ? leaf : leaf2);
    c.rect(x + 27, top - 11, 1, 11, iron); c.rect(x + 25, top - 11, 4, 1, iron); c.rect(x + 26, top - 9, 3, 1, iron);
    for (let i = 0; i < w; i += 3) c.rect(x + i, top - 4, 1, 4, iron);
    c.rect(x, top - 5, w, 1, iron);
    c.spot(x + 3, x + 11, top - 5); c.spot(x + 5, x + 13, top - 5);
  }

  // cornice with little brackets
  c.rect(x - 1, top, w + 2, 2, trim); c.rect(x - 1, top + 2, w + 2, 1, tone(trim, 0.7));
  for (let i = 1; i < fw; i += 4) c.rect(x + i, top + 3, 2, 1, tone(trim, 0.85));

  for (let y = top + 8, r = 0; y < CITY_H; y += 17, r++) {
    c.rect(x, y + 13, fw, 1, tone(base, 1.12)); c.rect(x, y + 14, fw, 1, tone(base, 0.84)); // floor line
    for (let k = 0; k < 4; k++) c.rect(x, y - 3 + k * 4, k % 2 ? 2 : 3, 3, trim);             // corner stones
    const cols = [x + 6, x + fw - 9];
    cols.forEach((wx, k) => {
      const door = r % 3 === balcony;
      const wh = door ? 11 : 9;
      c.rect(wx - 1, y - 1, 7, 1, trim); c.rect(wx, y, 5, wh, trim);
      c.win(wx, y, 5, wh, "home", { bar: 2 });
      c.rect(wx, y + 3, 5, 1, trim);
      if (!(r % 4 === 2 && k === 1)) { c.rect(wx - 2, y, 2, wh, shut); c.rect(wx + 5, y, 2, wh, shut); for (let q = 1; q < wh; q += 2) { c.px(wx - 2, y + q, tone(shut, 0.78)); c.px(wx + 6, y + q, tone(shut, 0.78)); } }
      if (door) { // iron balcony
        c.rect(wx - 3, y + 11, 11, 1, tone(trim, 0.8)); c.rect(wx - 3, y + 6, 11, 1, iron);
        for (let q = -3; q <= 7; q += 2) c.rect(wx + q, y + 7, 1, 4, iron);
        c.spot(wx - 1, wx + 3, y + 6);
      } else {
        c.rect(wx - 1, y + wh, 7, 1, trim);
        if ((r + k) % 3 === 0) { c.rect(wx - 1, y + wh - 1, 7, 2, hex("#5b9553")); for (const q of [0, 2, 4]) c.px(wx + q, y + wh - 2, hex(["#e8607c", "#f5c451", "#f08a5d"][q / 2])); }
      }
    });
    c.win(x + fw + 2, y + 1, 2, 7, "home", { side: true });
  }
}
function mansard(c, x, w, h, wall, roof) {
  const base = hex(wall), slate = hex(roof), trim = hex("#f3e8d2"), top = CITY_H - h;
  c.body(x, w, h, base, 8);
  for (let j = 0; j < 18; j++) {
    const inset = Math.floor(j / 4);
    c.rect(x + inset, top - j, w - inset * 2, 1, j % 3 === 2 ? tone(slate, 0.88) : slate);
  }
  c.rect(x + 3, top - 19, w - 6, 1, tone(slate, 0.6));
  c.rect(x - 1, top, w + 2, 2, trim);
  for (let i = 0; i < 3; i++) {
    const dx = x + 6 + i * Math.floor((w - 12) / 3);
    c.rect(dx - 1, top - 13, 8, 12, trim); c.rect(dx, top - 14, 6, 1, trim);
    c.win(dx + 1, top - 11, 4, 8, "home", { shape: "arch" });
  }
  for (let y = top + 7; y < CITY_H; y += 17) {
    for (let i = 0; i < 3; i++) {
      const wx = x + 5 + i * Math.floor((w - 12) / 3);
      c.rect(wx - 1, y - 1, 6, 12, trim); c.win(wx, y, 4, 10, "home", { shape: "arch" });
      c.rect(wx - 2, y + 11, 8, 1, hex("#4a4650"));
    }
  }
}
function balconyCondo(c, x, w, h, color, accent) {
  const base = hex(color), acc = hex(accent), top = CITY_H - h, side = 9;
  c.body(x, w, h, base, side);
  c.rect(x + 8, top - 7, w - 26, 7, tone(base, 0.85)); c.rect(x + 6, top - 8, w - 22, 1, tone(base, 0.6));
  for (let i = 0; i < w - side; i += 5) c.rect(x + i, top - 2, 4, 2, hex(i % 10 ? "#5d9a56" : "#77b266"));
  const mid = Math.floor((w - side) / 2);
  for (let y = top + 6, r = 0; y < CITY_H; y += 13, r++) {
    c.win(x + 3, y, mid - 5, 8, "home", { bar: 6 });
    c.win(x + mid + 1, y + 1, 5, 6, "home");
    c.win(x + mid + 9, y + 1, 5, 6, "home");
    c.rect(x - 2, y + 8, mid + 1, 1, tone(base, 0.7));
    for (let i = -2; i < mid - 1; i += 2) c.px(x + i, y + 6, acc), c.px(x + i, y + 7, acc);
    c.rect(x - 2, y + 5, mid + 1, 1, acc);
    c.spot(x + 3, x + mid - 6, y + 5);
    c.win(x + w - side + 3, y + 1, 3, 6, "home", { side: true });
    if (r % 4 === 1) c.rect(x + 1, y + 3, 2, 3, hex("#5d9a56"));
  }
}

/* ───────── offices ───────── */
function glassTower(c, x, w, h, color, { slant = 0, mast = 0 } = {}) {
  const frame = hex(color), top = CITY_H - h, side = 12;
  if (mast) { c.rect(x + 14, top - mast, 1, mast + Math.floor((14 / w) * slant), hex("#b9c2cc")); c.rect(x + 13, top - Math.floor(mast / 2), 3, 1, hex("#b9c2cc")); c.win(x + 14, top - mast - 1, 1, 1, "beacon"); }
  for (let i = 0; i < w; i++) {
    const cut = Math.floor((i / w) * slant);
    c.rect(x + i, top + cut, 1, h - cut, frame, i >= w - side ? SIDE : WALL);
  }
  if (mast) c.neon(Array.from({ length: w }, (_, i) => [x + i, top + Math.floor((i / w) * slant)]), NEON.cyan);
  for (let y = top + 3; y < CITY_H; y += 6) {
    for (let i = 2; i + 6 <= w - side; i += 7) if (y >= top + ((i + 6) / w) * slant + 2) c.win(x + i, y, 6, 5, "office");
    for (let i = w - side + 1; i + 4 <= w; i += 5) if (y >= top + ((i + 4) / w) * slant + 2) c.win(x + i, y, 4, 5, "office", { side: true });
  }
}
const CODE_SIGN = ["..#....#.#..", ".#....#...#.", "#.....#....#", ".#...#....#.", "..#..#...#.."];
function codeBillboard(c, x, y) { // a little "</>" on the roof
  c.rect(x + 3, y - 5, 1, 5, hex("#3a3f63")); c.rect(x + 20, y - 5, 1, 5, hex("#3a3f63"));
  c.rect(x, y - 20, 24, 15, hex("#20224a"));
  const cells = [];
  CODE_SIGN.forEach((row, j) => [...row].forEach((ch, i) => { if (ch === "#") for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) cells.push([x + i * 2 + a, y - 18 + j * 2 + b]); }));
  c.neon(cells, NEON.cyan);
}
function ribbonOffice(c, x, w, h, color, stripe, billboard = false) {
  const base = hex(color), top = CITY_H - h, side = 13;
  c.body(x, w, h, base, side);
  c.rect(x + 8, top - 6, 14, 6, tone(base, 0.75)); c.rect(x + 27, top - 4, 9, 4, tone(base, 0.65));
  c.rect(x, top, w, 2, hex(stripe));
  if (billboard) codeBillboard(c, x + 25, top);
  for (let y = top + 7; y < CITY_H; y += 11) {
    let i = 2;
    for (const n of [13, 9, 17, 11]) { const len = Math.min(n, w - side - 2 - i); if (len > 3) c.win(x + i, y, len, 5, "office"); i += n + 1; }
    c.win(x + w - side + 1, y, side - 2, 5, "office", { side: true });
    c.rect(x, y + 6, w - side, 1, tone(base, 0.88));
  }
}
function decoTower(c, x, w, h, color) {
  const stone = hex(color), dark = tone(stone, 0.72), cx = x + Math.floor(w / 2);
  const tiers = [[0, h - 74], [5, h - 44], [10, h - 22], [15, h - 8]];
  for (const [inset, th] of tiers) {
    const tw = w - inset * 2, side = Math.max(4, Math.floor(tw * 0.22)), top = CITY_H - th;
    c.body(x + inset, tw, th, stone, side);
    c.rect(x + inset, top, tw, 2, hex("#f5e6c0")); c.rect(x + inset, top + 2, tw, 1, dark);
  }
  c.rect(cx - 3, CITY_H - h, 6, 9, hex("#d9a94f")); c.rect(cx - 2, CITY_H - h - 6, 4, 6, hex("#d9a94f")); c.rect(cx - 1, CITY_H - h - 18, 1, 13, hex("#e8c678"));
  c.win(cx - 1, CITY_H - h - 19, 1, 1, "beacon");
  for (const [inset, th] of tiers.slice(1)) c.neon(Array.from({ length: w - inset * 2 }, (_, i) => [x + inset + i, CITY_H - th + 1]), NEON.indigo);
  for (let t = 0; t < tiers.length; t++) {
    const [inset, th] = tiers[t], tw = w - inset * 2, side = Math.max(4, Math.floor(tw * 0.22));
    const from = CITY_H - th + 6, to = t ? CITY_H - tiers[t - 1][1] - 2 : CITY_H;
    for (let i = 4; i + 3 <= tw - side - 1; i += 6) {
      c.rect(x + inset + i - 1, from - 2, 1, to - from + 2, dark);
      for (let y = from; y + 9 <= to + (t ? 0 : 9); y += 12) c.win(x + inset + i, y, 3, 9, "office");
    }
    if (side > 6) for (let y = from; y + 9 <= to + (t ? 0 : 9); y += 12) c.win(x + inset + tw - side + 3, y, 2, 9, "office", { side: true });
  }
}
function bracedTower(c, x, w, h, color) {
  const base = hex(color), beam = tone(base, 1.75), top = CITY_H - h, side = 10, fw = w - side;
  c.body(x, w, h, base, side);
  c.rect(x + 6, top - 14, 1, 14, hex("#cfd6de")); c.rect(x + fw - 6, top - 20, 1, 20, hex("#cfd6de"));
  c.win(x + fw - 6, top - 21, 1, 1, "beacon");
  for (let y = top + 6; y < CITY_H; y += 6) {
    for (let i = 3; i + 3 <= fw - 1; i += 5) c.win(x + i, y, 3, 3, "office");
    for (let i = fw + 2; i + 2 <= w - 1; i += 4) c.win(x + i, y, 2, 3, "office", { side: true });
  }
  for (let y = 0; y < h; y++) {
    const p = (y % 56) / 56, a = Math.round(p * (fw - 2));
    c.rect(x + a, top + y, 2, 1, beam); c.rect(x + fw - 2 - a, top + y, 2, 1, beam);
    if (y % 56 === 0) c.rect(x, top + y, fw, 2, beam);
  }
}
function roundTower(c, x, w, h, color, kind = "office") {
  const base = hex(color), top = CITY_H - h, r = w / 2;
  for (let i = 0; i < w; i++) {
    const u = (i + 0.5 - r) / r, cap = Math.round((1 - Math.sqrt(1 - u * u)) * r * 0.9);
    c.rect(x + i, top + cap, 1, h - cap, tone(base, 1.08 - Math.abs(u + 0.25) * 0.3), u > 0.55 ? SIDE : WALL);
  }
  for (let y = top + 13; y < CITY_H; y += 9) {
    for (const [i, ww] of [[2, 2], [6, 4], [12, 6], [20, 6], [28, 4], [34, 2]]) if (i + ww < w - 1) c.win(x + i, y, ww, 5, kind, { shape: ww > 3 ? "round" : "rect", side: i > 28 });
    c.rect(x + 1, y + 6, w - 2, 1, tone(base, 0.82));
  }
}

/* ───────── landmarks ───────── */
function clockTower(c, x, w, h, color) {
  const stone = hex(color), roof = hex("#4f8f86"), top = CITY_H - h, side = 8, cx = x + Math.floor(w / 2);
  c.bricks(x, w, h, stone, side);
  for (let j = 0; j < 30; j++) { const half = Math.round((1 - j / 30) * (w / 2)); c.rect(cx - half, top - j, half * 2, 1, roof); c.rect(cx + Math.floor(half * 0.4), top - j, half - Math.floor(half * 0.4), 1, roof, SIDE); }
  c.rect(cx, top - 38, 1, 9, hex("#d9b35a"));
  c.rect(x - 2, top, w + 4, 3, hex("#efe0c2")); c.rect(x - 2, top + 32, w + 4, 2, hex("#efe0c2"));
  for (let j = -10; j <= 10; j++) for (let i = -10; i <= 10; i++) if (i * i + j * j <= 104) c.px(cx + i - 1, top + 17 + j, hex("#6b5846"));
  const id = c.windows.length; c.windows.push({ kind: "sign", color: "#fff3cf", pixels: [] });
  for (let j = -8; j <= 8; j++) for (let i = -8; i <= 8; i++) if (i * i + j * j <= 68) c.px(cx + i - 1, top + 17 + j, [246, 238, 216], WALL, id);
  c.clock = { x: cx - 1, y: top + 17 }; // paintClock adds the hands
  for (let y = top + 40; y < CITY_H; y += 20) { c.win(x + 6, y, 4, 11, "home", { shape: "arch" }); c.win(x + 15, y, 4, 11, "home", { shape: "arch" }); }
}
const FONT = { H: "101101111101101", O: "111101101101111", T: "111010010010010", E: "111100110100111", L: "100100100100111" };
function hotel(c, x, w, h, color) {
  const base = hex(color), top = CITY_H - h, side = 10, sign = hex("#4a2540");
  c.body(x, w, h, base, side);
  c.rect(x - 1, top, w + 2, 3, hex("#f0dfc4"));
  for (let y = top + 9, r = 0; y < CITY_H; y += 13, r++) {
    for (let i = 17; i + 6 <= w - side; i += 10) { c.win(x + i, y, 7, 7, "hotel"); c.rect(x + i, y, 1, 7, hex("#c9563f")); c.rect(x + i + 6, y, 1, 7, hex("#c9563f")); c.rect(x + i - 1, y + 7, 9, 1, hex("#f0dfc4")); }
    c.win(x + w - side + 3, y, 4, 7, "hotel", { side: true });
  }
  c.rect(x + 3, top + 8, 10, 63, sign);
  [..."HOTEL"].forEach((ch, k) => {
    const id = c.windows.length; c.windows.push({ kind: "sign", color: NEON.pink, pixels: [] });
    [...FONT[ch]].forEach((bit, i) => {
      if (bit !== "1") return;
      const px = x + 5 + (i % 3) * 2, py = top + 10 + k * 12 + Math.floor(i / 3) * 2;
      for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) c.px(px + a, py + b, [226, 170, 190], WALL, id);
    });
  });
}
function farBlock(c, x, w, h, color) {
  const base = hex(color), top = CITY_H - h, r = c.rand;
  c.body(x, w, h, base, Math.floor(w * 0.25));
  const cap = Math.floor(r() * 4);
  if (cap === 1) c.rect(x + 5, top - 6, w - 12, 6, base);
  if (cap === 2) for (let j = 0; j < 9; j++) c.rect(x + j, top - j, w - j * 2, 1, base);
  if (cap === 3) c.rect(x + Math.floor(w / 3), top - 14, 1, 14, base);
  const ww = 1 + Math.floor(r() * 3), hh = 2 + Math.floor(r() * 2), gx = ww + 2 + Math.floor(r() * 2), gy = hh + 3 + Math.floor(r() * 3);
  for (let y = top + 5; y < CITY_H - 60; y += gy) for (let i = 3; i + ww < w * 0.72; i += gx) c.win(x + i, y, ww, hh, r() < 0.5 ? "home" : "office");
}

/* ───────── behind the city: one of each, known by its outline ───────── */
// Draws a tower from its outline: `span(j)` gives the left and right edge, measured from cx, `j` rows below the top.
function outline(c, cx, h, span, color, shade = 0.3) {
  const base = hex(color), top = CITY_H - h;
  for (let j = 0; j < h; j++) {
    const [l, r] = span(j).map(Math.round), dark = r - Math.floor((r - l) * shade);
    c.rect(cx + l, top + j, dark - l, 1, base); c.rect(cx + dark, top + j, r - dark, 1, base, SIDE);
  }
  // rows of windows `ww` x `hh`, `gx` and `gy` apart, kept inside the outline; ww 0 is one band right across
  return (from, ww, hh, gx, gy, kind = "office") => {
    for (let j = from; j < h - 60; j += gy) {
      const a = span(j), b = span(j + hh - 1), l = Math.round(Math.max(a[0], b[0])) + 1, r = Math.round(Math.min(a[1], b[1])) - 1;
      if (!ww) { if (r - l > 3) { const cut = l + Math.floor((r - l) * 0.62); c.win(cx + l, top + j, cut - l, hh, kind); c.win(cx + cut + 1, top + j, r - cut - 1, hh, kind); } continue; }
      const n = Math.floor((r - l + gx - ww) / gx), start = l + Math.floor((r - l - (n * gx - gx + ww)) / 2);
      for (let k = 0; k < n; k++) c.win(cx + start + k * gx, top + j, ww, hh, kind);
    }
  };
}
const mast = (c, x, y, h, color) => { c.rect(x, y - h, 1, h, hex(color)); c.win(x, y - h - 1, 1, 1, "beacon"); };

function tvTower(c, cx, h, color) { // a needle with a round lookout deck
  const pod = [5, 8, 10, 10, 10, 9, 7, 4], at = 34;
  outline(c, cx, h, (j) => { const w = j < 12 ? 0.5 : j >= at && j < at + pod.length ? pod[j - at] : j > at + 16 && j < at + 20 ? 5 : 1.5 + Math.max(0, (j - 70) / 100) ** 2 * 9; return [-w, w]; }, color);
  c.win(cx - 9, CITY_H - h + at + 3, 18, 2, "sign", { color: NEON.pink });
  c.deck = c.windows[c.windows.length - 1]; // paintDeck sends lights round it
  mast(c, cx, CITY_H - h, 12, color);
}
function gherkin(c, cx, h, w, color) { // a glass bullet wrapped in spiralling lines
  const span = (j) => { const t = Math.min(1, j / 62), half = (w / 2) * Math.sin(Math.acos(1 - t)) ** 0.8; return [-Math.max(1, half), Math.max(1, half)]; };
  outline(c, cx, h, span, color)(9, 2, 3, 3, 4);
  const line = tone(hex(color), 0.62);
  for (let j = 3; j < h; j++) { const [l, r] = span(j).map(Math.round); for (let i = l; i < r; i++) if ((i + Math.floor(j / 2) + 400) % 11 === 0) c.px(cx + i, CITY_H - h + j, line); }
}
function twins(c, cx, h, color) { // two slim towers joined by a bridge
  for (const side of [-1, 1]) {
    const x = cx + side * 11;
    outline(c, x, h, (j) => { const w = j < 6 ? 1 : j < 14 ? 3 : j < 24 ? 5 : 7; return [-w, w]; }, color)(27, 0, 1, 0, 3);
    mast(c, x, CITY_H - h, 9, color);
  }
  c.rect(cx - 4, CITY_H - h + 52, 8, 4, hex(color)); c.rect(cx - 4, CITY_H - h + 56, 8, 1, tone(hex(color), 0.6));
}
function pagodaTower(c, cx, h, color) { // stacked blocks, each flaring out at its top
  const lip = tone(hex(color), 0.6);
  outline(c, cx, h, (j) => { if (j < 10) return [-2, 2]; if (j < 18) return [-6, 6]; const w = 14 - ((j - 18) % 17) * 0.28; return [-w, w]; }, color)(23, 2, 9, 4, 17, "home");
  for (let j = 18; j < h; j += 17) c.rect(cx - 15, CITY_H - h + j, 30, 1, lip);
  mast(c, cx, CITY_H - h, 14, color);
}
function sailTower(c, cx, h, w, color) { // straight on one side, swept like a sail on the other
  outline(c, cx, h, (j) => [w / 2 - 2 - w * Math.min(1, j / 95) ** 0.55, w / 2], color, 0.12)(12, 0, 2, 0, 5);
  c.rect(cx + w / 2, CITY_H - h - 14, 1, h + 14, tone(hex(color), 1.2));
}
function pyramidTower(c, cx, h, w, color) { // one long taper to a point
  outline(c, cx, h, (j) => { const half = Math.max(0.5, (j / 190) * (w / 2)); return [-half, half]; }, color, 0.42)(38, 1, 2, 2, 4);
}
function twistTower(c, cx, h, w, color) { // sways from side to side as it climbs
  outline(c, cx, h, (j) => { const sway = Math.sin(j / 17) * 3.4; return [-w / 2 + sway, w / 2 + sway]; }, color)(5, 3, 2, 4, 4, "home");
}
function archTower(c, cx, h, w, color) { // a tall curved opening cut out of the top
  outline(c, cx, h, () => [-w / 2, w / 2], color)(40, 3, 2, 4, 5);
  const top = CITY_H - h, half = w / 2;
  for (let j = 0; j < 30; j++) { // clear the opening back to whatever is behind it
    const gap = Math.round((half - 3) * Math.sqrt(1 - (j / 30) ** 2));
    for (let i = -gap; i < gap; i++) c.mat[(top + j) * CITY_W + cx + i] = c.building[(top + j) * CITY_W + cx + i] = 0;
  }
  c.rect(cx - half, top, w, 2, hex(color));
}
function cobTower(c, cx, h, color) { // round, with a scalloped balcony on every floor
  const base = hex(color), top = CITY_H - h;
  outline(c, cx, h, (j) => { if (j < 7) return [-5, 5]; const w = (j - 7) % 5 < 2 ? 13 : 11; return [-w, w]; }, color);
  for (let y = top + 9; y < CITY_H - 60; y += 5) {
    for (const [i, w] of [[-10, 2], [-7, 4], [-2, 4], [3, 4], [8, 2]]) c.win(cx + i, y, w, 3, "home");
    c.rect(cx - 13, y + 4, 26, 1, tone(base, 0.8));
  }
  mast(c, cx + 2, top, 13, color);
}
function domeHall(c, cx, h, color) { // columns, a drum and a copper dome with a lantern
  const stone = hex(color), copper = hex("#5fa394"), top = CITY_H - h;
  const slice = (half, y, tall, col) => { c.rect(cx - half, y, half * 2, tall, col); c.rect(cx + Math.floor(half * 0.4), y, half - Math.floor(half * 0.4), tall, col, SIDE); };
  slice(1, top - 27, 5, copper); slice(2, top - 22, 4, stone);
  for (let j = 0; j < 12; j++) slice(Math.max(2, Math.round(10 * Math.sqrt(1 - ((11 - j) / 12) ** 2))), top - 18 + j, 1, copper);
  slice(11, top - 6, 1, tone(stone, 1.15)); slice(9, top - 5, 5, stone); slice(12, top, h, stone); slice(13, top, 2, tone(stone, 1.15));
  for (let i = -8; i < 8; i += 4) c.win(cx + i, top - 4, 2, 3, "home");
  for (let y = top + 6; y < CITY_H - 60; y += 13) for (let i = -10; i < 9; i += 5) c.win(cx + i, y, 3, 8, "home", { shape: "arch" });
}
// The mast of a tower crane, from its arm at `y` down to `foot`. `lows` is how far the hook goes down on the
// left and right, `flip` swaps which side it fetches from, and `late` (seconds) and `pace` keep cranes out of step.
function towerCrane(c, x, y, foot, { color = "#e8b64a", reach = 30, lows = [36, 36], flip = 1, late = 0, pace = 1 } = {}) {
  const paint = hex(color), brace = tone(paint, 0.7);
  for (let j = y; j < foot; j++) { c.px(x - 1, j, paint); c.px(x + 2, j, paint); c.px(x + (j % 2), j, brace); }
  c.rect(x, y - 9, 2, 9, paint);
  c.win(x, y - 10, 1, 1, "beacon");
  c.cranes.push({ x, y, d: c.d, color, reach, lows, flip, late, pace });
}
function buildingSite(c, x, h, w, color) { // bare floors, with a crane at work on top
  const base = hex(color), dark = tone(base, 0.6), top = CITY_H - h;
  c.rect(x, top + 30, w, h - 30, base); c.rect(x + w - 6, top + 30, 6, h - 30, base, SIDE);
  for (let y = top; y < top + 30; y += 7) { c.rect(x, y, w, 2, base); for (let i = 1; i < w; i += 6) c.rect(x + i, y + 2, 1, 5, dark); }
  for (let y = top + 34; y < CITY_H - 60; y += 6) for (let i = 2; i + 3 < w - 6; i += 5) c.win(x + i, y, 3, 3, "home");
  towerCrane(c, x + w - 5, top - 26, top, { lows: [22, 36] });
}

export function buildCity() {
  const c = new City(), r = c.rand;
  const add = (draw, ...args) => { c.b++; draw(c, ...args); };
  c.d = 0.62;
  const far = ["#8fa0b5", "#a79a9c", "#9aa8a6", "#b0a392", "#8d93ad"];
  for (let x = -8, k = 0; x < CITY_W; k++) { const w = 24 + Math.floor(r() * 20); add(farBlock, x, w, 125 + Math.floor(r() * 85), far[k % far.length]); x += w + Math.floor(r() * 8) - 3; }
  // around the crane, far enough back for its arm to swing in front of them
  c.d = 0.56;
  add(domeHall, 109, 188, "#c4b49c");
  add(archTower, 150, 240, 22, "#8a9ac0");
  add(cobTower, 246, 256, "#c0a9a0");
  // more cranes, at work on sites hidden behind the towers
  add(towerCrane, 60, 74, 200, { color: "#e07a5f", reach: 24, late: 17, pace: 0.85 });
  add(towerCrane, 391, 58, 200, { color: "#d5dbea", reach: 22, flip: -1, late: 31, pace: 1.1 });
  add(towerCrane, 580, 62, 200, { color: "#e8b64a", reach: 28, flip: -1, late: 8, pace: 0.95 });
  // landmarks peeking out between the towers below
  c.d = 0.46;
  add(gherkin, 21, 226, 32, "#7fa3ad");
  add(tvTower, 127, 262, "#b3a9c4");
  add(buildingSite, 170, 216, 34, "#b0a392");
  add(pyramidTower, 294, 272, 48, "#c9c3d0");
  add(twins, 425, 250, "#8c94c0");
  add(twistTower, 549, 222, 20, "#7f9dbb");
  add(pagodaTower, 616, 236, "#6fa398");
  add(sailTower, 696, 230, 30, "#a9b8d0");
  c.d = 0.3;
  add(glassTower, 34, 50, 226, "#7fa6bd", { slant: 14 });
  add(brickFlats, 150, 56, 188, "#c08a5e", { escape: false });
  add(ribbonOffice, 252, 58, 222, "#c9c3b6", "#b5574a");
  add(balconyCondo, 352, 52, 236, "#d9c7ae", "#7d8f9a");
  add(bracedTower, 446, 46, 268, "#5a6675");
  add(roundTower, 556, 40, 232, "#b9a7c4", "home");
  add(decoTower, 640, 50, 262, "#c7a78a");
  c.d = 0;
  add(brickFlats, 2, 62, 164, "#b5523f");
  add(clockTower, 70, 32, 206, "#d2b48a");
  add(townBlock, 104, 34, 134, "#efcf92", "#b4533f", { top: "hip", shutters: "#4f8074" });
  add(townBlock, 138, 32, 158, "#8fb6bd", "#4f5a70", { top: "step", shutters: "#3f6480", balcony: 0 });
  add(townBlock, 170, 34, 122, "#dd937b", "#6e4a42", { top: "garden", shutters: "#7a3f42", balcony: 2 });
  add(balconyCondo, 204, 56, 218, "#f1ece2", "#3f8f97");
  add(mansard, 264, 48, 128, "#e2cba4", "#5b6a80");
  add(decoTower, 316, 58, 288, "#e0b985");
  add(roundTower, 380, 40, 176, "#7fb6a8");
  add(hotel, 424, 56, 198, "#cf8f6a");
  add(glassTower, 486, 54, 276, "#4f86a8", { slant: 26, mast: 20 });
  add(townBlock, 541, 34, 150, "#bfc78c", "#8a4a38", { top: "step", shutters: "#5c4a3f", balcony: 1 });
  add(townBlock, 575, 35, 128, "#f0dcb8", "#3f6f7d", { top: "hip", shutters: "#3f6f7d", balcony: 0 });
  add(ribbonOffice, 610, 60, 186, "#a9b4bd", "#8b93ff", true);
  add(brickFlats, 674, 50, 150, "#8e4a55", { tank: true, escape: false });

  for (let i = 0; i < c.id.length; i++) if (c.id[i]) c.windows[c.id[i]].pixels.push(i);
  schedule(c);
  populate(c);
  return c;
}

/* ───────── lighting ───────── */
const LIGHT = {
  night:     { front: [0.27, 0.28, 0.42], side: [0.17, 0.18, 0.31],  add: [4, 5, 22],   haze: [38, 38, 96],    glass: [[24, 26, 62], [36, 38, 88]],     glow: [30, 22, 62] },
  morning:   { front: [1.0, 0.9, 0.9],    side: [0.62, 0.58, 0.76],  add: [8, 4, 10],   haze: [218, 190, 228], glass: [[255, 208, 204], [128, 138, 214]], glow: [26, 10, 0] },
  afternoon: { front: [1.0, 1.0, 1.0],    side: [0.68, 0.7, 0.84],   add: [0, 2, 10],   haze: [160, 180, 246], glass: [[190, 208, 255], [82, 100, 190]],  glow: [0, 4, 14] },
  evening:   { front: [0.6, 0.46, 0.64],  side: [0.98, 0.62, 0.66],  add: [8, 2, 20],   haze: [142, 74, 142],  glass: [[204, 104, 146], [62, 44, 110]],  glow: [34, 6, 30] },
};
// Site palette (navy → indigo → periwinkle → near white). Each wall keeps some of its own
// colour, but is pulled towards this ramp so the whole city belongs to the page.
const RAMP = [[0, [22, 20, 58]], [70, [54, 56, 122]], [135, [106, 114, 194]], [200, [176, 186, 246]], [255, [240, 242, 255]]];
const PULL = 0.56;
function themed(r, g, b) {
  const l = 0.3 * r + 0.59 * g + 0.11 * b;
  let k = 1;
  while (l > RAMP[k][0]) k++;
  const [a, ca] = RAMP[k - 1], [z, cz] = RAMP[k], t = (l - a) / (z - a);
  return [r, g, b].map((v, i) => v * (1 - PULL) + (ca[i] + (cz[i] - ca[i]) * t) * PULL);
}
export function paintPhase(city, phase, ctx) {
  const L = LIGHT[phase], img = ctx.createImageData(CITY_W, CITY_H), out = img.data, own = city.building;
  for (let i = 0; i < city.mat.length; i++) {
    const m = city.mat[i];
    if (!m) continue;
    const x = i % CITY_W, y = Math.floor(i / CITY_W), k = y / CITY_H, d = city.depth[i];
    const raw = [city.rgb[i * 3], city.rgb[i * 3 + 1], city.rgb[i * 3 + 2]];
    const base = m < GLASS && city.id[i] ? raw : themed(...raw); // neon and clock faces keep their colour
    // dark outline where a foreground building meets sky or another building
    const edge = d === 0 && (own[i - 1] !== own[i] || own[i + 1] !== own[i] || own[i - CITY_W] !== own[i]);
    const shine = m === GLASS && (x + y) % 58 < 7 ? 1.14 : 1; // diagonal reflection across the glass
    const low = Math.max(0, (k - 0.35) / 0.65);
    for (let ch = 0; ch < 3; ch++) {
      let v;
      if (m >= GLASS) v = (L.glass[0][ch] * (1 - k) + L.glass[1][ch] * k) * (m === GLASS_SIDE ? 0.78 : shine);
      else v = base[ch] * (m === SIDE ? L.side[ch] : L.front[ch]) + L.add[ch];
      if (edge) v = v * 0.42 + [8, 8, 26][ch];
      v += L.glow[ch] * low * low; // light rising from the streets
      out[i * 4 + ch] = v * (1 - d) + L.haze[ch] * d;
    }
    out[i * 4 + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
}

/* Each window gets its own on/off times, as fractions of the day cycle:
   0–.17 night · .25–.38 morning · .47–.62 afternoon · .70–.81 evening · .90–1 night */
const HOME = ["#ffd36b", "#ffc15c", "#ffe3a0", "#ffb257", "#ffd98a"];
const OFFICE = ["#fff0c0", "#ffe59a", "#dfe4ff", "#b9c2ff"];
function schedule(city) {
  const r = rng(77), pick = (a) => a[Math.floor(r() * a.length)];
  for (const w of city.windows) {
    if (!w) continue;
    w.gloom = w.side || w.kind === "beacon" ? 9 : 0.35 + r() * 2.2; // switched on early when it gets this dark outside
    if (w.kind === "beacon") w.color = "#ff5a5a";
    else if (w.kind === "office") w.color = pick(OFFICE);
    else if (w.kind !== "sign") w.color = r() < 0.05 ? "#a9d2ff" : pick(HOME);
  }
}
// Who switches what on, and when, is rolled again for every window every day.
function rollLights(city, day, seed) {
  const r = rng(seed + day * 7919 + 1), between = (a, b) => a + r() * (b - a);
  const offices = between(0.4, 0.6), homes = between(0.6, 0.8);           // how busy tonight is
  const mornings = between(0.15, 0.38), daytime = between(0.03, 0.12);    // and how many bother in daylight
  return city.windows.map((w) => {
    if (!w) return null;
    if (w.kind === "sign") return [[between(0.655, 0.71), between(1.17, 1.22)]];
    if (w.kind === "beacon") return [[0.64, 1.23]];
    const on = [], office = w.kind === "office";
    if (r() < (office ? offices : homes)) {
      if (office) on.push([between(0.63, 0.8), r() < 0.25 ? between(1.1, 1.2) : between(0.86, 1.12)]);
      else on.push([between(0.65, 0.9), between(1.0, 1.2)]);
    }
    if (r() < mornings) { const from = office ? between(0.23, 0.36) : between(0.18, 0.33); on.push([from, from + between(0.04, 0.2)]); }
    if (r() < daytime) { const from = between(0.38, 0.56); on.push([from, from + between(0.05, 0.2)]); }
    return on;
  });
}
function rollOutings(city, day, seed) {
  const r = rng(seed + day * 6101 + 2), between = (a, b) => a + r() * (b - a);
  const mood = between(0.7, 1.2); // some days more people fancy the fresh air
  return city.people.map(() => {
    const out = [];
    if (r() < 0.14 * mood) out.push([between(0.22, 0.34), between(0.38, 0.5)]);  // morning coffee
    if (r() < 0.12 * mood) out.push([between(0.44, 0.52), between(0.56, 0.66)]); // midday sun
    if (r() < 0.38 * mood) out.push([between(0.64, 0.75), between(0.84, 1.08)]); // watching the sunset
    return out;
  });
}
// `on` is today's plan; `late` is yesterday's, which may run past midnight
export function rollDay(city, day, seed) {
  const today = rollLights(city, day, seed), before = rollLights(city, day - 1, seed);
  city.windows.forEach((w, i) => { if (w) { w.on = today[i]; w.late = before[i]; } });
  const outings = rollOutings(city, day, seed), earlier = rollOutings(city, day - 1, seed);
  city.people.forEach((who, i) => { who.out = outings[i]; who.late = earlier[i]; });
}
export function isLit(w, p) {
  return w.on.some(([a, b]) => p >= a && p < b) || w.late.some(([a, b]) => p + 1 >= a && p + 1 < b);
}
// rooftop warning lights flash slowly, each at its own pace so the city never blinks in step
export function beaconOn(w, time) {
  const x = w.pixels[0] % CITY_W, period = 1800 + (x * 37) % 900;
  return (time + x * 211) % period < period * 0.5;
}
// a layer of snow on everything that faces the sky
export function paintSnow(city, ctx) {
  for (let i = CITY_W * 2; i < city.mat.length; i++) {
    if (!city.mat[i] || city.mat[i] >= GLASS) continue;
    const up = i - CITY_W, open = !city.mat[up] || (city.building[up] !== city.building[i] && city.depth[up] > city.depth[i]);
    if (!open) continue;
    ctx.globalAlpha = 1 - city.depth[i] * 0.6;
    ctx.fillStyle = "#f4f5ff";
    const x = i % CITY_W, y = Math.floor(i / CITY_W);
    ctx.fillRect(x, y - 1, 1, 2);
    if ((x * 7) % 5 < 2) ctx.fillRect(x, y + 1, 1, 1);
  }
  ctx.globalAlpha = 1;
}

/* ───────── people ───────── */
const SKIN = ["#ffcfa3", "#e8ae7f", "#c98a5e", "#8f5d3f"];
const HAIR = ["#3a2320", "#1f1b24", "#8a5230", "#d9b25f", "#5b3a52"];
const SHIRT = ["#ff86c8", "#4fe3f5", "#ffd36b", "#8b93ff", "#f4f2ff", "#ff9270", "#7be0a8"];
function populate(city) {
  const r = rng(2024), between = (a, b) => a + r() * (b - a), pick = (a) => a[Math.floor(r() * a.length)];
  // someone moving about inside: only ever visible as a silhouette while the light is on
  for (const w of city.windows) {
    if (!w || !w.h || w.side || w.w < 5 || w.h < 5) continue;
    const chance = w.kind === "office" ? (w.w > 6 ? 0.22 : 0.05) : w.kind === "hotel" ? 0.3 : 0.32;
    if (r() > chance) continue;
    w.guest = { cat: w.kind === "home" && r() < 0.2, pair: w.w > 11 && r() < 0.4, period: between(5000, 11000), phase: r() * 6.28 };
  }
  city.people = [];
  for (const spot of city.spots) {
    city.people.push({ ...spot, skin: hex(pick(SKIN)), hair: hex(pick(HAIR)), shirt: hex(pick(SHIRT)), long: r() < 0.45, period: between(7000, 15000), phase: r() * 6.28, drinks: r() < 0.4, umbrella: r() < 0.45 });
  }
}
// daylight falling on people, by time of day
const TINT = [[0, [0.55, 0.52, 0.78]], [0.17, [0.55, 0.52, 0.78]], [0.25, [1, 0.9, 0.9]], [0.38, [1, 0.9, 0.9]], [0.47, [1, 1, 1]], [0.62, [1, 1, 1]], [0.7, [0.88, 0.66, 0.8]], [0.83, [0.88, 0.66, 0.8]], [0.93, [0.55, 0.52, 0.78]], [1, [0.55, 0.52, 0.78]]];
export function paintPeople(city, p, time, ctx, wet = 0) {
  ctx.clearRect(0, 0, CITY_W, CITY_H);
  const k = Math.max(1, TINT.findIndex(([at]) => at >= p)), [a, ca] = TINT[k - 1], [b, cb] = TINT[k];
  const tint = ca.map((v, i) => v + ((cb[i] - v) * (p - a)) / (b - a));
  for (const who of city.people) {
    let alpha = 0; // step out and go back in gently
    for (const [spells, q] of [[who.out, p], [who.late, p + 1]]) for (const [from, to] of spells) if (q > from && q < to) alpha = Math.max(alpha, Math.min(1, (q - from) / 0.012, (to - q) / 0.012));
    if (!who.umbrella) alpha *= Math.max(0, 1 - wet * 2.5); // no umbrella: back inside
    if (!alpha) continue;
    const dot = (x, y, c) => {
      const i = y * CITY_W + x;
      if (city.building[i] !== who.b) { if (city.building[i] || y >= who.rail) return; } // hidden by a nearer building
      ctx.globalAlpha = alpha * (1 - city.depth[i] * 0.4);
      ctx.fillStyle = `rgb(${c.map((v, n) => Math.round(v * tint[n])).join()})`;
      ctx.fillRect(x, y, 1, 1);
    };
    const t = time / who.period * 6.28 + who.phase;
    const walk = (Math.max(-1, Math.min(1, Math.sin(t) * 1.4)) + 1) / 2; // pauses at either end
    const x = Math.round(who.x0 + (who.x1 - who.x0) * walk);
    const y = who.rail - 5, look = Math.cos(t) > 0 ? 1 : 0;
    dot(x, y, who.hair); dot(x + 1, y, who.hair);
    dot(x + look, y + 1, who.skin); dot(x + 1 - look, y + 1, who.long ? who.hair : who.skin);
    for (let j = 2; j < 5; j++) { dot(x, y + j, who.shirt); dot(x + 1, y + j, who.shirt); }
    if (who.long) dot(x + (look ? 0 : 1), y + 2, who.hair);
    if (wet > 0.25) { // umbrella up
      for (let i = -1; i < 3; i++) dot(x + i, y - 2, who.shirt);
      for (let i = -2; i < 4; i++) dot(x + i, y - 1, who.shirt);
    }
    const sip = wet < 0.1 && who.drinks && Math.sin(time / 900 + who.phase) > 0.75, hand = look ? x + 2 : x - 1;
    dot(hand, y + (sip ? 2 : 4), who.skin); if (!sip) dot(hand, y + 3, who.shirt);
  }
  ctx.globalAlpha = 1;
}

/* ───────── clock ───────── */
// The tower tells the sky's own time, so it follows the visitor's clock and the fast-forward button.
export function paintClock(city, date, ctx) {
  const { x, y } = city.clock, minutes = date.getMinutes() + date.getSeconds() / 60, hours = (date.getHours() % 12) + minutes / 60;
  ctx.fillStyle = "#3a3036";
  for (const [turn, length] of [[minutes / 60, 7], [hours / 12, 4]]) {
    const a = turn * Math.PI * 2;
    for (let k = 0; k <= length; k++) ctx.fillRect(x + Math.round(Math.sin(a) * k), y - Math.round(Math.cos(a) * k), 1, 1);
  }
  ctx.fillStyle = "#c9563f"; ctx.fillRect(x, y, 1, 1);
}

/* ───────── lookout deck ───────── */
// Lamps circling the TV tower's deck: seen side on they glide across the front, slower and closer near the edges.
export function paintDeck(city, time, ctx) {
  const w = city.deck, half = w.w / 2, lamps = 5;
  ctx.fillStyle = "#4a2a6e"; ctx.globalAlpha = 0.45; // dim the band so the lamps stand out
  ctx.fillRect(w.x, w.y, w.w, w.h);
  for (let k = 0; k < lamps; k++) {
    const turn = (k / lamps) * Math.PI * 2 + time / 1500;
    if (Math.cos(turn) <= 0) continue; // round the back
    const x = Math.round(w.x + half - 1 + Math.sin(turn) * (half - 1));
    ctx.fillStyle = NEON.pink; ctx.globalAlpha = 0.8;
    ctx.fillRect(Math.max(w.x, x - 1), w.y, Math.min(w.x + w.w, x + 3) - Math.max(w.x, x - 1), w.h);
    ctx.fillStyle = "#ffe3f3"; ctx.globalAlpha = 0.95; ctx.fillRect(x, w.y, 2, w.h);
  }
  ctx.globalAlpha = 1;
}

/* ───────── crane ───────── */
const HOUR = [[0, "night"], [0.17, "night"], [0.25, "morning"], [0.38, "morning"], [0.47, "afternoon"], [0.62, "afternoon"], [0.7, "evening"], [0.83, "evening"], [0.93, "night"], [1, "night"]];
// One round of work: [seconds, where the arm points (1 left, -1 right), hook up 0 or down 1, carrying].
// It fetches a load on the right, swings round, sets it down on the left and goes back for the next.
const SHIFT = [[0, -1, 0, 0], [6, -1, 1, 0], [8, -1, 1, 1], [14, -1, 0, 1], [25, 1, 0, 1], [29, 1, 1, 1], [31, 1, 1, 0], [35, 1, 0, 0], [46, -1, 0, 0]];
const HOOK = 8; // cable length with the hook up
const smooth = (t) => t * t * (3 - 2 * t);
export function paintCranes(city, p, time, ctx) {
  for (const crane of city.cranes) paintCrane(city, crane, p, time, ctx);
}
function paintCrane(city, { x: cx, y: cy, d, color, reach, lows, flip, late, pace }, p, time, ctx) {
  const k = Math.max(1, HOUR.findIndex(([at]) => at >= p)), [a, from] = HOUR[k - 1], [b, to] = HOUR[k], mix = (p - a) / (b - a);
  const lit = (rgb) => { // the same light and haze paintPhase gives the building below it
    const base = themed(...rgb), at = (name) => base.map((v, n) => (v * LIGHT[name].front[n] + LIGHT[name].add[n]) * (1 - d) + LIGHT[name].haze[n] * d);
    const start = at(from), end = at(to);
    return `rgb(${start.map((v, n) => Math.round(v + (end[n] - v) * mix)).join()})`;
  };
  const paint = lit(hex(color)), brace = lit(tone(hex(color), 0.7)), dark = lit(hex("#6a6258"));
  const dot = (x, y, fill) => {
    const i = y * CITY_W + x;
    if (city.mat[i] && city.depth[i] < d) return; // hidden by a nearer building
    ctx.fillStyle = fill; ctx.fillRect(x, y, 1, 1);
  };
  const s = ((time / 1000) * pace + late) % SHIFT[SHIFT.length - 1][0], n = SHIFT.findIndex(([at]) => at > s), [t0, way0, down0, load] = SHIFT[n - 1], [t1, way1, down1] = SHIFT[n];
  const u = smooth((s - t0) / (t1 - t0)), low = lows[way0 * flip > 0 ? 0 : 1];
  const drop = Math.round(HOOK + (low - HOOK) * (down0 + (down1 - down0) * u));
  // seen side on, a turning arm shortens, points at us, then grows out the other way
  const turn = flip * way0 * (way0 === way1 ? 1 : Math.cos(Math.PI * u)), tip = Math.round(-reach * turn), tail = Math.round((reach / 2) * turn);
  const line = (x0, y0, x1, y1, fill) => { const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= steps; i++) dot(cx + Math.round(x0 + ((x1 - x0) * i) / steps), cy + Math.round(y0 + ((y1 - y0) * i) / steps), fill); };
  line(0, -9, Math.round(tip * 0.7), -3, brace); line(0, -9, tail, -1, brace); // stays from the masthead
  line(0, -3, tip, -3, paint); line(tail, 0, tip, 0, paint);
  for (let i = 0; i <= 10; i++) line(Math.round((tip * i) / 10), -2, Math.round((tip * i) / 10), -1, brace);
  for (let i = -2; i <= 2; i++) line(tail + i, 1, tail + i, 4, dark); // counterweight
  const hook = Math.round(tip * 0.75);
  line(hook, 1, hook, drop, dark); line(hook - 1, drop, hook + 1, drop, paint);
  if (load) for (let j = 1; j <= 3; j++) line(hook - 3, drop + j, hook + 3, drop + j, j === 1 ? dark : lit(hex("#c9704a")));
}

// Where the silhouette stands right now; changes only when it takes a step
export function guestStep(w, time) {
  const g = w.guest;
  if (g.cat) return Math.sin(time / 700 + g.phase) > 0.6 ? 1 : 0; // tail flick
  const room = w.w - 4, u = Math.sin((time / g.period) * 6.28 + g.phase) * 1.5;
  return Math.round(((Math.max(-1, Math.min(1, u)) + 1) / 2) * room);
}
const CAT = ["#.#", "###", "###"]; // under half a person's height
function inGuest(w, x, y, step) {
  const g = w.guest, dx = x - w.x, up = w.y + w.h - 1 - y;
  if (g.cat) { const row = 2 - up; return row >= 0 && (CAT[row][dx - 1] === "#" || (step === 1 && row === 1 && dx === 4)); }
  const tall = Math.min(w.h - 1, 7), body = (at) => { const i = dx - at; return up < tall && (up >= tall - 2 ? i === 1 || i === 2 : i >= 0 && i <= 3); };
  return body(step) || (g.pair && body(w.w - 5 - Math.floor(step / 3)));
}
export function paintWindow(city, w, lit, ctx, step = 0) {
  if (!lit) { for (const i of w.pixels) ctx.clearRect(i % CITY_W, Math.floor(i / CITY_W), 1, 1); return; }
  ctx.fillStyle = w.color;
  const sill = Math.floor(w.pixels[w.pixels.length - 1] / CITY_W);
  for (const i of w.pixels) { ctx.globalAlpha = (1 - city.depth[i] * 0.55) * (w.kind !== "sign" && Math.floor(i / CITY_W) === sill ? 0.78 : 1); ctx.fillRect(i % CITY_W, Math.floor(i / CITY_W), 1, 1); }
  if (w.guest) {
    ctx.fillStyle = w.kind === "office" ? "#4a4d86" : "#6b3f4e";
    for (const i of w.pixels) {
      const x = i % CITY_W, y = Math.floor(i / CITY_W);
      if (inGuest(w, x, y, step)) { ctx.globalAlpha = 0.92 - city.depth[i] * 0.5; ctx.fillRect(x, y, 1, 1); }
    }
  }
  ctx.globalAlpha = 1;
}

/* ───────── parties ───────── */
const DISCO = ["#ff5fb4", "#4fe3f5", "#8b6bff", "#ffd36b"];
const FIRST_NIGHT = 20000; // counted from here (October 2024), in days since 1970
// How many buildings have a party on: a few on weekdays, lots on Friday and Saturday, some on Sunday
function partyCount(night) {
  const weekday = (night + 4) % 7, r = rng(night * 6397 + 5)(); // 0 is Sunday
  if (weekday === 5) return 5 + Math.floor(r * 2);
  if (weekday === 6) return 5; // with Friday's six that is all 11 host buildings, so none repeats
  if (weekday === 0) return 3 + Math.floor(r * 2);
  return r < 0.15 ? 0 : r < 0.65 ? 1 : 2;
}
// The night's parties, the same for every visitor. Buildings take turns, so none hosts two nights running.
function planParties(city, night) {
  if (!city.hosts) {
    const r = rng(404), hosts = new Map();
    for (const w of city.windows) {
      if (!w || w.side || !(w.w >= 5 && w.h >= 5 && w.w * w.h >= 35) || w.y > 225 || w.pixels.length < w.w * w.h * 0.6) continue;
      const b = city.building[w.pixels[0]];
      hosts.set(b, [...(hosts.get(b) || []), w]);
    }
    city.hosts = [...hosts.values()].map((windows) => [r(), windows]).sort((a, b) => a[0] - b[0]).map(([, windows]) => windows);
  }
  let turn = 0;
  for (let n = FIRST_NIGHT; n < night; n++) turn += partyCount(n);
  const r = rng(night * 4099 + 9), weekday = (night + 4) % 7, big = weekday === 5 || weekday === 6, parties = [];
  for (let k = 0; k < partyCount(night); k++) {
    const rooms = [...city.hosts[(turn + k) % city.hosts.length]];
    const many = 1 + Math.floor(r() * (big ? 4 : 2.4)); // several rooms of one building can be at it
    for (let j = 0; j < many && rooms.length; j++) {
      const [w] = rooms.splice(Math.floor(r() * rooms.length), 1);
      parties.push({ w, from: 0.94 + r() * 0.035, to: (big ? 1.06 : 1.02) + r() * 0.04, phase: Math.floor(r() * 40) });
    }
  }
  return parties;
}
// Parties on right now: 8 pm or so until midnight-ish on weekdays, until about 3 am on Friday and Saturday
export function partiesAt(city, day, p) {
  const night = p < 0.5 ? day - 1 : day, q = p < 0.5 ? p + 1 : p; // the small hours belong to the evening before
  if (q < 0.94) return new Map();
  if (city.partyNight !== night) { city.partyNight = night; city.parties = planParties(city, night); }
  return new Map(city.parties.filter(({ from, to }) => q >= from && q < to).map(({ w, phase }) => [w, phase]));
}
// Disco lights: the whole room is one colour at a time
const discoColor = (time, phase) => DISCO[(Math.floor(time / 700) + phase) % DISCO.length];
export function paintParty(city, w, ctx, time, phase) {
  ctx.fillStyle = discoColor(time, phase);
  for (const i of w.pixels) {
    const x = i % CITY_W, y = Math.floor(i / CITY_W);
    ctx.clearRect(x, y, 1, 1);
    ctx.globalAlpha = 1 - city.depth[i] * 0.4;
    ctx.fillRect(x, y, 1, 1);
  }
  ctx.globalAlpha = 1;
}
// The same colour spilling onto the walls around the flat, fading with distance. Goes underneath whatever
// is on the canvas already, so call it right after paintPeople, which wipes the last frame.
const SPILL = 9;
export function paintPartyGlow(city, parties, ctx, time) {
  ctx.globalCompositeOperation = "destination-over";
  for (const [w, phase] of parties) {
    if (!w.spill) {
      w.spill = [];
      const own = city.building[w.pixels[0]];
      for (let y = Math.max(0, w.y - SPILL); y < Math.min(CITY_H, w.y + w.h + SPILL); y++) {
        for (let x = Math.max(0, w.x - SPILL); x < Math.min(CITY_W, w.x + w.w + SPILL); x++) {
          const i = y * CITY_W + x;
          if (city.building[i] !== own || city.mat[i] >= GLASS) continue; // walls, sills and railings of this building only
          const away = Math.hypot(Math.max(w.x - x, 0, x - w.x - w.w + 1), Math.max(w.y - y, 0, y - w.y - w.h + 1));
          if (away <= SPILL) w.spill.push([x, y, 0.6 * (1 - away / (SPILL + 1)) ** 1.5 * (1 - city.depth[i] * 0.4)]);
        }
      }
    }
    ctx.fillStyle = discoColor(time, phase);
    for (const [x, y, alpha] of w.spill) { ctx.globalAlpha = alpha; ctx.fillRect(x, y, 1, 1); }
  }
  ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
}
