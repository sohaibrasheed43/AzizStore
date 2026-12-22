// Usage: npm run heap:layout   (rewrites lib/heap.json; change counts/sizes/seed below to taste)
// Dense pile: fill a dome with pieces that overlap their neighbours, then stack front-to-back by height.
// Coordinates in % of a box with aspect H/W = 0.78. Deterministic (seeded).
const AR = 0.78;
const sizes = { almond: 11.6, cashew: 11.8, pistachio: 10.4, walnut: 12.6, raisin: 7.4, date: 12.6, apricot: 12, fig: 12.4 }; // cut-outs carry ~15% shadow margin
const weights = { almond: 16, cashew: 15, pistachio: 15, walnut: 9, raisin: 18, date: 11, apricot: 10, fig: 9 };
let seed = 4242; const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const kinds = Object.entries(weights).flatMap(([k, n]) => Array(n).fill(k));
const pick = () => kinds[Math.floor(r() * kinds.length)];
const base = 90, peak = 12, half = 44; // y% of base and peak, half width in x%
// lumpy, slightly lopsided outline so it doesn't look like a perfect dome
const bumps = [0, 1, 2, 3, 4].map(() => ({ f: 3 + r() * 9, p: r() * 6.28, a: 1 + r() * 2.2 }));
const topAt = (x) => {
  const t = Math.abs(x - 48) / half; if (t >= 1) return base;
  const lump = bumps.reduce((s, b) => s + b.a * Math.sin(b.f * (x / 100) * 6.28 + b.p), 0) * (1 - t);
  return base - (base - peak) * Math.pow(1 - t * t, 0.55) * (x < 48 ? 0.97 : 1) + lump;
};
const pts = [];
const place = (pickKind, tries, limit, spill = false) => {
  let n = 0;
  for (let t = 0; t < tries && n < limit; t++) {
    const kind = pickKind();
    const size = sizes[kind] * (0.82 + r() * 0.34);
    let x, y;
    if (spill) { // a few pieces rolled off onto the dish
      x = 50 + (r() < 0.5 ? -1 : 1) * (half - 2 + r() * 6); y = base - r() * 4;
    } else {
      x = 50 + (r() * 2 - 1) * half;
      const yMin = topAt(x) + size * 0.25 / AR, yMax = base - size * 0.1 / AR;
      if (yMin >= yMax) continue;
      y = yMin + r() * (yMax - yMin);
    }
    let ok = true;
    for (const p of pts) {
      const dx = p.x - x, dy = (p.y - y) * AR;
      if (Math.hypot(dx, dy) < (p.size + size) * 0.255) { ok = false; break; }
    }
    if (ok) { pts.push({ kind, x, y, size }); n++; }
  }
};
const big = kinds.filter((k) => k !== 'raisin');
place(() => big[Math.floor(r() * big.length)], 50000, 999);
place(() => 'raisin', 20000, 26);
place(() => big[Math.floor(r() * big.length)], 3000, 6, true);
place(() => 'raisin', 3000, 3, true);
// lower on screen = nearer the viewer = drawn on top; a bit of noise so rows don't look striped
pts.forEach((p) => (p.depth = p.y + (r() - 0.5) * 3));
pts.sort((a, b) => a.depth - b.depth);
const out = pts.map((p, i) => ({
  kind: p.kind, x: +p.x.toFixed(2), y: +p.y.toFixed(2), size: +p.size.toFixed(2),
  rotation: Math.round(r() * 360), shade: +(r() - 0.5).toFixed(2), flip: r() < 0.5, z: i + 1,
}));
import { writeFileSync } from 'node:fs';
writeFileSync(new URL('../lib/heap.json', import.meta.url), JSON.stringify(out).replace(/},{/g, '},\n{') + '\n');
console.error('pieces', out.length);
