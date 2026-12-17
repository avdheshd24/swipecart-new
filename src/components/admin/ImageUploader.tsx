"use client";
import { useRef, useState } from "react";
import { Upload, X, ChevronLeft, ChevronRight, Loader2, Link2 } from "lucide-react";
import Img from "@/components/Img";
import { toast } from "@/components/Toast";

/** Drag & drop / click upload for catalogue images. Any size; resized automatically for display. */
export default function ImageUploader({ value, onChange, multiple = true, label = "Images" }: {
  value: string[]; onChange: (v: string[]) => void; multiple?: boolean; label?: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(false);
  const [url, setUrl] = useState("");

  async function upload(files: FileList | File[]) {
    const list = [...files].slice(0, multiple ? 12 : 1);
    if (!list.length) return;
    setBusy(true);
    const fd = new FormData();
    list.forEach((f) => fd.append("file", f));
    const r = await fetch("/api/admin/upload", { method: "POST", body: fd }).then((x) => x.json());
    setBusy(false);
    if (r.error) return toast(r.error, "err");
    onChange(multiple ? [...value, ...r.urls] : r.urls.slice(0, 1));
  }
  const move = (i: number, d: number) => { const a = [...value]; const [x] = a.splice(i, 1); a.splice(i + d, 0, x); onChange(a); };

  return (
    <div>
      <span className="label">{label}</span>
      {value.length > 0 && (
        <div className="mb-2 grid grid-cols-3 gap-2 sm:grid-cols-4">
          {value.map((src, i) => (
            <div key={src + i} className="group relative aspect-square overflow-hidden rounded-lg border bg-zinc-100">
              <Img src={src} alt="" sizes="120px" />
              {i === 0 && multiple && <span className="absolute left-1 top-1 rounded bg-zinc-900 px-1.5 text-[10px] text-white">Main</span>}
              <div className="absolute inset-x-0 bottom-0 flex justify-between bg-black/50 p-1 opacity-0 transition group-hover:opacity-100">
                <button type="button" aria-label="Move left" disabled={i === 0} onClick={() => move(i, -1)} className="text-white disabled:opacity-30"><ChevronLeft className="size-4" /></button>
                <button type="button" aria-label="Remove" onClick={() => onChange(value.filter((_, j) => j !== i))} className="text-white"><X className="size-4" /></button>
                <button type="button" aria-label="Move right" disabled={i === value.length - 1} onClick={() => move(i, 1)} className="text-white disabled:opacity-30"><ChevronRight className="size-4" /></button>
              </div>
            </div>
          ))}
        </div>
      )}
      {(multiple || value.length === 0) && (
        <button type="button" onClick={() => input.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
          onDrop={(e) => { e.preventDefault(); setDrag(false); upload(e.dataTransfer.files); }}
          className={`flex w-full flex-col items-center gap-1 rounded-xl border-2 border-dashed p-4 text-xs text-zinc-600 ${drag ? "border-brand-500 bg-brand-50" : "border-zinc-300 bg-zinc-50"}`}>
          {busy ? <Loader2 className="size-5 animate-spin" /> : <Upload className="size-5" />}
          {busy ? "Uploading & optimising…" : "Drop images or click to upload — any size, auto-resized"}
        </button>
      )}
      <input ref={input} type="file" accept="image/*" multiple={multiple} hidden onChange={(e) => e.target.files && upload(e.target.files)} />
      <div className="mt-2 flex gap-1">
        <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="…or paste an image URL" className="input py-1.5 text-xs" />
        <button type="button" onClick={() => { if (url.trim()) { onChange(multiple ? [...value, url.trim()] : [url.trim()]); setUrl(""); } }} className="btn-outline px-2 py-1.5"><Link2 className="size-4" /></button>
      </div>
    </div>
  );
}
