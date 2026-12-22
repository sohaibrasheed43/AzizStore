// Turns fruit photos into transparent cut-outs for the home page heap.
//
//   heap-src/almond/*.jpg   heap-src/cashew/*.png   ...   (folder name = heap kind)
//   npm run heap:cutout
//
// Works with:
//   - ordinary photos of pieces on a plain, light background (white paper, a lightbox, a cream cloth).
//     Leave a little space between pieces: each separate piece becomes its own cut-out.
//   - PNGs that already have a transparent background (used as they are, split per piece).
// Output: public/heap/<kind>-<n>.webp (with a soft baked-in shadow) and public/heap/manifest.json.
// Options: --threshold=40 (how different from the background a pixel must be to count as fruit)
//          --max=6 (cut-outs kept per kind)   --size=260 (longest side in px)   --variants=3 (look-alikes per cut-out)

import sharp from 'sharp';
import { readdirSync, mkdirSync, writeFileSync, existsSync, rmSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';

const KINDS = ['almond', 'cashew', 'pistachio', 'walnut', 'raisin', 'date', 'apricot', 'fig'];
const args = Object.fromEntries(process.argv.slice(2).map((a) => a.replace(/^--/, '').split('=')));
const THRESH = Number(args.threshold ?? 40);
const MAX_PER_KIND = Number(args.max ?? 6);
const OUT_SIZE = Number(args.size ?? 260);
const VARIANTS = Number(args.variants ?? 3); // extra look-alikes per cut-out so repeats don't look copy-pasted
const SRC = args.src ?? 'heap-src';
const OUT = args.out ?? 'public/heap';

async function load(file) {
  const img = sharp(file).rotate().resize(1400, 1400, { fit: 'inside', withoutEnlargement: true }).ensureAlpha();
  const { data, info } = await img.raw().toBuffer({ resolveWithObject: true });
  return { data, w: info.width, h: info.height };
}

function foregroundMask({ data, w, h }) {
  const n = w * h;
  let transparent = 0;
  for (let i = 0; i < n; i++) if (data[i * 4 + 3] < 128) transparent++;
  const fg = new Uint8Array(n);
  if (transparent / n > 0.02) {
    for (let i = 0; i < n; i++) fg[i] = data[i * 4 + 3] >= 128 ? 1 : 0;
    return { fg, alphaSource: true };
  }
  // background colour = median of a thin border strip
  const border = [];
  for (let x = 0; x < w; x += 2) for (const y of [0, 1, h - 2, h - 1]) border.push(y * w + x);
  for (let y = 0; y < h; y += 2) for (const x of [0, 1, w - 2, w - 1]) border.push(y * w + x);
  const med = (c) => { const v = border.map((i) => data[i * 4 + c]).sort((a, b) => a - b); return v[v.length >> 1]; };
  const bg = [med(0), med(1), med(2)];
  const bgLum = (bg[0] + bg[1] + bg[2]) / 3;
  // a pixel can belong to the background if it's close to the bg colour, or a grey shadow of it
  const bgLike = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    const r = data[i * 4], g = data[i * 4 + 1], b = data[i * 4 + 2];
    const d = Math.sqrt(0.3 * (r - bg[0]) ** 2 + 0.59 * (g - bg[1]) ** 2 + 0.11 * (b - bg[2]) ** 2);
    const chroma = Math.max(r, g, b) - Math.min(r, g, b);
    const lum = (r + g + b) / 3;
    bgLike[i] = d < THRESH || (chroma < 20 && lum > bgLum * 0.5) ? 1 : 0;
  }
  // flood fill from the edges, so light patches inside a fruit stay part of the fruit
  const isBg = new Uint8Array(n);
  const stack = [];
  for (const i of border) if (bgLike[i] && !isBg[i]) { isBg[i] = 1; stack.push(i); }
  while (stack.length) {
    const i = stack.pop(); const x = i % w, y = (i / w) | 0;
    if (x > 0 && bgLike[i - 1] && !isBg[i - 1]) { isBg[i - 1] = 1; stack.push(i - 1); }
    if (x < w - 1 && bgLike[i + 1] && !isBg[i + 1]) { isBg[i + 1] = 1; stack.push(i + 1); }
    if (y > 0 && bgLike[i - w] && !isBg[i - w]) { isBg[i - w] = 1; stack.push(i - w); }
    if (y < h - 1 && bgLike[i + w] && !isBg[i + w]) { isBg[i + w] = 1; stack.push(i + w); }
  }
  for (let i = 0; i < n; i++) fg[i] = isBg[i] ? 0 : 1;
  return { fg: openClose(fg, w, h), alphaSource: false };
}

