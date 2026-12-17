import "server-only";
import { unstable_cache } from "next/cache";
import { db } from "./db";

const n = (v: string | undefined, d: number) => (v != null && v !== "" && !isNaN(Number(v)) ? Number(v) : d);

/** Defaults come from .env; anything saved in Admin → Settings overrides them. */
export const DEFAULT_SETTINGS = {
  // Announcement bar
  announcement: "Free shipping above ₹499 · Use WELCOME10 for 10% off your first order",
  announcementLink: "/shop",
  // Shipping & payments
  freeShipAbove: n(process.env.FREE_SHIPPING_ABOVE, 499),
  shippingFee: n(process.env.SHIPPING_FEE, 49),
  codEnabled: true,
  codFee: n(process.env.COD_FEE, 29),
  codMaxOrder: 10000,
  codBlockedPincodes: "",
  giftWrapFee: 49,
  onlinePaymentEnabled: true,
  returnDays: 7,
  // Referral & wallet
  refereeBonus: n(process.env.REFEREE_BONUS, 100),
  referrerBonus: n(process.env.REFERRER_BONUS, 150),
  maxWalletPercent: n(process.env.MAX_WALLET_PERCENT, 20),
  referralEnabled: true,
  // Contact & social
  phone: process.env.NEXT_PUBLIC_SUPPORT_PHONE || "",
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP || "",
  email: process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "support@swipecart.in",
  address: "",
  supportHours: "Mon–Sat, 10am–7pm",
  instagram: "",
  facebook: "",
  youtube: "",
  // Invoice
  businessName: "Swipecart",
  gstin: "",
};
export type Settings = typeof DEFAULT_SETTINGS;
export type SettingKey = keyof Settings;

export const getSettings = unstable_cache(
  async (): Promise<Settings> => {
    const rows = await db.setting.findMany();
    const out: Record<string, unknown> = { ...DEFAULT_SETTINGS };
    for (const r of rows) {
      if (!(r.key in DEFAULT_SETTINGS)) continue;
      const d = DEFAULT_SETTINGS[r.key as SettingKey];
      out[r.key] = typeof d === "number" ? n(r.value, d) : typeof d === "boolean" ? r.value === "true" : r.value;
    }
    return out as Settings;
  },
  ["store-settings"],
  { tags: ["settings"], revalidate: 3600 },
);

export const isCodBlocked = (s: Settings, pincode?: string | null) =>
  !!pincode && s.codBlockedPincodes.split(/[\s,]+/).filter(Boolean).some((p) => pincode.startsWith(p));

/** The subset that is safe to send to the browser. */
export async function getPublicSettings() {
  const s = await getSettings();
  const { announcement, announcementLink, freeShipAbove, shippingFee, codEnabled, codFee, giftWrapFee, returnDays, phone, whatsapp, email, address, supportHours, instagram, facebook, youtube, referralEnabled } = s;
  return { announcement, announcementLink, freeShipAbove, shippingFee, codEnabled, codFee, giftWrapFee, returnDays, phone, whatsapp, email, address, supportHours, instagram, facebook, youtube, referralEnabled };
}
