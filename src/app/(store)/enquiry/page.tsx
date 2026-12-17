import type { Metadata } from "next";
import { Building2, Gift, MessageSquare } from "lucide-react";
import { db } from "@/lib/db";
import EnquiryForm from "@/components/EnquiryForm";

export const metadata: Metadata = {
  title: "Enquiry & Bulk Orders",
  description: "Ask us anything or request a quote for bulk / corporate personalised gifts and custom t-shirts. We reply within 24 hours.",
  alternates: { canonical: "/enquiry" },
};

export default async function EnquiryPage({ searchParams }: { searchParams: Promise<{ type?: string; product?: string }> }) {
  const sp = await searchParams;
  const product = sp.product ? await db.product.findUnique({ where: { slug: sp.product }, select: { id: true, name: true } }) : null;
  const type = sp.type === "BULK" ? "BULK" : product ? "PRODUCT" : "GENERAL";
  return (
    <div className="container-x grid gap-8 py-10 lg:grid-cols-[1fr_420px]">
      <div>
        <h1 className="text-3xl font-bold">{type === "BULK" ? "Bulk & corporate orders" : "Send us an enquiry"}</h1>
        <p className="mt-2 max-w-xl text-zinc-600">Not ready to buy yet? Tell us what you need — custom sizes, bulk quantities, logo printing, delivery dates — and our team will get back to you within 24 hours.</p>
        <ul className="mt-8 space-y-5">
          {[[Building2, "Corporate & team orders", "Logo t-shirts, welcome kits, Diwali hampers. Volume discounts from 25 units."],
            [Gift, "Custom gift requests", "Need a size, material or design we don't list? Just ask."],
            [MessageSquare, "Quick replies", "We respond by phone, WhatsApp or email — whichever you prefer."]].map(([I, t, d]) => {
            const Icon = I as typeof Gift;
            return <li key={t as string} className="flex gap-4"><span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700"><Icon className="size-5" /></span><div><p className="font-semibold">{t as string}</p><p className="text-sm text-zinc-600">{d as string}</p></div></li>;
          })}
        </ul>
      </div>
      <div className="card p-6"><EnquiryForm type={type} product={product} /></div>
    </div>
  );
}