function morph(m, w, h, grow) {
  const o = new Uint8Array(m.length);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let v = grow ? 0 : 1;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const xx = x + dx, yy = y + dy;
      const s = xx < 0 || yy < 0 || xx >= w || yy >= h ? 0 : m[yy * w + xx];
      if (grow ? s : !s) { v = grow ? 1 : 0; }
    }
    o[y * w + x] = v;
  }
  return o;
}
const openClose = (m, w, h) => morph(morph(morph(morph(m, w, h, false), w, h, true), w, h, true), w, h, false);

function components(fg, w, h) {
  const lab = new Int32Array(fg.length).fill(-1);
  const comps = [];
  for (let s = 0; s < fg.length; s++) {
    if (!fg[s] || lab[s] >= 0) continue;
    const id = comps.length; const c = { id, area: 0, x0: w, y0: h, x1: 0, y1: 0, edge: false };
    const st = [s]; lab[s] = id;
    while (st.length) {
      const i = st.pop(); const x = i % w, y = (i / w) | 0;
      c.area++; c.x0 = Math.min(c.x0, x); c.x1 = Math.max(c.x1, x); c.y0 = Math.min(c.y0, y); c.y1 = Math.max(c.y1, y);
      if (x === 0 || y === 0 || x === w - 1 || y === h - 1) c.edge = true;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
        const j = yy * w + xx; if (fg[j] && lab[j] < 0) { lab[j] = id; st.push(j); }
      }
    }
    comps.push(c);
  }
  return { lab, comps };
}

// one byte per pixel, whatever channel layout sharp picks internally
async function gray(pipeline) {
  const { data, info } = await pipeline.raw().toBuffer({ resolveWithObject: true });
  if (info.channels === 1) return data;
  const out = Buffer.alloc(info.width * info.height);
  for (let i = 0; i < out.length; i++) out[i] = data[i * info.channels];
  return out;
}

