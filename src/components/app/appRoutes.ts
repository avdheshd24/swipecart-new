/** Which screens behave like "tabs" in the mobile app shell, and which get a back-button header. */
export const TAB_ROOTS = ["/", "/categories", "/account", "/cart"];

/** Screens that hide the bottom tab bar (they have their own bottom action bar or are a focused flow). */
export const hidesTabBar = (path: string) =>
  path.startsWith("/product/") || path === "/checkout" || path.startsWith("/order/") || path === "/search" || path.startsWith("/account/orders/");

export const isTabRoot = (path: string) => TAB_ROOTS.includes(path);

const TITLES: [RegExp, string][] = [
  [/^\/cart$/, "My cart"], [/^\/checkout$/, "Checkout"], [/^\/wishlist$/, "Wishlist"], [/^\/compare$/, "Compare"],
  [/^\/track/, "Track order"], [/^\/enquiry/, "Enquiry"], [/^\/login/, "Login"], [/^\/register/, "Create account"],
  [/^\/account\/orders\/[^/]+/, "Order details"], [/^\/account\/orders$/, "My orders"], [/^\/account\/addresses/, "Saved addresses"],
  [/^\/account\/referral/, "Refer & earn"], [/^\/account\/enquiries/, "My enquiries"], [/^\/account\/profile/, "Profile & security"],
  [/^\/shop$/, "All products"], [/^\/order\//, "Order placed"],
];
export const knownTitle = (path: string) => TITLES.find(([r]) => r.test(path))?.[1];
