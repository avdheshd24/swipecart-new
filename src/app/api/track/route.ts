import { NextResponse } from "next/server";
import { cookies, headers } from "next/headers";
import crypto from "node:crypto";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

const BOT = /bot|crawl|spider|slurp|lighthouse|headless|preview|facebookexternalhit|whatsapp|curl|wget|python|axios/i;

function device(ua: string) {
  if (/ipad|tablet|(android(?!.*mobile))/i.test(ua)) return "tablet";
  if (/mobi|iphone|android/i.test(ua)) return "mobile";
  return "desktop";
}
function browser(ua: string) {
  if (/edg\//i.test(ua)) return "Edge";
  if (/opr\/|opera/i.test(ua)) return "Opera";
  if (/samsungbrowser/i.test(ua)) return "Samsung";
  if (/chrome|crios/i.test(ua)) return "Chrome";
  if (/firefox|fxios/i.test(ua)) return "Firefox";
  if (/safari/i.test(ua)) return "Safari";
  return "Other";
}

export async function POST(req: Request) {
  const ua = (await headers()).get("user-agent") ?? "";
  if (!ua || BOT.test(ua)) return new NextResponse(null, { status: 204 });
  const jar = await cookies();
  let vid = jar.get("sc_vid")?.value;
  const fresh = !vid || !/^[0-9a-f-]{36}$/.test(vid);
  if (fresh) vid = crypto.randomUUID();
  const now = new Date();
  const isPing = new URL(req.url).searchParams.has("ping");
  const s = await getSession();

  if (isPing) {
    if (!fresh) await db.visitor.updateMany({ where: { id: vid }, data: { lastSeen: now } });
  } else {
    let body: { path?: string; referrer?: string | null } = {};
    try { body = await req.json(); } catch {}
    const path = String(body.path || "/").slice(0, 200);
    if (path.startsWith("/admin") || path.startsWith("/api")) return new NextResponse(null, { status: 204 });
    let ref = body.referrer ? String(body.referrer).slice(0, 300) : null;
    try { if (ref && new URL(ref).host === new URL(req.url).host) ref = null; } catch { ref = null; }
    await db.visitor.upsert({
      where: { id: vid! },
      create: { id: vid!, device: device(ua), browser: browser(ua), referrer: ref, userId: s?.uid },
      update: { lastSeen: now, ...(s ? { userId: s.uid } : {}) },
    });
    await db.pageView.create({ data: { visitorId: vid!, path, referrer: ref } });
  }
  const res = new NextResponse(null, { status: 204 });
  if (fresh) res.cookies.set("sc_vid", vid!, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 365 });
  return res;
}
