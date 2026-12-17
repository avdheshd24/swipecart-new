import { MOCKUPS, mockupSVG, type MockupType } from "@/lib/mockup";

export async function GET(req: Request, { params }: { params: Promise<{ type: string }> }) {
  const { type } = await params;
  const t = (MOCKUPS as readonly string[]).includes(type) ? (type as MockupType) : "tshirt";
  const c = new URL(req.url).searchParams.get("c") || "ffffff";
  const color = /^[0-9a-fA-F]{3,6}$/.test(c) ? `#${c}` : "#ffffff";
  return new Response(mockupSVG(t, color), {
    headers: { "Content-Type": "image/svg+xml", "Cache-Control": "public, max-age=31536000, immutable" },
  });
}
