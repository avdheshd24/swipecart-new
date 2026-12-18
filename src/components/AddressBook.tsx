"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus, Pencil, Trash2, Star } from "lucide-react";
import type { Address } from "@prisma/client";
import AddressForm from "./AddressForm";
import { deleteAddress, setDefaultAddress } from "@/app/actions/account";

export default function AddressBook({ list, defaults }: { list: Address[]; defaults: { fullName: string; phone: string } }) {
  const router = useRouter();
  const [editing, setEditing] = useState<Address | "new" | null>(null);
  const [, start] = useTransition();
  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h1 className="text-xl font-bold">Saved addresses</h1>
        {!editing && <button onClick={() => setEditing("new")} className="btn-primary shrink-0 whitespace-nowrap px-4"><Plus className="size-4" />Add<span className="hidden sm:inline"> address</span></button>}
      </div>
      {editing && (
        <div className="card mb-6 p-5">
          <AddressForm initial={editing === "new" ? defaults : { ...editing }} onCancel={() => setEditing(null)} onSaved={() => { setEditing(null); router.refresh(); }} />
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        {list.map((a) => (
          <div key={a.id} className="card p-4 text-sm">
            <div className="mb-1 flex items-center gap-2"><b>{a.fullName}</b><span className="chip py-0 text-[10px]">{a.label}</span>{a.isDefault && <span className="chip border-emerald-300 bg-emerald-50 py-0 text-[10px] text-emerald-700">Default</span>}</div>
            <p className="text-zinc-600">{[a.line1, a.line2, a.landmark, `${a.city}, ${a.state} – ${a.pincode}`].filter(Boolean).join(", ")}</p>
            <p className="mt-1 text-zinc-600">📞 {a.phone}</p>
            <div className="mt-3 flex gap-3 text-xs font-semibold">
              <button onClick={() => setEditing(a)} className="flex items-center gap-1 text-zinc-700"><Pencil className="size-3.5" />Edit</button>
              {!a.isDefault && <button onClick={() => start(async () => { await setDefaultAddress(a.id); router.refresh(); })} className="flex items-center gap-1 text-zinc-700"><Star className="size-3.5" />Set default</button>}
              <button onClick={() => confirm("Delete this address?") && start(async () => { await deleteAddress(a.id); router.refresh(); })} className="flex items-center gap-1 text-rose-600"><Trash2 className="size-3.5" />Delete</button>
            </div>
          </div>
        ))}
        {list.length === 0 && !editing && <p className="text-sm text-zinc-500">No saved addresses yet.</p>}
      </div>
    </div>
  );
}
