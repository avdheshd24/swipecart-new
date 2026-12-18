// Makes a photo for each demo colour that has none, by recolouring that product's own photo.
// Only the product's main colour (the dominant saturated hue) is changed; background, metal and text are kept.
// Usage: node scripts/recolor-demo.mjs   (writes public/images/demo/products/gen/*.webp)
import sharp from "sharp";
import { mkdirSync } from "node:fs";

const OUT = "public/images/demo/products/gen";
const HEX = { Red: "#c81e2e", Brown: "#5c3a1e", Black: "#18181b", Green: "#2f5d3a", Blue: "#1d6fa5", Silver: "#c0c0c0" };
// seeds: points (fractions of width/height) on the product itself; the recolour spreads from them over similar pixels
const JOBS = [
  ["products/wallet-six-green", "wallet-six", ["Red", "Brown", "Black"], { seeds: [[0.5, 0.3], [0.38, 0.45], [0.62, 0.42]], tol: 60 }],
  ["products/wallet-premium-tan", "wallet-premium", ["Black"], { box: [0.2, 0.3, 0.83, 0.9], test: (h, s, l) => hueDist(h, 22) < 22 && s > 0.3 && l > 0.15 && l < 0.8 }],
  ["products/ladies-long-black", "ladies-long", ["Brown", "Green"], { fromDark: true }],
  ["products/ladies-clutch-brown", "ladies-clutch", ["Red", "Green", "Black"], { box: [0.08, 0.0, 0.98, 0.95], test: (h, s, l) => hueDist(h, 10) < 30 && s > 0.12 && l > 0.08 && l < 0.36 }],
  ["categories/bracelet-name", "bracelet", ["Silver"]],
];

const rgb2hsl = (r, g, b) => { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let h = 0, s = 0; const l = (mx + mn) / 2;
  if (mx !== mn) { const d = mx - mn; s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; } return [h, s, l]; };
