// Delivery estimate from Indian pincode zones. The warehouse zone is configurable;
// swap estimateDelivery() for a courier API (Shiprocket / Delhivery) in production.
const WAREHOUSE_ZONE = 1; // first digit of warehouse pincode (1 = Delhi/NCR)
const NON_SERVICEABLE_PREFIXES = ["7440", "7441"]; // e.g. remote islands

export type DeliveryInfo = {
  serviceable: boolean; pincode: string; days: number; cod: boolean;
  date: string; message: string;
};

export function estimateDelivery(pincode: string): DeliveryInfo {
  const pin = pincode.trim();
  if (!/^[1-9][0-9]{5}$/.test(pin)) {
    return { serviceable: false, pincode: pin, days: 0, cod: false, date: "", message: "Enter a valid 6-digit pincode" };
  }
  if (NON_SERVICEABLE_PREFIXES.some((p) => pin.startsWith(p))) {
    return { serviceable: false, pincode: pin, days: 0, cod: false, date: "", message: "Sorry, we don't deliver to this pincode yet" };
  }
  const zone = Number(pin[0]);
  const dist = Math.abs(zone - WAREHOUSE_ZONE);
  const days = zone === WAREHOUSE_ZONE ? 2 : dist <= 2 ? 4 : zone >= 7 ? 7 : 5;
  const d = new Date();
  d.setDate(d.getDate() + days);
  const date = d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
  return { serviceable: true, pincode: pin, days, cod: zone !== 9, date, message: `Delivery by ${date}` };
}
