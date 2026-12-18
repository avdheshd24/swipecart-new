"use client";
import Link from "next/link";
import { useTransition } from "react";
import { Eye, EyeOff, Pencil, Trash2, ExternalLink } from "lucide-react";
import { toggleProduct, deleteProduct } from "@/app/actions/admin";

export default function ProductRowActions({ id, active, slug }: { id: string; active: boolean; slug: string }) {
  const [p, start] = useTransition();
  return (
    <div className="flex max-w-[76px] flex-wrap justify-end gap-1 text-zinc-500 md:max-w-none md:flex-nowrap">
      <Link href={`/product/${slug}`} target="_blank" className="rounded p-1.5 hover:bg-zinc-100" title="View"><ExternalLink className="size-4" /></Link>
      <Link href={`/admin/products/${id}`} className="rounded p-1.5 hover:bg-zinc-100" title="Edit"><Pencil className="size-4" /></Link>
      <button disabled={p} onClick={() => start(() => toggleProduct(id))} className="rounded p-1.5 hover:bg-zinc-100" title={active ? "Hide" : "Show"}>{active ? <EyeOff className="size-4" /> : <Eye className="size-4" />}</button>
      <button disabled={p} onClick={() => confirm("Delete this product? (Products with orders are hidden instead)") && start(() => deleteProduct(id))} className="rounded p-1.5 text-rose-600 hover:bg-rose-50" title="Delete"><Trash2 className="size-4" /></button>
    </div>
  );
}
