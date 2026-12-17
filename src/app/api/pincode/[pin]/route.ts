import { NextResponse } from "next/server";
import { estimateDelivery } from "@/lib/delivery";

// Serviceability + city/state autofill (India Post open API, best effort).
export async function GET(_: Request, { params }: { params: Promise<{ pin: string }> }) {
  const { pin } = await params;
  const info = estimateDelivery(pin);
  let city = "", state = "";
  if (info.serviceable) {
    try {
      const r = await fetch(`https://api.postalpincode.in/pincode/${pin}`, { signal: AbortSignal.timeout(3000), next: { revalidate: 86400 } });
      const d = await r.json();
      const po = d?.[0]?.PostOffice?.[0];
      if (po) { city = po.District; state = po.State; }
    } catch { /* lookup is optional */ }
  }
  return NextResponse.json({ ...info, city, state });
}