async function cutPiece(img, lab, c, outFile) {
  const pad = 4;
  const x0 = Math.max(0, c.x0 - pad), y0 = Math.max(0, c.y0 - pad);
  const x1 = Math.min(img.w - 1, c.x1 + pad), y1 = Math.min(img.h - 1, c.y1 + pad);
  const cw = x1 - x0 + 1, ch = y1 - y0 + 1;
  const rgba = Buffer.alloc(cw * ch * 4);
  const alpha = Buffer.alloc(cw * ch);
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
    const si = (y + y0) * img.w + (x + x0), di = y * cw + x;
    const inside = lab[si] === c.id;
    rgba[di * 4] = img.data[si * 4]; rgba[di * 4 + 1] = img.data[si * 4 + 1]; rgba[di * 4 + 2] = img.data[si * 4 + 2];
    alpha[di] = inside ? img.data[si * 4 + 3] : 0;
  }
  // feather the edge a touch so it doesn't look cut with scissors
  const soft = await gray(sharp(alpha, { raw: { width: cw, height: ch, channels: 1 } }).blur(1.1));
  for (let i = 0; i < cw * ch; i++) rgba[i * 4 + 3] = soft[i];
  const piece = await sharp(rgba, { raw: { width: cw, height: ch, channels: 4 } }).png().toBuffer();

  // soft contact shadow, baked in so the browser doesn't have to draw 150 filters
  const m = Math.round(Math.max(cw, ch) * 0.08);
  const shadowA = await gray(sharp(soft, { raw: { width: cw, height: ch, channels: 1 } })
    .extend({ top: m, bottom: m, left: m, right: m, background: { r: 0, g: 0, b: 0, alpha: 1 } })
    .blur(Math.max(2, m / 3)));
  const W = cw + 2 * m, H = ch + 2 * m;
  const shadow = Buffer.alloc(W * H * 4);
  for (let i = 0; i < W * H; i++) { shadow[i * 4] = 59; shadow[i * 4 + 1] = 42; shadow[i * 4 + 2] = 30; shadow[i * 4 + 3] = Math.round(shadowA[i] * 0.32); }
  const offY = Math.round(m * 0.35);
  const out = await sharp(shadow, { raw: { width: W, height: H, channels: 4 } })
    .composite([{ input: piece, left: m, top: Math.max(0, m - offY) }])
    .png().toBuffer();
  // square canvas so it sits nicely in the heap's square slots
  const side = Math.max(W, H);
  // two pipelines on purpose: sharp always resizes before extending within one pipeline
  const squared = await sharp(out)
    .extend({ top: Math.floor((side - H) / 2), bottom: Math.ceil((side - H) / 2), left: Math.floor((side - W) / 2), right: Math.ceil((side - W) / 2), background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png().toBuffer();
  await sharp(squared)
    .resize(OUT_SIZE, OUT_SIZE)
    .webp({ quality: 82, alphaQuality: 90, effort: 5 })
    .toFile(outFile);
}

async function main() {
  if (!existsSync(SRC)) { console.error(`No ${SRC}/ folder. Make ${SRC}/<kind>/ folders (kinds: ${KINDS.join(', ')}) and put photos in them.`); process.exit(1); }
  mkdirSync(OUT, { recursive: true });
  for (const f of readdirSync(OUT)) if (/\.(webp|png)$/.test(f)) rmSync(join(OUT, f));
  const manifest = { kinds: {} };
  for (const kind of KINDS) {
    const dir = join(SRC, kind);
    if (!existsSync(dir) || !statSync(dir).isDirectory()) { console.log(`- ${kind}: no folder, skipped`); continue; }
    const files = readdirSync(dir).filter((f) => /\.(jpe?g|png|webp|avif)$/i.test(extname(f)));
    const outs = [];
    for (const f of files) {
      if (outs.length >= MAX_PER_KIND) break;
      const img = await load(join(dir, f));
      const { fg } = foregroundMask(img);
      const { lab, comps } = components(fg, img.w, img.h);
      const big = comps.filter((c) => c.area > 300 && !c.edge);
      if (!big.length) { console.log(`  ${kind}/${f}: nothing found (try --threshold=25 or a plainer background)`); continue; }
      const areas = big.map((c) => c.area).sort((a, b) => a - b);
      const median = areas[areas.length >> 1];
      // drop crumbs and merged clumps of touching pieces
      const keep = big.filter((c) => c.area > median * 0.35 && (big.length === 1 || c.area < median * 2.6));
      let used = 0;
      for (const c of keep.sort((a, b) => b.area - a.area)) {
        if (outs.length >= MAX_PER_KIND) break;
        const name = `${kind}-${outs.length + 1}.webp`;
        await cutPiece(img, lab, c, join(OUT, name));
        outs.push(`/heap/${name}`); used++;
        // look-alikes: a little lighter/darker, warmer/cooler, a touch wider or narrower
        const looks = [
          { brightness: 1.08, saturation: 0.95, hue: 0, sx: 1.0, sy: 0.94 },
          { brightness: 0.9, saturation: 1.08, hue: -4, sx: 0.94, sy: 1.0 },
          { brightness: 1.0, saturation: 0.88, hue: 5, sx: 1.0, sy: 1.0 },
          { brightness: 0.95, saturation: 1.0, hue: 0, sx: 0.9, sy: 1.0 },
        ];
        for (const lk of looks.slice(0, VARIANTS)) {
          const vname = `${kind}-${outs.length + 1}.webp`;
          const w = Math.round(OUT_SIZE * lk.sx), h = Math.round(OUT_SIZE * lk.sy);
          const body = await sharp(join(OUT, name)).modulate({ brightness: lk.brightness, saturation: lk.saturation, hue: lk.hue }).resize(w, h, { fit: 'fill' }).png().toBuffer();
          await sharp(body).extend({ top: Math.floor((OUT_SIZE - h) / 2), bottom: Math.ceil((OUT_SIZE - h) / 2), left: Math.floor((OUT_SIZE - w) / 2), right: Math.ceil((OUT_SIZE - w) / 2), background: { r: 0, g: 0, b: 0, alpha: 0 } })
            .webp({ quality: 82, alphaQuality: 90 }).toFile(join(OUT, vname));
          outs.push(`/heap/${vname}`);
        }
      }
      console.log(`  ${kind}/${f}: ${used} piece(s)${big.length - keep.length ? `, skipped ${big.length - keep.length} (crumbs or touching pieces)` : ''}`);
    }
    if (outs.length) manifest.kinds[kind] = outs;
    console.log(`- ${kind}: ${outs.length} cut-out(s)`);
  }
  writeFileSync(join(OUT, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
  const missing = KINDS.filter((k) => !manifest.kinds[k]);
  console.log(missing.length
    ? `\nWrote ${OUT}/manifest.json. Still missing: ${missing.join(', ')}. The heap keeps the drawings until every kind has a cut-out.`
    : `\nAll ${KINDS.length} kinds ready. Reload the home page.`);
}
main().catch((e) => { console.error(e); process.exit(1); });
