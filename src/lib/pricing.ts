import "server-only";
import { db } from "./db";
import type { AddOnPick, CustomizationConfig, CustomizationValue } from "./types";
import type { Settings } from "./settings";
import { parseJSON } from "./utils";
import { productImage } from "./mockup";


export type InLine = {
  productId: string; variantId: string | null; quantity: number;
  customization?: CustomizationValue | null;
  addOnIds?: string[];
};

/** Re-prices cart lines from the database. Never trust client prices. */
export async function priceLines(lines: InLine[]) {
  const ids = [...new Set(lines.map((l) => l.productId))];
  const products = await db.product.findMany({ where: { id: { in: ids }, isActive: true }, include: { variants: true, addOns: { where: { isActive: true }, select: { id: true } } } });
  const wantedAddOns = [...new Set(lines.flatMap((l) => l.addOnIds ?? []))];
  const addOns = wantedAddOns.length ? await db.addOn.findMany({ where: { id: { in: wantedAddOns }, isActive: true } }) : [];
  const out = [];
  const errors: string[] = [];
  for (const l of lines) {
    const p = products.find((x) => x.id === l.productId);
    if (!p) { errors.push("A product in your cart is no longer available"); continue; }
    const v = l.variantId ? p.variants.find((x) => x.id === l.variantId) : null;
    if (l.variantId && !v) { errors.push(`${p.name}: selected option is unavailable`); continue; }
    const stock = v ? v.stock : p.variants.reduce((a, b) => a + b.stock, 0);
    const qty = Math.max(1, Math.min(10, Math.floor(l.quantity)));
    if (stock < qty) { errors.push(`${p.name}${v?.size ? ` (${v.size})` : ""}: only ${stock} left`); continue; }
    const cfg = parseJSON<CustomizationConfig>(p.customization, {});
    const c = p.customizable ? l.customization : null;
    const isCustom = !!(c && (c.text || c.photo || c.charm));
    if (c?.text && cfg.text?.maxLength && c.text.length > cfg.text.maxLength) {
      errors.push(`${p.name}: text too long`); continue;
    }
    if (c?.charm != null && (!cfg.charm?.enabled || !Number.isInteger(c.charm) || c.charm < 1 || c.charm > cfg.charm.count)) {
      errors.push(`${p.name}: please choose a valid charm`); continue;
    }
    // Add-ons must be active and either global or linked to this product.
    const picked: AddOnPick[] = [];
    for (const id of l.addOnIds ?? []) {
      const a = addOns.find((x) => x.id === id);
      if (!a || !(a.applyToAll || p.addOns.some((pa) => pa.id === id))) { errors.push(`${p.name}: an add-on is no longer available`); continue; }
      picked.push({ id: a.id, name: a.name, price: a.price });
    }
    const unit = p.price + (v?.priceDelta ?? 0) + (isCustom ? cfg.extraPrice ?? 0 : 0) + picked.reduce((x, a) => x + a.price, 0);
    out.push({
      product: p, variant: v, quantity: qty, unitPrice: unit, addOns: picked,
      customization: isCustom ? c : null,
      image: v?.image || productImage(p, v?.colorHex),
    });
  }
  const subtotal = out.reduce((a, l) => a + l.unitPrice * l.quantity, 0);
  return { lines: out, subtotal, errors };
}

export type CouponResult =
  | { ok: true; code: string; discount: number; freeShipping: boolean; message: string }
  | { ok: false; message: string };

export async function evaluateCoupon(codeIn: string, subtotal: number, userId?: string | null): Promise<CouponResult> {
  const code = codeIn.trim().toUpperCase();
  if (!code) return { ok: false, message: "Enter a coupon code" };
  const c = await db.coupon.findUnique({ where: { code } });
  const now = new Date();
  if (!c || !c.isActive) return { ok: false, message: "Invalid coupon code" };
  if (c.startsAt && c.startsAt > now) return { ok: false, message: "This coupon is not active yet" };
  if (c.expiresAt && c.expiresAt < now) return { ok: false, message: "This coupon has expired" };
  if (c.usageLimit != null && c.usedCount >= c.usageLimit) return { ok: false, message: "Coupon usage limit reached" };
  if (subtotal < c.minOrder) return { ok: false, message: `Add items worth ₹${c.minOrder - subtotal} more to use ${code}` };
  if (userId) {
    const used = await db.order.count({ where: { userId, couponCode: code, status: { not: "CANCELLED" } } });
    if (used >= c.perUser) return { ok: false, message: "You have already used this coupon" };
    if (c.firstOrder) {
      const any = await db.order.count({ where: { userId, status: { not: "CANCELLED" } } });
      if (any > 0) return { ok: false, message: "Valid on your first order only" };
    }
  }
  let discount = 0;
  if (c.type === "PERCENT") discount = Math.floor((subtotal * c.value) / 100);
  if (c.type === "FLAT") discount = c.value;
  if (c.maxDiscount != null) discount = Math.min(discount, c.maxDiscount);
  discount = Math.min(discount, subtotal);
  const freeShipping = c.type === "FREESHIP";
  return {
    ok: true, code, discount, freeShipping,
    message: freeShipping ? "Free shipping applied!" : `You saved ₹${discount}!`,
  };
}

export function computeTotals(o: {
  subtotal: number; discount: number; freeShipping: boolean; cod: boolean; giftWrap: boolean;
}, s: Settings) {
  const afterDiscount = o.subtotal - o.discount;
  const shipping = o.freeShipping || afterDiscount >= s.freeShipAbove || o.subtotal === 0 ? 0 : s.shippingFee;
  const codFee = o.cod ? s.codFee : 0;
  const giftWrap = o.giftWrap ? s.giftWrapFee : 0;
  return { shipping, codFee, giftWrap, total: afterDiscount + shipping + codFee + giftWrap };
}

/** How much wallet balance can be applied to an order of this total. */
export function walletUsable(balance: number, total: number, s: Settings) {
  return Math.max(0, Math.min(balance, Math.floor((total * s.maxWalletPercent) / 100)));
}
