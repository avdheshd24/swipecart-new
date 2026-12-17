import "server-only";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import sharp from "sharp";

export const UPLOAD_DIR = process.env.UPLOAD_DIR || path.join(process.cwd(), "uploads");
const OK_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"];

/**
 * Saves an uploaded image. `optimize` re-encodes to WebP (max 2400px, EXIF stripped, auto-rotated)
 * — used for catalogue images. Customer print photos keep full resolution (max 5000px) as high-quality JPEG/PNG.
 */
export async function saveImage(file: File, { optimize, maxMB }: { optimize: boolean; maxMB: number }) {
  if (!OK_TYPES.includes(file.type)) throw new Error("Upload a JPG, PNG, WEBP, AVIF or GIF image");
  if (file.size > maxMB * 1024 * 1024) throw new Error(`Image must be under ${maxMB} MB`);
  const input = Buffer.from(await file.arrayBuffer());
  let img = sharp(input, { failOn: "error" }).rotate();
  const meta = await img.metadata();
  if (!meta.width || !meta.height) throw new Error("That file isn't a valid image");
  let out: Buffer, ext: string;
  if (optimize) {
    out = await img.resize({ width: 2400, height: 2400, fit: "inside", withoutEnlargement: true }).webp({ quality: 85 }).toBuffer();
    ext = "webp";
  } else {
    img = img.resize({ width: 5000, height: 5000, fit: "inside", withoutEnlargement: true });
    const png = meta.format === "png";
    out = png ? await img.png().toBuffer() : await img.jpeg({ quality: 95 }).toBuffer();
    ext = png ? "png" : "jpg";
  }
  const name = `${crypto.randomUUID()}.${ext}`;
  await mkdir(UPLOAD_DIR, { recursive: true });
  await writeFile(path.join(UPLOAD_DIR, name), out);
  const m = await sharp(out).metadata();
  return { url: `/api/uploads/${name}`, width: m.width, height: m.height };
}
