"use client";
import { createContext, useContext } from "react";

export type PublicSettings = {
  announcement: string; announcementLink: string;
  freeShipAbove: number; shippingFee: number; codEnabled: boolean; codFee: number; giftWrapFee: number; returnDays: number;
  phone: string; whatsapp: string; email: string; address: string; supportHours: string;
  instagram: string; facebook: string; youtube: string; referralEnabled: boolean;
};

const Ctx = createContext<PublicSettings | null>(null);
export default function SettingsProvider({ value, children }: { value: PublicSettings; children: React.ReactNode }) {
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export function useSettings() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useSettings outside SettingsProvider");
  return v;
}
