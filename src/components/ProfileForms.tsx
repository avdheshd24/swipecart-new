"use client";
import { useActionState } from "react";
import { updateProfile, changePassword } from "@/app/actions/account";

export default function ProfileForms({ user }: { user: { name: string; email: string; phone: string } }) {
  const [p, pAct, pPend] = useActionState(updateProfile, null);
  const [w, wAct, wPend] = useActionState(changePassword, null);
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <form action={pAct} className="card space-y-3 p-6">
        <h2 className="font-semibold">Personal information</h2>
        <label className="block"><span className="label">Full name</span><input name="name" defaultValue={user.name} className="input" /></label>
        <label className="block"><span className="label">Email (cannot be changed)</span><input value={user.email} disabled className="input bg-zinc-100" /></label>
        <label className="block"><span className="label">Mobile</span><input name="phone" defaultValue={user.phone} maxLength={10} className="input" /></label>
        {p && <p className={`text-sm ${p.ok ? "text-emerald-700" : "text-rose-600"}`}>{p.message}</p>}
        <button className="btn-dark" disabled={pPend}>Save changes</button>
      </form>
      <form action={wAct} className="card space-y-3 p-6">
        <h2 className="font-semibold">Change password</h2>
        <label className="block"><span className="label">Current password</span><input name="current" type="password" required className="input" /></label>
        <label className="block"><span className="label">New password</span><input name="next" type="password" required minLength={6} className="input" /></label>
        {w && <p className={`text-sm ${w.ok ? "text-emerald-700" : "text-rose-600"}`}>{w.message}</p>}
        <button className="btn-dark" disabled={wPend}>Update password</button>
      </form>
    </div>
  );
}
