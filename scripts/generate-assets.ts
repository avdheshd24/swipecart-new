/**
 * Generates PWA icons, favicon, Open Graph image and sample home banners.
 * Run: npm run assets   (outputs are committed, so you only need this after changing the design)
 */
import sharp from "sharp";
import { mkdir } from "node:fs/promises";
import { mockupSVG, type MockupType } from "../src/lib/mockup";

const BRAND = "#e11d48";
const out = (p: string) => `public/${p}`;

const logo = (size: number, pad = 0) => {
  const r = size * 0.22, inner = size - pad * 2;
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">
    <rect width="${size}" height="${size}" rx="${pad ? 0 : r}" fill="${BRAND}"/>
    <text x="50%" y="54%" text-anchor="middle" dominant-baseline="middle" font-family="DejaVu Sans, Arial, sans-serif" font-weight="700"
      font-size="${inner * 0.62}" fill="#fff">S</text></svg>`);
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
  for (const s of [192, 512]) await sharp(logo(s)).png().toFile(out(`icons/icon-${s}.png`));
  await sharp(logo(512, 80)).png().toFile(out("icons/maskable-512.png"));
  await sharp(logo(180)).png().toFile(out("icons/apple-touch-icon.png"));
  await sharp(logo(48)).png().toFile(out("icons/favicon-48.png"));
  // Open Graph / social share image 1200x630
  const og = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1f2"/><stop offset="1" stop-color="#ede9fe"/></linearGradient></defs>
    <rect width="1200" height="630" fill="url(#g)"/>
    <rect x="80" y="90" width="90" height="90" rx="20" fill="${BRAND}"/><text x="125" y="150" text-anchor="middle" font-family="DejaVu Sans" font-weight="700" font-size="58" fill="#fff">S</text>
    <text x="190" y="155" font-family="DejaVu Sans" font-weight="700" font-size="64" fill="#18181b">swipe<tspan fill="${BRAND}">cart</tspan></text>
    <text x="80" y="300" font-family="DejaVu Sans" font-weight="700" font-size="60" fill="#18181b">Personalised gifts &amp;</text>
    <text x="80" y="375" font-family="DejaVu Sans" font-weight="700" font-size="60" fill="#18181b">custom apparel</text>
    <text x="80" y="450" font-family="DejaVu Sans" font-size="30" fill="#52525b">Add a name or photo · Live preview · Delivered across India</text></svg>`);
  const tee = await svgImg("tshirt", BRAND, 380);
  await sharp(og).composite([{ input: tee, left: 780, top: 180 }]).png().toFile(out("og-image.png"));

  await banner("images/banners/custom-tees.webp", "Your name. Your tee.", "Custom printed t-shirts &amp; hoodies from ₹449", "#e11d48", "#7c3aed", [["tshirt", "#ffffff"], ["hoodie", "#18181b"]]);
  await banner("images/banners/photo-gifts.webp", "Gifts that say it all", "Photo mugs, cushions &amp; frames — made with love", "#0f766e", "#1e3a8a", [["mug", "#ffffff"], ["cushion", "#f9a8d4"]]);
  await banner("images/banners/corporate.webp", "Corporate gifting", "Bulk orders with your logo — get a quote today", "#18181b", "#52525b", [["bottle", "#1e3a8a"], ["tote", "#e7d7b8"]]);
  console.log("✔ assets generated");
}
main();
