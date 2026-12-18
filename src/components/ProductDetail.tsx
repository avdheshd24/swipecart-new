"use client";
import { useSettings } from "./SettingsProvider";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ShoppingBag, Zap, Truck, Loader2, Upload, X, Sparkles, ShieldCheck, RotateCcw, Minus, Plus, Ruler, MessageSquare, Gift, Check } from "lucide-react";
import { useStore } from "@/lib/store";
import type { AddOnPick, CustomizationConfig, CustomizationValue, ProductCard } from "@/lib/types";
import { PRINT_AREA, mockupURL, isLight, type MockupType } from "@/lib/mockup";
import { cn, inr, pct } from "@/lib/utils";
import Stars from "./Stars";
import WishlistButton from "./WishlistButton";
import CompareButton from "./CompareButton";
import { toast } from "./Toast";
import Img from "./Img";
import EnquiryModal from "./EnquiryModal";
import "./custom-fonts";

type Variant = { id: string; sku: string; color: string | null; colorHex: string | null; image?: string | null; size: string | null; stock: number; priceDelta: number };
export type PD = {
  id: string; slug: string; name: string; brand: string | null; price: number; mrp: number;
  rating: number; reviewCount: number; mockup: string | null; images: string[];
  customizable: boolean; customization: CustomizationConfig; variants: Variant[]; card: ProductCard; soldCount: number;
  addOns: (AddOnPick & { description: string | null; image: string | null })[]; isNew: boolean;
};

