export type CustomizationConfig = {
  text?: { enabled: boolean; label?: string; maxLength?: number; fonts?: string[]; colors?: string[] };
  photo?: { enabled: boolean; label?: string };
  charm?: { enabled: boolean; label?: string; image?: string; count: number }; // numbered charm chart
  nameplate?: boolean;       // preview the text on a metal name plate (wallets, bags…)
  extraPrice?: number;       // charged once per unit when the buyer customizes
  giftWrap?: boolean;        // allow gift wrapping
  giftMessage?: boolean;     // allow gift note
};

export type CustomizationValue = {
  text?: string;
  font?: string;
  textColor?: string;
  photo?: string;            // uploaded file URL
  charm?: number;            // chosen charm number from the chart
  placement?: "front" | "back";
};

export type CartItem = {
  key: string;
  productId: string;
  variantId: string | null;
  slug: string;
  name: string;
  image: string;
  color?: string | null;
  size?: string | null;
  unitPrice: number;
  mrp: number;
  quantity: number;
  maxStock: number;
  customization?: CustomizationValue | null;
  addOns?: AddOnPick[];
};

export type ProductCard = {
  id: string; slug: string; name: string; price: number; mrp: number;
  image: string; rating: number; reviewCount: number; brand?: string | null;
  customizable: boolean; category?: string;
  /** image: photo of that colour (null → the product's main photo) */
  colors: { name: string; hex: string; image?: string | null }[];
  /** Colour shown first on the card (its photo is `image`) */
  defaultColor?: string | null;
  isNew?: boolean; inStock?: boolean; bestseller?: boolean;
};

export type AddOnPick = { id: string; name: string; price: number };

export const ORDER_STATUSES = [
  "PLACED", "CONFIRMED", "PACKED", "SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED",
] as const;
export const ALL_STATUSES = [...ORDER_STATUSES, "CANCELLED", "RETURN_REQUESTED", "RETURNED"] as const;

export const STATUS_LABEL: Record<string, string> = {
  PLACED: "Order placed", CONFIRMED: "Confirmed", PACKED: "Packed", SHIPPED: "Shipped",
  OUT_FOR_DELIVERY: "Out for delivery", DELIVERED: "Delivered", CANCELLED: "Cancelled",
  RETURN_REQUESTED: "Return requested", RETURNED: "Returned",
};