const hsl2rgb = (h, s, l) => { const k = (n) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l), f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1)); return [f(0) * 255, f(8) * 255, f(4) * 255]; };
const hex2hsl = (h) => rgb2hsl(...[1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
const hueDist = (a, b) => { const d = Math.abs(a - b) % 360; return Math.min(d, 360 - d); };

mkdirSync(OUT, { recursive: true });
for (const [src, base, colours, opt = {}] of JOBS) {
  const { data, info } = await sharp(`public/images/demo/${src}.webp`).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const n = info.width * info.height;
  // dominant hue among saturated, mid-light pixels
  const hist = new Float64Array(36); let lsum = 0, lcnt = 0;
  for (let i = 0; i < n; i++) { const [h, s, l] = rgb2hsl(data[i * 3], data[i * 3 + 1], data[i * 3 + 2]); if (s > 0.25 && l > 0.12 && l < 0.85) hist[Math.floor(h / 10) % 36] += s; }
  const domHue = hist.indexOf(Math.max(...hist)) * 10 + 5;
  let mask = null;
  if (opt.seeds) {
    mask = new Uint8Array(n); const W = info.width, H = info.height, tol2 = opt.tol ** 2;
    const px = (i) => [data[i * 3], data[i * 3 + 1], data[i * 3 + 2]];
    for (const [fx, fy] of opt.seeds) {
      const s0 = Math.floor(fy * H) * W + Math.floor(fx * W); const ref = px(s0);
      const step2 = (opt.step ?? 255) ** 2; const stack = [[s0, s0]]; if (mask[s0]) continue;
      while (stack.length) { const [i, from] = stack.pop(); if (mask[i]) continue; const c = px(i), f = px(from);
        if ((c[0] - ref[0]) ** 2 + (c[1] - ref[1]) ** 2 + (c[2] - ref[2]) ** 2 > tol2) continue;
        if ((c[0] - f[0]) ** 2 + (c[1] - f[1]) ** 2 + (c[2] - f[2]) ** 2 > step2) continue; mask[i] = 1;
        const x = i % W, y = (i / W) | 0; if (x > 0) stack.push([i - 1, i]); if (x < W - 1) stack.push([i + 1, i]); if (y > 0) stack.push([i - W, i]); if (y < H - 1) stack.push([i + W, i]); }
    }
    // close small holes (texture, highlights) with a 2-pass dilate/erode
    const morph = (m, grow) => { const o = new Uint8Array(n); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let v = grow ? 0 : 1; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const xx = x + dx, yy = y + dy; const mv = xx < 0 || yy < 0 || xx >= W || yy >= H ? 0 : m[yy * W + xx]; if (grow ? mv : !mv) { v = grow ? 1 : 0; } } o[y * W + x] = v; } return o; };
    mask = morph(morph(mask, true), false);
  }
  if (opt.box) { const [x0, y0, x1, y1] = opt.box; const W = info.width, H = info.height; mask = new Uint8Array(n);
    for (let i = 0; i < n; i++) { const x = (i % W) / W, y = ((i / W) | 0) / H; if (x < x0 || x > x1 || y < y0 || y > y1) continue; const [h, s, l] = rgb2hsl(data[i * 3], data[i * 3 + 1], data[i * 3 + 2]); if (opt.test(h, s, l)) mask[i] = 1; } }
  const isMain = (h, s, l, i) => mask ? mask[i] === 1 : opt.fromDark ? (l < 0.22 && s < 0.35) : (s > 0.18 && l > 0.06 && l < 0.92 && hueDist(h, domHue) < 30);
  for (let i = 0; i < n; i++) { const [h, s, l] = rgb2hsl(data[i * 3], data[i * 3 + 1], data[i * 3 + 2]); if (isMain(h, s, l, i)) { lsum += l; lcnt++; } }
  const avgL = lcnt ? lsum / lcnt : 0.4;
  for (const c of colours) {
    const [th, ts, tl] = hex2hsl(HEX[c]);
    const out = Buffer.from(data);
    for (let i = 0; i < n; i++) {
      const [h, s, l] = rgb2hsl(data[i * 3], data[i * 3 + 1], data[i * 3 + 2]);
      if (!isMain(h, s, l, i)) continue;
      // keep the leather's shading: scale lightness around the target, keep relative texture
      const rel = l / avgL;
      const nl = Math.max(0, Math.min(0.97, tl * (c === "Black" ? 0.9 : 1.1) * rel));
      const ns = c === "Black" || c === "Silver" ? Math.min(0.06, s) : Math.min(1, ts * 0.85 + s * 0.15);
      const [r, g, b] = hsl2rgb(th, ns, nl);
      out[i * 3] = r; out[i * 3 + 1] = g; out[i * 3 + 2] = b;
    }
    const file = `${OUT}/${base}-${c.toLowerCase()}.webp`;
    await sharp(out, { raw: { width: info.width, height: info.height, channels: 3 } }).webp({ quality: 80 }).toFile(file);
    console.log(file, "from hue", domHue, "avgL", avgL.toFixed(2), "pixels", lcnt);
  }
}

// Colours that already appear in a group photo: cut that one item out and centre it on a clean square.
const CROPS = [
  // [source, output, [left, top, width, height] in source pixels, background or null to keep a square crop]
  ["categories/leather-keychains", "leather-keychain-brown", [44, 228, 254, 70], "#efece6"],
  ["categories/leather-keychains", "leather-keychain-black", [44, 362, 254, 70], "#efece6"],
  ["categories/leather-keychains", "leather-keychain-red", [312, 368, 256, 70], "#efece6"],
  ["categories/leather-keychains", "leather-keychain-blue", [300, 226, 246, 70], "#efece6"],
  ["categories/passport-cover-pair", "passport-cover-pink", [0, 150, 460, 460], null],
  ["categories/passport-cover-pair", "passport-cover-black", [300, 120, 460, 460], null],
];
for (const [src, name, [left, top, width, height], bg] of CROPS) {
  const cut = sharp(`public/images/demo/${src}.webp`).extract({ left, top, width, height });
  const file = `${OUT}/${name}.webp`;
  if (!bg) { await cut.resize(800, 800).webp({ quality: 80 }).toFile(file); }
  else {
    const piece = await cut.resize(580).toBuffer();
    await sharp({ create: { width: 600, height: 600, channels: 3, background: bg } }).composite([{ input: piece, gravity: "center" }]).webp({ quality: 80 }).toFile(file);
  }
  console.log(file);
}