export default function ProductDetail({ p: initial }: { p: PD }) {
  const settings = useSettings();
  const [p, setP] = useState(initial);
  // Page HTML is cached, so refresh live stock on load.
  useEffect(() => {
    fetch(`/api/stock/${initial.id}`).then((r) => r.json()).then((d) => d.variants && setP((x) => ({ ...x, variants: x.variants.map((v) => ({ ...v, stock: d.variants[v.id] ?? v.stock })) }))).catch(() => {});
  }, [initial.id]);
  const router = useRouter();
  const { addToCart, addRecent, pincode, setPincode, setCartOpen } = useStore();

  const colors = useMemo(() => {
    const m = new Map<string, string>();
    p.variants.forEach((v) => v.color && !m.has(v.color) && m.set(v.color, v.colorHex ?? "#ccc"));
    return [...m].map(([name, hex]) => ({ name, hex }));
  }, [p.variants]);
  const sizes = useMemo(() => [...new Set(p.variants.map((v) => v.size).filter(Boolean))] as string[], [p.variants]);

  const firstInStock = p.variants.find((v) => v.stock > 0) ?? p.variants[0];
  const [color, setColor] = useState<string | null>(firstInStock?.color ?? null);
  const [size, setSize] = useState<string | null>(sizes.length ? null : firstInStock?.size ?? null);
  const [qty, setQty] = useState(1);
  const [imgIdx, setImgIdx] = useState(0);
  const [sizeErr, setSizeErr] = useState(false);
  // Colour picked on a listing card arrives as ?color=… — open the page on that colour.
  useEffect(() => {
    const want = new URLSearchParams(window.location.search).get("color");
    if (want && colors.some((c) => c.name === want)) { setColor(want); setImgIdx(0); }
  }, [colors]);
  const [showChart, setShowChart] = useState(false);

  // customization
  const cfg = p.customization;
  const [custOn, setCustOn] = useState(p.customizable);
  const [text, setText] = useState("");
  const [font, setFont] = useState(cfg.text?.fonts?.[0] ?? "Poppins");
  // The font-picker buttons show each font only once the page has loaded, so those font files
  // never compete with the product photo while the page opens.
  const [fontsReady, setFontsReady] = useState(false);
  useEffect(() => {
    const on = () => setTimeout(() => setFontsReady(true), 300);
    if (document.readyState === "complete") on(); else window.addEventListener("load", on, { once: true });
    return () => window.removeEventListener("load", on);
  }, []);
  const [textColor, setTextColor] = useState(cfg.text?.colors?.[0] ?? "#18181b");
  const [photo, setPhoto] = useState<string | null>(null);
  const [charm, setCharm] = useState<number | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const [picked, setPicked] = useState<string[]>([]);
  const [enquire, setEnquire] = useState(false);
  const chosenAddOns = p.addOns.filter((a) => picked.includes(a.id));
  const addOnTotal = chosenAddOns.reduce((x, a) => x + a.price, 0);

  useEffect(() => { addRecent(p.card); }, [p.card, addRecent]);

  const variant = p.variants.find((v) => (v.color ?? null) === color && (v.size ?? null) === (sizes.length ? size : v.size ?? null)) ?? null;
  const colorHex = colors.find((c) => c.name === color)?.hex ?? "#ffffff";
  const isCustom = p.customizable && custOn && (!!text.trim() || !!photo || !!charm);
  const unit = p.price + (variant?.priceDelta ?? 0) + (isCustom ? cfg.extraPrice ?? 0 : 0) + addOnTotal;
  const mrp = p.mrp + (variant?.priceDelta ?? 0) + addOnTotal;
  const stock = variant?.stock ?? 0;
  const sizeStock = (s: string) => p.variants.find((v) => v.color === color && v.size === s)?.stock ?? 0;
  const colorStock = (c: string) => p.variants.filter((v) => v.color === c).reduce((a, b) => a + b.stock, 0);

  // A colour can have its own photo: show it first when that colour is selected.
  const colorImage = p.variants.find((v) => v.color === color && v.image)?.image ?? null;
  const baseImages = colorImage ? [colorImage, ...p.images.filter((i) => i !== colorImage)] : p.images;
  const gallery = p.mockup ? [mockupURL(p.mockup, colorHex), ...p.images] : baseImages.length ? baseImages : ["/placeholder.svg"];
  const plate = !p.mockup && cfg.nameplate && custOn && imgIdx === 0 && (!!text.trim() || !!charm);
  const showPreview = p.mockup && imgIdx === 0;
  const area = p.mockup ? PRINT_AREA[p.mockup as MockupType] : null;

  // pincode check
  const [pin, setPin] = useState("");
  const [deliv, setDeliv] = useState<{ serviceable: boolean; message: string; cod: boolean; city?: string } | null>(null);
  const checkPin = async (code: string) => {
    if (code.length !== 6) return;
    const d = await fetch(`/api/pincode/${code}`).then((r) => r.json());
    setDeliv(d);
    if (d.serviceable) setPincode(code);
  };
  useEffect(() => { if (pincode) { setPin(pincode); checkPin(pincode); } }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function upload(f: File) {
    setUploading(true);
    const fd = new FormData(); fd.append("file", f);
    const r = await fetch("/api/upload", { method: "POST", body: fd }).then((x) => x.json());
    setUploading(false);
    if (r.error) toast(r.error, "err"); else setPhoto(r.url);
  }

  function buildItem() {
    if (sizes.length && !size) { setSizeErr(true); toast("Please select a size", "err"); return null; }
    if (!variant || stock < 1) { toast("This option is out of stock", "err"); return null; }
    const customization: CustomizationValue | null = isCustom ? { text: text.trim() || undefined, font, textColor, photo: photo ?? undefined, charm: charm ?? undefined } : null;
    const addOns = chosenAddOns.map(({ id, name, price }) => ({ id, name, price }));
    const key = [p.id, variant.id, customization ? JSON.stringify(customization) : "", addOns.map((a) => a.id).sort().join(",")].join("|");
    return {
      key, productId: p.id, variantId: variant.id, slug: p.slug, name: p.name,
      image: p.mockup ? mockupURL(p.mockup, colorHex) : colorImage ?? gallery[0],
      color: variant.color, size: variant.size, unitPrice: unit, mrp, quantity: qty, maxStock: stock, customization, addOns,
    };
  }

  // text size in container-width units: shrink as the text gets longer
  const fontCqw = Math.max(8, Math.min(30, 170 / Math.max(4, text.length))) * (photo ? 0.7 : 1);

  // Phones: the bottom "Add to cart / Buy now" bar replaces the tab bar on this screen.
  useEffect(() => {
    const el = document.documentElement;
    el.dataset.bottombar = "buy";
    return () => { if (el.dataset.bottombar === "buy") delete el.dataset.bottombar; };
  }, []);
  const swipeX = useRef<number | null>(null);
  const addNow = () => { const i = buildItem(); if (i) { addToCart(i); toast("Added to cart"); try { navigator.vibrate?.(12); } catch {} } };
  const buyNow = () => { const i = buildItem(); if (i) { addToCart(i); setCartOpen(false); router.push("/checkout"); } };

  return (
    <div className="grid gap-5 lg:grid-cols-2 lg:gap-8">
      {/* Gallery + live preview */}
      <div className="lg:sticky lg:top-36 lg:self-start">
        <div className="relative -mx-4 aspect-square overflow-hidden bg-white sm:mx-0 sm:rounded-2xl sm:border lg:bg-zinc-100"
          onTouchStart={(e) => (swipeX.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (swipeX.current == null || gallery.length < 2) return;
            const dx = e.changedTouches[0].clientX - swipeX.current; swipeX.current = null;
            if (Math.abs(dx) > 40) setImgIdx((i) => (i + (dx < 0 ? 1 : -1) + gallery.length) % gallery.length);
          }}>
          <Img src={gallery[imgIdx] ?? gallery[0]} alt={`${p.name}${color ? ` — ${color}` : ""}`} fit="contain" priority sizes="(min-width:1024px) 600px, 100vw" />
          {p.isNew && <span className="absolute left-3 top-3 rounded bg-emerald-700 px-2 py-0.5 text-xs font-bold uppercase text-white">New</span>}
          {plate && (
            <div className="absolute inset-x-0 bottom-4 flex flex-col items-center gap-1 px-4">
              <span className="rounded-full bg-black/70 px-3 py-0.5 text-[11px] font-medium text-white">Your personalisation preview</span>
              <div className="flex max-w-full items-center gap-2 rounded-md border border-amber-700/40 bg-gradient-to-b from-[#f6dd8c] via-[#d4a43a] to-[#b07d1c] px-4 py-2 shadow-lg">
                {charm && <span className="grid size-7 shrink-0 place-items-center rounded-full bg-amber-900/80 text-[11px] font-bold text-amber-100" title="Charm number">#{charm}</span>}
                {text.trim() && <span style={{ fontFamily: `'${font}'` }} className="truncate text-xl font-semibold text-amber-950 drop-shadow-[0_1px_0_rgba(255,255,255,.4)]">{text}</span>}
              </div>
            </div>
          )}
          {showPreview && area && custOn && (text || photo) && (
            <div
              className={cn("absolute flex flex-col items-center justify-center gap-1 overflow-hidden [container-type:size]", area.round && "rounded-full")}
              style={{ left: `${area.x / 4}%`, top: `${area.y / 4}%`, width: `${area.w / 4}%`, height: `${area.h / 4}%` }}
            >
              {photo && (
                <span className={cn("relative block w-full overflow-hidden", text ? "h-3/4" : "h-full", area.round && "rounded-full")}>
                  <Img src={photo} alt="Your uploaded photo" sizes="300px" />
                </span>
              )}
              {text && (
                <span style={{ fontFamily: `'${font}'`, color: textColor, fontSize: `${fontCqw}cqw` }} className="w-full break-words px-1 text-center leading-tight">
                  {text}
                </span>
              )}
            </div>
          )}
          {showPreview && p.customizable && custOn && (text || photo) && (
            <span className="absolute bottom-3 left-3 rounded-full bg-black/70 px-3 py-1 text-xs text-white">Live preview</span>
          )}
          <div className="absolute right-3 top-3 flex flex-col gap-2">
            <WishlistButton productId={p.id} />
            <CompareButton product={p.card} />
          </div>
        </div>
        {gallery.length > 1 && (
          <div className="mt-2 flex justify-center gap-1.5 lg:hidden" aria-hidden>
            {gallery.map((g, i) => <span key={g + i} className={cn("h-1.5 rounded-full transition-all", i === imgIdx ? "w-5 bg-brand-600" : "w-1.5 bg-zinc-300")} />)}
          </div>
        )}
        {gallery.length > 1 && (
          <div className="mt-3 hidden gap-2 overflow-x-auto lg:flex">
            {gallery.map((g, i) => (
              <button key={g + i} aria-label={`Show image ${i + 1}`} onClick={() => setImgIdx(i)} className={cn("relative size-16 overflow-hidden rounded-lg border-2 bg-zinc-100", i === imgIdx ? "border-brand-600" : "border-transparent")}>
                <Img src={g} alt="" sizes="128px" quality={70} />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Info */}
      <div>
        {p.brand && <p className="text-sm font-semibold uppercase tracking-wide text-zinc-500">{p.brand}</p>}
        <h1 className="mt-1 text-2xl font-bold leading-tight md:text-3xl">{p.name}</h1>
        <div className="mt-2 flex items-center gap-3">
          <Stars rating={p.rating} count={p.reviewCount} size="md" />
          <span className="text-xs text-zinc-500">{p.soldCount}+ sold</span>
        </div>

        <div className="mt-4 flex flex-wrap items-baseline gap-3">
          <span className="text-3xl font-bold">{inr(unit)}</span>
          {mrp > unit && <><span className="text-lg text-zinc-500 line-through">{inr(mrp)}</span><span className="text-lg font-semibold text-emerald-700">{pct(unit, mrp)}% off</span></>}
        </div>
        <p className="text-xs text-zinc-500">Inclusive of all taxes{isCustom && cfg.extraPrice ? ` · includes ₹${cfg.extraPrice} personalisation` : ""}</p>

        {/* Colour */}
        {colors.length > 0 && (
          <div className="mt-6">
            <p className="mb-2 text-sm font-semibold">Colour: <span className="font-normal text-zinc-600">{color}</span></p>
            <div className="flex flex-wrap gap-2">
              {colors.map((c) => {
                const out = colorStock(c.name) === 0;
                return (
                  <button key={c.name} title={c.name + (out ? " (out of stock)" : "")} onClick={() => { setColor(c.name); setImgIdx(0); }}
                    className={cn("relative size-10 rounded-full border-2 ring-offset-2 transition", color === c.name ? "ring-2 ring-brand-600" : "", isLight(c.hex) ? "border-zinc-300" : "border-transparent", out && "opacity-40")}
                    style={{ background: c.hex }}>
                    {out && <span className="absolute inset-0 m-auto h-0.5 w-full rotate-45 bg-zinc-500" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Size */}
        {sizes.length > 0 && (
          <div className="mt-5">
            <div className="mb-2 flex items-center justify-between">
              <p className={cn("text-sm font-semibold", sizeErr && "text-rose-600")}>{sizeErr ? "Please select a size" : <>Size{size && <span className="font-normal text-zinc-600">: {size}</span>}</>}</p>
              {sizes.includes("M") && <button onClick={() => setShowChart((s) => !s)} className="flex items-center gap-1 text-xs font-semibold text-brand-600"><Ruler className="size-3.5" />Size chart</button>}
            </div>
            <div className="flex flex-wrap gap-2">
              {sizes.map((s) => {
                const st = sizeStock(s);
                return (
                  <button key={s} disabled={st === 0} onClick={() => { setSize(s); setSizeErr(false); setQty(1); }}
                    className={cn("relative min-w-12 rounded-lg border px-3 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:text-zinc-300 disabled:line-through",
                      size === s ? "border-zinc-900 bg-zinc-900 text-white" : "border-zinc-300 bg-white hover:border-zinc-900")}>
                    {s}
                    {st > 0 && st <= 5 && <span className="absolute -bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap text-[9px] font-semibold text-orange-600">{st} left</span>}
                  </button>
                );
              })}
            </div>
            {showChart && (
              <table className="mt-6 w-full text-center text-xs">
                <thead className="bg-zinc-100"><tr>{["Size", "Chest (in)", "Length (in)", "Shoulder (in)"].map((h) => <th key={h} className="p-2">{h}</th>)}</tr></thead>
                <tbody>{[["S", 38, 27, 17], ["M", 40, 28, 18], ["L", 42, 29, 19], ["XL", 44, 30, 20], ["XXL", 46, 31, 21]].map((r) => <tr key={r[0]} className="border-b">{r.map((c, i) => <td key={i} className="p-2">{c}</td>)}</tr>)}</tbody>
              </table>
            )}
          </div>
        )}

        {/* Customization */}
        {p.customizable && (
          <div className="mt-8 rounded-2xl border-2 border-violet-200 bg-violet-50/50 p-4">
            <label className="flex items-center justify-between">
              <span className="flex items-center gap-2 font-semibold text-violet-900"><Sparkles className="size-5" />Personalise this product {cfg.extraPrice ? <span className="text-xs font-normal">(+₹{cfg.extraPrice})</span> : <span className="text-xs font-normal text-emerald-700">(free)</span>}</span>
              <input type="checkbox" checked={custOn} onChange={(e) => setCustOn(e.target.checked)} className="size-5 accent-violet-600" />
            </label>
            {custOn && (
              <div className="mt-4 space-y-4">
                {cfg.text?.enabled && (
                  <div>
                    <label className="label">{cfg.text.label ?? "Your text"} <span className="float-right">{text.length}/{cfg.text.maxLength ?? 30}</span></label>
                    <input aria-label={cfg.text.label ?? "Your text"} value={text} maxLength={cfg.text.maxLength ?? 30} onChange={(e) => setText(e.target.value)} placeholder="e.g. Priya ❤ Rahul" className="input" />
                    {cfg.text.fonts && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {cfg.text.fonts.map((f) => (
                          <button key={f} type="button" onClick={() => setFont(f)} style={fontsReady || text ? { fontFamily: `'${f}'` } : undefined} className={cn("rounded-lg border bg-white px-3 py-1.5 text-sm", font === f ? "border-violet-600 ring-2 ring-violet-200" : "border-zinc-200")}>{text.slice(0, 10) || "Aa Bb"}</button>
                        ))}
                      </div>
                    )}
                    {cfg.text.colors && (
                      <div className="mt-2 flex items-center gap-2">
                        <span className="text-xs text-zinc-500">Text colour</span>
                        {cfg.text.colors.map((c) => (
                          <button key={c} type="button" aria-label={`Text colour ${c}`} aria-pressed={textColor === c} onClick={() => setTextColor(c)} className={cn("size-6 rounded-full border ring-offset-1", textColor === c && "ring-2 ring-violet-600")} style={{ background: c }} />
                        ))}
                      </div>
                    )}
                  </div>
                )}
                {cfg.charm?.enabled && (
                  <div>
                    <label htmlFor="charm" className="label">{cfg.charm.label ?? "Choose a charm"} <span className="font-normal text-zinc-500">(optional)</span></label>
                    <div className="flex items-start gap-3">
                      {cfg.charm.image && (
                        <a href={cfg.charm.image} target="_blank" rel="noopener" className="relative block aspect-square w-28 shrink-0 overflow-hidden rounded-lg border bg-white" title="Open the full charm chart">
                          <Img src={cfg.charm.image} alt="Charm chart with numbered charms" sizes="224px" fit="contain" />
                        </a>
                      )}
                      <div className="flex-1">
                        <select id="charm" value={charm ?? ""} onChange={(e) => setCharm(e.target.value ? Number(e.target.value) : null)} className="input">
                          <option value="">No charm</option>
                          {Array.from({ length: cfg.charm.count }, (_, i) => <option key={i + 1} value={i + 1}>Charm #{i + 1}</option>)}
                        </select>
                        <p className="mt-1 text-xs text-zinc-500">Tap the chart to see all charms, then pick its number.</p>
                      </div>
                    </div>
                  </div>
                )}
                {cfg.photo?.enabled && (
                  <div>
                    <label className="label">{cfg.photo.label ?? "Upload photo"}</label>
                    {photo ? (
                      <div className="flex items-center gap-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={photo} alt="" className="size-16 rounded-lg object-cover" />
                        <button onClick={() => setPhoto(null)} className="btn-ghost text-rose-600"><X className="size-4" />Remove</button>
                      </div>
                    ) : (
                      <button onClick={() => fileRef.current?.click()} disabled={uploading} className="flex w-full flex-col items-center gap-1 rounded-xl border-2 border-dashed border-violet-300 bg-white p-5 text-sm text-violet-700 hover:bg-violet-50">
                        {uploading ? <Loader2 className="size-6 animate-spin" /> : <Upload className="size-6" />}
                        {uploading ? "Uploading…" : "Click to upload (JPG/PNG/WEBP, max 10 MB)"}
                      </button>
                    )}
                    <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
                  </div>
                )}
                <p className="text-xs text-zinc-500">Personalised items are made to order and ship in 1–2 extra days. They can&apos;t be returned unless damaged.</p>
              </div>
            )}
          </div>
        )}

        {/* Add-ons */}
        {p.addOns.length > 0 && (
          <fieldset className="mt-6">
            <legend className="mb-2 flex items-center gap-2 text-sm font-semibold"><Gift className="size-4 text-brand-600" />Make it extra special <span className="font-normal text-zinc-500">(optional add-ons)</span></legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {p.addOns.map((a) => {
                const on = picked.includes(a.id);
                return (
                  <label key={a.id} className={cn("flex cursor-pointer items-center gap-3 rounded-xl border-2 bg-white p-2.5 transition", on ? "border-brand-600 bg-brand-50/40" : "border-zinc-200 hover:border-zinc-300")}>
                    <input type="checkbox" className="sr-only" checked={on} onChange={() => setPicked((x) => (on ? x.filter((i) => i !== a.id) : [...x, a.id]))} />
                    <span className="relative grid size-11 shrink-0 place-items-center overflow-hidden rounded-lg bg-brand-50 text-brand-600">
                      {a.image ? <Img src={a.image} alt="" sizes="88px" /> : <Gift className="size-5" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium leading-tight">{a.name}</span>
                      {a.description && <span className="line-clamp-1 block text-xs text-zinc-500">{a.description}</span>}
                    </span>
                    <span className="text-sm font-semibold">+{inr(a.price)}</span>
                    <span className={cn("grid size-5 place-items-center rounded border", on ? "border-brand-600 bg-brand-600 text-white" : "border-zinc-300")}>{on && <Check className="size-3.5" />}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        )}

        {/* Qty + stock */}
        <div className="mt-6 flex items-center gap-4">
          <div className="flex items-center rounded-lg border bg-white">
            <button aria-label="Decrease quantity" className="p-2.5" onClick={() => setQty((q) => Math.max(1, q - 1))}><Minus className="size-4" /></button>
            <span className="w-8 text-center font-semibold" aria-live="polite">{qty}</span>
            <button aria-label="Increase quantity" className="p-2.5" onClick={() => setQty((q) => Math.min(Math.min(10, stock || 10), q + 1))}><Plus className="size-4" /></button>
          </div>
          {variant && (stock === 0 ? <span className="text-sm font-semibold text-rose-600">Out of stock</span>
            : stock <= 5 ? <span className="text-sm font-semibold text-orange-600">Hurry, only {stock} left!</span>
            : <span className="text-sm text-emerald-700">In stock</span>)}
        </div>

        <div className="mt-4 hidden grid-cols-2 gap-3 lg:grid">
          <button className="btn-dark py-3.5" onClick={addNow}><ShoppingBag className="size-4" />Add to cart</button>
          <button className="btn-primary py-3.5" onClick={buyNow}><Zap className="size-4" />Buy now</button>
        </div>
        {/* Phone action bar */}
        <div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 gap-2 border-t bg-white px-3 pt-2.5 pb-[calc(env(safe-area-inset-bottom)+10px)] shadow-[0_-4px_16px_rgba(0,0,0,.08)] lg:hidden">
          <button className="app-press btn h-12 border-2 border-brand-600 bg-white text-brand-700" onClick={addNow}><ShoppingBag className="size-4" />Add to cart</button>
          <button className="app-press btn h-12 bg-accent-500 text-zinc-900" onClick={buyNow}><Zap className="size-4" />Buy now · {inr(unit * qty)}</button>
        </div>
        <div className="mt-3 flex gap-3">
          <WishlistButton productId={p.id} withLabel className="flex-1" />
          <CompareButton product={p.card} withLabel className="flex-1" />
        </div>
        <button onClick={() => setEnquire(true)} className="btn-ghost mt-2 w-full border border-dashed border-zinc-300 text-zinc-700">
          <MessageSquare className="size-4 shrink-0" /><span>Bulk order or a question? <span className="whitespace-nowrap text-brand-700">Enquire now</span></span>
        </button>
        {enquire && (
          <EnquiryModal onClose={() => setEnquire(false)} product={{ id: p.id, name: p.name }}
            details={[color && `Colour: ${color}`, size && `Size: ${size}`, text && `Text: "${text}" (${font})`, photo && "Photo uploaded", chosenAddOns.length > 0 && `Add-ons: ${chosenAddOns.map((a) => a.name).join(", ")}`].filter(Boolean).join(" · ")} />
        )}

        {/* Delivery */}
        <div className="mt-6 rounded-xl border bg-white p-4">
          <p className="mb-2 flex items-center gap-2 text-sm font-semibold"><Truck className="size-4" />Check delivery</p>
          <form onSubmit={(e) => { e.preventDefault(); checkPin(pin); }} className="flex gap-2">
            <input aria-label="Delivery pincode" value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="Enter pincode" inputMode="numeric" className="input" />
            <button className="btn-outline" disabled={pin.length !== 6}>Check</button>
          </form>
          {deliv && (
            <div className={cn("mt-2 text-sm", deliv.serviceable ? "text-emerald-700" : "text-rose-600")}>
              {deliv.message}{deliv.city ? ` · ${deliv.city}` : ""}{p.customizable && isCustom && deliv.serviceable ? " (+1–2 days for personalisation)" : ""}
              {deliv.serviceable && <p className="text-xs text-zinc-500">{deliv.cod ? "Cash on Delivery available" : "Prepaid only for this pincode"}</p>}
            </div>
          )}
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs text-zinc-600">
          <div className="rounded-lg bg-white p-3"><ShieldCheck className="mx-auto mb-1 size-5" />Secure payments</div>
          <div className="rounded-lg bg-white p-3"><RotateCcw className="mx-auto mb-1 size-5" />{settings.returnDays}-day returns*</div>
          <div className="rounded-lg bg-white p-3"><Truck className="mx-auto mb-1 size-5" />Free ship ₹{settings.freeShipAbove}+</div>
        </div>
      </div>
    </div>
  );
}
