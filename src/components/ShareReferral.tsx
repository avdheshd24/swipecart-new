"use client";
import { useState } from "react";
import { Copy, Check, MessageCircle, Share2 } from "lucide-react";

export default function ShareReferral({ code, link, bonus }: { code: string; link: string; bonus: number }) {
  const [copied, setCopied] = useState<string | null>(null);
  const copy = async (t: string) => { await navigator.clipboard.writeText(t); setCopied(t); setTimeout(() => setCopied(null), 1500); };
  const msg = `Get ₹${bonus} free in your Swipecart wallet for personalised gifts! Sign up with my code ${code}: ${link}`;
  return (
    <div className="mt-5 space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-lg border-2 border-dashed border-white/60 bg-white/10 px-4 py-2 font-mono text-xl font-bold tracking-wider">{code}</span>
        <button onClick={() => copy(code)} className="btn bg-white text-zinc-900 hover:bg-zinc-100">{copied === code ? <Check className="size-4" /> : <Copy className="size-4" />}Copy code</button>
      </div>
      <div className="flex flex-wrap gap-2">
        <a href={`https://wa.me/?text=${encodeURIComponent(msg)}`} target="_blank" rel="noopener" className="btn bg-emerald-500 text-white hover:bg-emerald-600"><MessageCircle className="size-4" />Share on WhatsApp</a>
        <button onClick={() => copy(link)} className="btn bg-white/15 text-white hover:bg-white/25">{copied === link ? <Check className="size-4" /> : <Copy className="size-4" />}Copy link</button>
        <button onClick={() => navigator.share?.({ title: "Swipecart", text: msg, url: link })} className="btn bg-white/15 text-white hover:bg-white/25"><Share2 className="size-4" />More</button>
      </div>
    </div>
  );
}
