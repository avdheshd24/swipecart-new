"use client";
import { useEffect, useState } from "react";
import { Download, X } from "lucide-react";

type BIP = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

/** Registers the service worker and shows an "Install app" banner when the browser allows it. */
export default function PwaRegister() {
  const [evt, setEvt] = useState<BIP | null>(null);
  useEffect(() => {
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      window.addEventListener("load", () => navigator.serviceWorker.register("/sw.js").catch(() => {}));
    }
    const h = (e: Event) => { e.preventDefault(); if (!localStorage.getItem("sc_install_dismissed")) setEvt(e as BIP); };
    window.addEventListener("beforeinstallprompt", h);
    return () => window.removeEventListener("beforeinstallprompt", h);
  }, []);
  if (!evt) return null;
  return (
    <div className="fixed inset-x-3 bottom-[calc(var(--bottom-offset)+12px)] z-40 mx-auto flex max-w-md items-center gap-3 rounded-2xl bg-zinc-900 p-3 text-white shadow-2xl">
      {/* eslint-disable-next-line @next/next/no-img-element */}<img src="/icons/icon-192.png" alt="" width={40} height={40} className="size-10 shrink-0 rounded-xl" />
      <p className="flex-1 text-sm"><b>Install Swipecart</b><br /><span className="text-xs text-zinc-300">Faster shopping, works offline</span></p>
      <button className="btn-primary px-3 py-2" onClick={async () => { await evt.prompt(); setEvt(null); }}><Download className="size-4" />Install</button>
      <button aria-label="Dismiss" onClick={() => { localStorage.setItem("sc_install_dismissed", "1"); setEvt(null); }}><X className="size-4" /></button>
    </div>
  );
}
