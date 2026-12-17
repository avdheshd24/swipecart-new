// Store-wide business settings. Override with environment variables.
const n = (v: string | undefined, d: number) => (v != null && v !== "" && !isNaN(Number(v)) ? Number(v) : d);

export const SITE = {
  name: process.env.NEXT_PUBLIC_SITE_NAME || "Swipecart",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, ""),
  description: "Personalised gifts & custom printed apparel — t-shirts, hoodies, photo mugs, frames, cushions and more. Live preview, fast delivery across India.",
  phone: process.env.NEXT_PUBLIC_SUPPORT_PHONE || "",
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP || "",
  email: process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "support@swipecart.in",
};

export const REFERRAL = {
  /** Wallet credit the new customer gets on signing up with a referral code */
  refereeBonus: n(process.env.REFEREE_BONUS, 100),
  /** Wallet credit the referrer gets when their friend's first order is delivered */
  referrerBonus: n(process.env.REFERRER_BONUS, 150),
  /** Max % of an order that can be paid from the wallet */
  maxWalletPercent: n(process.env.MAX_WALLET_PERCENT, 20),
};

/** Products are badged "New" for this many days after being added */
export const NEW_PRODUCT_DAYS = n(process.env.NEW_PRODUCT_DAYS, 30);

export const COURIERS: Record<string, string> = {
  Delhivery: "https://www.delhivery.com/track-v2/package/{awb}",
  "Blue Dart": "https://www.bluedart.com/web/guest/trackdartresultthirdparty?trackFor=0&trackNo={awb}",
  DTDC: "https://www.dtdc.in/trace.asp?strCnno={awb}",
  "Ecom Express": "https://ecomexpress.in/tracking/?awb_field={awb}",
  Xpressbees: "https://www.xpressbees.com/shipment/tracking?awbNo={awb}",
  Shiprocket: "https://shiprocket.co/tracking/{awb}",
  "India Post": "https://www.indiapost.gov.in/_layouts/15/dop.portal.tracking/trackconsignment.aspx",
  Ekart: "https://ekartlogistics.com/shipmenttrack/{awb}",
};

export function courierTrackingUrl(courier?: string | null, awb?: string | null) {
  if (!courier || !awb) return null;
  const t = COURIERS[courier];
  return t ? t.replace("{awb}", encodeURIComponent(awb)) : null;
}
