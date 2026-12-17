import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

/** Live stock per variant (product pages are cached; this keeps counts fresh). */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const vs = await db.variant.findMany({ where: { productId: id }, select: { id: true, stock: true } });
  return NextResponse.json({ variants: Object.fromEntries(vs.map((v) => [v.id, v.stock])) }, { headers: { "Cache-Control": "no-store" } });
}
