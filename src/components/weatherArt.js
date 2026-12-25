// Rain, snow, fog, lightning and rainbows, drawn onto any canvas.
const seeds = (n, step) => Array.from({ length: n }, (_, i) => (i * step) % 1);
const DROPS = seeds(170, 0.61803), FLAKES = seeds(130, 0.75487);
const BOW = ["#ff7f9a", "#ffb27a", "#ffe28a", "#8fe8b0", "#7fc4ff", "#a99bff"];

// One soft flash every 4.5 seconds at most — never a strobe.
const STRIKE_MS = 4500;
const strike = (time) => ({ n: Math.floor(time / STRIKE_MS), age: time % STRIKE_MS });

export function paintBack(ctx, w, h, now, time) {
  if (now.gloom) {
    ctx.globalAlpha = now.gloom * 0.72;
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#23264f"); g.addColorStop(1, "#6a6f9f");
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  }
  if (now.rainbow) {
    const r = Math.max(w * 0.42, h * 0.5), cx = w * 0.36, cy = h * 0.86;
    ctx.globalAlpha = now.rainbow * 0.5;
    BOW.forEach((color, band) => {
      ctx.fillStyle = color;
      const R = r - band * 3;
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const y = Math.round(cy - Math.sqrt(Math.max(0, R * R - (x - cx) ** 2)));
        const next = Math.round(cy - Math.sqrt(Math.max(0, R * R - (Math.abs(x - cx) + 1) ** 2)));
        ctx.fillRect(x, y, 1, Math.max(3, next - y));
      }
    });
  }
  if (now.storm > 0.6) {
    const { n, age } = strike(time);
    if (age < 260) { // the bolt itself, jagged and behind the buildings
      let x = Math.floor(w * (0.15 + ((n * 0.618) % 1) * 0.7)), y = 0;
      ctx.globalAlpha = 1 - age / 320; ctx.fillStyle = "#f3efff";
      for (let k = 0; y < h * 0.6; k++) {
        const dx = ((n * 7 + k * 13) % 9) - 4, dy = 5 + ((n + k * 5) % 5);
        for (let j = 0; j < dy; j++) ctx.fillRect(x + Math.round((dx * j) / dy), y + j, 2, 1);
        x += dx; y += dy;
      }
    }
  }
}

export function paintFront(ctx, w, h, now, time) {
  if (now.gloom) { ctx.globalAlpha = now.gloom * 0.2; ctx.fillStyle = "#1a1c44"; ctx.fillRect(0, 0, w, h); }
  if (now.rain) {
    const count = Math.floor(DROPS.length * now.rain * Math.min(1, w / 300 + 0.35));
    ctx.fillStyle = "#b9c6ff";
    for (let i = 0; i < count; i++) {
      const s = DROPS[i], speed = 0.2 + (i % 5) * 0.025, fall = s * 7919 + time * speed;
      const y = Math.floor(fall % (h + 10)) - 8, lap = Math.floor(fall / (h + 10));
      const x = Math.floor(((s * 997 + lap * 0.37) % 1) * (w + 30) - y * 0.15);
      ctx.globalAlpha = 0.3 + (i % 3) * 0.13;
      ctx.fillRect(x, y, 1, 3); ctx.fillRect(x - 1, y + 3, 1, 3);
      if (i % 4 === 0) { // splash on the terrace
        const life = (time / 260 + s * 31) % 1, sx = Math.floor(((s * 577 + Math.floor(time / 260 + s * 31) * 0.71) % 1) * w), sy = Math.floor(h * (0.83 + ((i * 0.13) % 0.13)));
        ctx.globalAlpha = 0.5 * (1 - life); ctx.fillRect(sx - 1 - Math.floor(life * 2), sy - Math.floor(life * 2), 1, 1); ctx.fillRect(sx + 1 + Math.floor(life * 2), sy - Math.floor(life * 2), 1, 1);
      }
    }
  }
  if (now.snow) {
    const count = Math.floor(FLAKES.length * now.snow * Math.min(1, w / 300 + 0.35));
    ctx.fillStyle = "#ffffff";
    for (let i = 0; i < count; i++) {
      const s = FLAKES[i], fall = s * 6151 + time * (0.014 + (i % 4) * 0.005), y = Math.floor(fall % (h + 6)) - 4, lap = Math.floor(fall / (h + 6));
      const x = Math.floor(((s * 883 + lap * 0.41) % 1) * w + Math.sin(time / 1400 + i) * 5), size = i % 4 === 0 ? 2 : 1;
      ctx.globalAlpha = 0.6 + (i % 3) * 0.17; ctx.fillRect(x, y, size, size);
    }
  }
  if (now.storm > 0.6) {
    const { age } = strike(time);
    if (age < 420) { ctx.globalAlpha = 0.2 * (1 - age / 420); ctx.fillStyle = "#d9d4ff"; ctx.fillRect(0, 0, w, h); }
  }
}

// mist lies between the city and the terrace, thickest near the ground, with stepped drifting tops
export function paintFog(ctx, w, h, now, time) {
  if (!now.fog) return;
  ctx.fillStyle = "#dcdcf8";
  for (let k = 0; k < 4; k++) {
    ctx.globalAlpha = now.fog * 0.2;
    const base = h * (0.3 + k * 0.14), move = time / (260 - k * 40);
    for (let x = 0; x < w; x += 4) {
      const u = x + move * (k % 2 ? 1 : -1);
      const top = base + Math.sin(u / 47 + k * 2) * 9 + Math.sin(u / 19 + k) * 4;
      ctx.fillRect(x, Math.round(top / 3) * 3, 4, h);
    }
  }
}
