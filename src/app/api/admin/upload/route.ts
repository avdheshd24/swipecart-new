import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { saveImage } from "@/lib/upload";

// Catalogue images (products, categories, banners, add-ons) — any size, auto-optimised to WebP.
export async function POST(req: Request) {
  const s = await getSession();
  if (s?.role !== "ADMIN") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const files = (await req.formData()).getAll("file").filter((f): f is File => f instanceof File);
  if (!files.length) return NextResponse.json({ error: "No file" }, { status: 400 });
  try {
    const saved = await Promise.all(files.map((f) => saveImage(f, { optimize: true, maxMB: 25 })));
    return NextResponse.json({ urls: saved.map((x) => x.url) });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}
