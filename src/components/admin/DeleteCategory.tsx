"use client";
import { deleteCategory } from "@/app/actions/admin";
import { toast } from "@/components/Toast";
export default function DeleteCategory({ id }: { id: string }) {
  return <button onClick={async () => { if (!confirm("Delete this category?")) return; const r = await deleteCategory(id); toast(r.message, r.ok ? "ok" : "err"); }} className="font-semibold text-rose-600">Delete</button>;
}
