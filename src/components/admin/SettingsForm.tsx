"use client";
import { useActionState } from "react";
import { Loader2, Save } from "lucide-react";
import { saveSettings } from "@/app/actions/admin-store";
import FormStatus from "./FormStatus";
import type { Settings } from "@/lib/settings";

type F = { key: keyof Settings; label: string; help?: string; type?: "text" | "number" | "bool" | "textarea"; prefix?: string; suffix?: string };
const GROUPS: { title: string; desc: string; fields: F[] }[] = [
  { title: "Announcement bar", desc: "The strip at the very top of every store page.", fields: [
    { key: "announcement", label: "Text" }, { key: "announcementLink", label: "Link", help: "e.g. /shop or /category/gifts" },
  ] },
  { title: "Shipping", desc: "Delivery charges added at checkout.", fields: [
    { key: "freeShipAbove", label: "Free shipping above", type: "number", prefix: "₹" },
    { key: "shippingFee", label: "Shipping fee below that", type: "number", prefix: "₹" },
    { key: "giftWrapFee", label: "Gift wrap fee", type: "number", prefix: "₹" },
    { key: "returnDays", label: "Return window", type: "number", suffix: "days" },
  ] },
  { title: "Payments", desc: "Turn payment methods on/off. Online payments also need Razorpay keys in .env.", fields: [
    { key: "onlinePaymentEnabled", label: "Online payments (Razorpay)", type: "bool" },
    { key: "codEnabled", label: "Cash on Delivery", type: "bool" },
    { key: "codFee", label: "COD handling fee", type: "number", prefix: "₹" },
    { key: "codMaxOrder", label: "Max order value for COD", type: "number", prefix: "₹", help: "0 = no limit" },
    { key: "codBlockedPincodes", label: "COD blocked pincodes", type: "textarea", help: "Comma separated. A prefix blocks a whole area, e.g. 79 blocks all 79xxxx pincodes." },
  ] },
  { title: "Referral & wallet", desc: "Refer & earn programme.", fields: [
    { key: "referralEnabled", label: "Referral programme active", type: "bool" },
    { key: "refereeBonus", label: "New user's signup bonus", type: "number", prefix: "₹" },
    { key: "referrerBonus", label: "Referrer's reward (on friend's first delivered order)", type: "number", prefix: "₹" },
    { key: "maxWalletPercent", label: "Max order % payable by wallet", type: "number", suffix: "%" },
  ] },
  { title: "Contact & social", desc: "Shown in the footer, contact page, enquiry forms and Google structured data.", fields: [
    { key: "phone", label: "Support phone" }, { key: "whatsapp", label: "WhatsApp number", help: "Digits with country code, e.g. 919876543210" },
    { key: "email", label: "Support email" }, { key: "supportHours", label: "Support hours" },
    { key: "address", label: "Business address", type: "textarea" },
    { key: "instagram", label: "Instagram URL" }, { key: "facebook", label: "Facebook URL" }, { key: "youtube", label: "YouTube URL" },
  ] },
  { title: "Invoice", desc: "Printed on customer invoices.", fields: [
    { key: "businessName", label: "Registered business name" }, { key: "gstin", label: "GSTIN" },
  ] },
];

export default function SettingsForm({ settings }: { settings: Settings }) {
  const [state, action, pending] = useActionState(saveSettings, null);
  return (
    <form action={action} className="space-y-6">
      {GROUPS.map((g) => (
        <section key={g.title} className="grid gap-4 rounded-2xl border bg-white p-6 lg:grid-cols-[260px_1fr]">
          <div><h2 className="font-semibold">{g.title}</h2><p className="mt-1 text-sm text-zinc-600">{g.desc}</p></div>
          <div className="grid gap-4 sm:grid-cols-2">
            {g.fields.map((f) => {
              const v = settings[f.key];
              if (f.type === "bool") return (
                <label key={f.key} className="flex items-center justify-between gap-3 rounded-xl border p-3 sm:col-span-2">
                  <span className="text-sm font-medium">{f.label}</span>
                  <input type="hidden" name={`__present_${f.key}`} value="1" />
                  <input type="checkbox" name={f.key} defaultChecked={v as boolean} className="peer sr-only" />
                  <span className="relative h-6 w-11 rounded-full bg-zinc-300 transition after:absolute after:left-0.5 after:top-0.5 after:size-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:bg-emerald-600 peer-checked:after:translate-x-5 peer-focus-visible:ring-2 peer-focus-visible:ring-brand-500" aria-hidden />
                </label>
              );
              return (
                <label key={f.key} className={f.type === "textarea" ? "block sm:col-span-2" : "block"}>
                  <span className="label">{f.label}</span>
                  {f.type === "textarea" ? <textarea name={f.key} defaultValue={String(v)} rows={2} className="input" /> : (
                    <span className="flex items-center rounded-lg border border-zinc-300 bg-white focus-within:border-brand-500">
                      {f.prefix && <span className="pl-3 text-sm text-zinc-500">{f.prefix}</span>}
                      <input name={f.key} type={f.type === "number" ? "number" : "text"} min={0} defaultValue={String(v)} className="w-full rounded-lg bg-transparent px-3 py-2 text-sm outline-none" />
                      {f.suffix && <span className="pr-3 text-sm text-zinc-500">{f.suffix}</span>}
                    </span>
                  )}
                  {f.help && <span className="mt-1 block text-xs text-zinc-500">{f.help}</span>}
                </label>
              );
            })}
          </div>
        </section>
      ))}
      <div className="sticky bottom-4 flex items-center gap-3 rounded-2xl border bg-white/95 p-4 shadow-lg backdrop-blur">
        <button className="btn-primary" disabled={pending}>{pending ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}Save settings</button>
        <FormStatus state={state} />
      </div>
    </form>
  );
}
