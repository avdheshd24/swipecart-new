// Generates Android launcher icons from public/icons/maskable-512.png
// Run after `npx cap add android`:  npx tsx scripts/android-icons.ts
import sharp from "sharp";
import { existsSync } from "node:fs";

const RES = "android/app/src/main/res";
const SRC = "public/icons/maskable-512.png";
const D = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };

(async () => {
  if (!existsSync(RES)) throw new Error("android/ not found — run `npx cap add android` first");
  for (const [d, s] of Object.entries(D)) {
    const dir = `${RES}/mipmap-${d}`;
    const icon = Math.round(48 * s), fg = Math.round(108 * s);
    await sharp(SRC).resize(icon, icon).png().toFile(`${dir}/ic_launcher.png`);
    const r = icon / 2;
    const mask = Buffer.from(`<svg width="${icon}" height="${icon}"><circle cx="${r}" cy="${r}" r="${r}"/></svg>`);
    await sharp(SRC).resize(icon, icon).composite([{ input: mask, blend: "dest-in" }]).png().toFile(`${dir}/ic_launcher_round.png`);
    // adaptive-icon foreground: logo inside the 72dp safe zone on a 108dp canvas
    const inner = Math.round(fg * 0.75);
    const logo = await sharp(SRC).resize(inner, inner).png().toBuffer();
    await sharp({ create: { width: fg, height: fg, channels: 4, background: { r: 225, g: 29, b: 72, alpha: 1 } } })
      .composite([{ input: logo, gravity: "center" }]).png().toFile(`${dir}/ic_launcher_foreground.png`);
  }
  console.log("Android icons written");
})();

// Splash screens: white background with the app icon centred
(async () => {
  const { readdirSync } = await import("node:fs");
  const { default: s } = await import("sharp");
  for (const d of readdirSync(RES).filter((x) => x.startsWith("drawable"))) {
    const f = `${RES}/${d}/splash.png`;
    if (!existsSync(f)) continue;
    const { width = 480, height = 800 } = await s(f).metadata();
    const size = Math.round(Math.min(width, height) * 0.28);
    const logo = await s("public/icons/icon-512.png").resize(size, size).png().toBuffer();
    const out = await s({ create: { width, height, channels: 4, background: "#ffffff" } }).composite([{ input: logo, gravity: "center" }]).png().toBuffer();
    await s(out).toFile(f);
  }
  console.log("Splash screens written");
})();
