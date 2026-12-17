"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartItem, ProductCard } from "./types";

type AppliedCoupon = { code: string; discount: number; freeShipping: boolean; message: string } | null;

export type Me = { name: string; role: string; walletBalance: number } | null;

type State = {
  me: Me;
  meLoaded: boolean;
  setMe: (m: Me) => void;
  cart: CartItem[];
  compare: ProductCard[];
  recent: ProductCard[];
  wishlist: string[];
  coupon: AppliedCoupon;
  pincode: string;
  cartOpen: boolean;
  addToCart: (i: CartItem) => void;
  setQty: (key: string, q: number) => void;
  remove: (key: string) => void;
  clearCart: () => void;
  toggleCompare: (p: ProductCard) => { added: boolean; full?: boolean };
  removeCompare: (id: string) => void;
  clearCompare: () => void;
  addRecent: (p: ProductCard) => void;
  setWishlist: (ids: string[]) => void;
  setCoupon: (c: AppliedCoupon) => void;
  setPincode: (p: string) => void;
  setCartOpen: (o: boolean) => void;
};

export const useStore = create<State>()(
  persist(
    (set, get) => ({
      me: null, meLoaded: false, setMe: (me) => set({ me, meLoaded: true }),
      cart: [], compare: [], recent: [], wishlist: [], coupon: null, pincode: "", cartOpen: false,
      addToCart: (i) => set((s) => {
        const ex = s.cart.find((c) => c.key === i.key);
        if (ex) return { cart: s.cart.map((c) => c.key === i.key ? { ...c, quantity: Math.min(c.maxStock, 10, c.quantity + i.quantity) } : c), cartOpen: true };
        return { cart: [...s.cart, i], cartOpen: true };
      }),
      setQty: (key, q) => set((s) => ({ cart: s.cart.map((c) => c.key === key ? { ...c, quantity: Math.max(1, Math.min(c.maxStock, 10, q)) } : c) })),
      remove: (key) => set((s) => ({ cart: s.cart.filter((c) => c.key !== key) })),
      clearCart: () => set({ cart: [], coupon: null }),
      toggleCompare: (p) => {
        const s = get();
        if (s.compare.some((c) => c.id === p.id)) { set({ compare: s.compare.filter((c) => c.id !== p.id) }); return { added: false }; }
        if (s.compare.length >= 4) return { added: false, full: true };
        set({ compare: [...s.compare, p] }); return { added: true };
      },
      removeCompare: (id) => set((s) => ({ compare: s.compare.filter((c) => c.id !== id) })),
      clearCompare: () => set({ compare: [] }),
      addRecent: (p) => set((s) => ({ recent: [p, ...s.recent.filter((r) => r.id !== p.id)].slice(0, 12) })),
      setWishlist: (ids) => set({ wishlist: ids }),
      setCoupon: (coupon) => set({ coupon }),
      setPincode: (pincode) => set({ pincode }),
      setCartOpen: (cartOpen) => set({ cartOpen }),
    }),
    { name: "swipecart", partialize: (s) => ({ cart: s.cart, compare: s.compare, recent: s.recent, coupon: s.coupon, pincode: s.pincode }) },
  ),
);

export const cartCount = (c: CartItem[]) => c.reduce((a, b) => a + b.quantity, 0);
export const cartSubtotal = (c: CartItem[]) => c.reduce((a, b) => a + b.unitPrice * b.quantity, 0);
