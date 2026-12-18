/**
 * Generates PWA icons, favicon, Open Graph image and sample home banners.
 * Run: npm run assets   (outputs are committed, so you only need this after changing the design)
 */
import sharp from "sharp";
import { mkdir } from "node:fs/promises";
import { readFileSync } from "node:fs";
import { mockupSVG, type MockupType } from "../src/lib/mockup";

const BRAND = "#2255ee";
const out = (p: string) => `public/${p}`;

// App icon = the Swipecart "S + bag" mark on white (maskable variant keeps a safe-zone margin).
const ICON_SVG = readFileSync("public/icon-logo.svg");
const logo = async (size: number, pad = 0) => {
  const inner = Math.round((size - pad * 2) * 0.8);
  const mark = await sharp(ICON_SVG).resize(inner, inner, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
  return sharp({ create: { width: size, height: size, channels: 4, background: "#ffffff" } }).composite([{ input: mark, gravity: "center" }]).png().toBuffer();
};

const svgImg = (type: MockupType, color: string, size: number) =>
  sharp(Buffer.from(mockupSVG(type, color, "rgba(0,0,0,0)"))).resize(size, size).png().toBuffer();

async function banner(file: string, title: string, sub: string, from: string, to: string, items: [MockupType, string][]) {
  const W = 1920, H = 720;
  const bg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs>
    <rect width="${W}" height="${H}" fill="url(#g)"/>
    <circle cx="1500" cy="360" r="330" fill="#ffffff" opacity=".16"/></svg>`);
  const imgs = await Promise.all(items.map(([t, c]) => svgImg(t, c, 360)));
  await sharp(bg).composite(imgs.map((input, i) => ({ input, left: 1230 + i * 260, top: 160 + (i % 2) * 80 }))).webp({ quality: 82 }).toFile(out(file));
}

async function main() {
  await mkdir(out("icons"), { recursive: true });
  await mkdir(out("images/banners"), { recursive: true });
  for (const s of [192, 512]) await sharp(await logo(s)).toFile(out(`icons/icon-${s}.png`));
  await sharp(await logo(512, 70)).toFile(out("icons/maskable-512.png"));
  await sharp(await logo(180, 10)).toFile(out("icons/apple-touch-icon.png"));
  await sharp(await logo(48)).toFile(out("icons/favicon-48.png"));
  // Open Graph / social share image 1200x630: logo, tagline and real product photos
  const og = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eef3ff"/><stop offset="1" stop-color="#fff9e6"/></linearGradient></defs>
    <rect width="1200" height="630" fill="url(#g)"/>
    <text x="70" y="330" font-family="DejaVu Sans" font-weight="700" font-size="54" fill="#0f172a">Personalised gifts</text>
    <text x="70" y="398" font-family="DejaVu Sans" font-weight="700" font-size="54" fill="#2255ee">with your name</text>
    <text x="70" y="460" font-family="DejaVu Sans" font-size="26" fill="#475569">Wallets · Bags · Bottles · Combos</text></svg>`);
  const ogLogo = await sharp("public/logo.svg").resize(460).png().toBuffer();
  const tile = (f: string) => sharp(f).resize(260, 260, { fit: "cover" }).png().toBuffer();
  const photos = await Promise.all(["wallet-classic-tan", "sling-envelope-pink", "tumbler-890-black", "wallet-croco-black"].map((n) => tile(`public/images/demo/products/${n}.webp`)));
  await sharp(og).composite([{ input: ogLogo, left: 64, top: 90 }, ...photos.map((input, i) => ({ input, left: 640 + (i % 2) * 275, top: 45 + Math.floor(i / 2) * 275 }))]).jpeg({ quality: 82, mozjpeg: true }).toFile(out("og-image.jpg"));

  console.log("✔ assets generated");
}
main();
