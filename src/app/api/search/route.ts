import { NextResponse } from "next/server";
import { searchProducts } from "@/lib/catalog";

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get("q")?.slice(0, 60) ?? "";
  if (q.trim().length < 2) return NextResponse.json({ items: [] });
  const r = await searchProducts({ q });
  return NextResponse.json({ items: r.items.slice(0, 6).map((p) => ({ name: p.name, slug: p.slug, image: p.image, price: p.price })) });
}
