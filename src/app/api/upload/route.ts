import { NextResponse } from "next/server";
import { saveImage } from "@/lib/upload";

// Customer photos for personalised products (kept at print resolution).
export async function POST(req: Request) {
  const file = (await req.formData()).get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "No file" }, { status: 400 });
  try {
    return NextResponse.json(await saveImage(file, { optimize: false, maxMB: 10 }));
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}
