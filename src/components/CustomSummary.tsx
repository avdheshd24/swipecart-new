import type { AddOnPick, CustomizationValue } from "@/lib/types";
import Img from "@/components/Img";
import "./custom-fonts";

export default function CustomSummary({ c, addOns }: { c?: CustomizationValue | null; addOns?: AddOnPick[] | null }) {
  return (
    <>
      {c && (c.text || c.photo) && (
        <div className="mt-1 flex items-center gap-2 rounded-md bg-violet-50 px-2 py-1 text-[11px] text-violet-800">
          <span className="font-semibold">✨ Custom:</span>
          {c.text && <span className="truncate">“<span style={{ fontFamily: c.font ? `'${c.font}'` : undefined }}>{c.text}</span>”{c.font ? ` · ${c.font}` : ""}</span>}
          {c.charm && <span className="rounded bg-amber-100 px-1.5 text-amber-900">Charm #{c.charm}</span>}
          {c.photo && <span className="relative block size-6 shrink-0 overflow-hidden rounded"><Img src={c.photo} alt="Your photo" sizes="48px" /></span>}
        </div>
      )}
      {addOns && addOns.length > 0 && (
        <p className="mt-1 text-[11px] text-zinc-600">🎁 Add-ons: {addOns.map((a) => `${a.name} (+₹${a.price})`).join(", ")}</p>
      )}
    </>
  );
}
