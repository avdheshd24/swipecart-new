"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** First-party traffic analytics: records page views + a heartbeat for the "live visitors" counter. */
export default function Analytics() {
  const path = usePathname();
  useEffect(() => {
    if (path.startsWith("/admin")) return;
    const body = JSON.stringify({ path, referrer: document.referrer || null });
    if (!navigator.sendBeacon?.("/api/track", new Blob([body], { type: "application/json" })))
      fetch("/api/track", { method: "POST", body, keepalive: true, headers: { "Content-Type": "application/json" } }).catch(() => {});
  }, [path]);
  useEffect(() => {
    const ping = () => { if (document.visibilityState === "visible") fetch("/api/track?ping=1", { method: "POST", keepalive: true }).catch(() => {}); };
    const t = setInterval(ping, 60_000);
    return () => clearInterval(t);
  }, []);
  return null;
}
