import type { CapacitorConfig } from "@capacitor/cli";

// The Android app is a thin native shell around the live website, so every
// change you deploy is instantly in the app — no Play Store update needed.
// Set CAP_SERVER_URL (or NEXT_PUBLIC_SITE_URL) to your production URL before `npx cap sync`.
const url = process.env.CAP_SERVER_URL || process.env.NEXT_PUBLIC_SITE_URL || "https://swipecart.in";

const config: CapacitorConfig = {
  appId: "in.swipecart.app",
  appName: "Swipecart",
  webDir: "mobile/www", // offline fallback page
  server: {
    url,
    cleartext: url.startsWith("http://"),
    errorPath: "index.html",
    allowNavigation: ["swipecart.in", "*.swipecart.in", "*.razorpay.com", "api.razorpay.com", "checkout.razorpay.com"],
  },
  // "SwipecartApp" in the user agent lets the website know it runs inside the app (hides the "Install app" banner).
  appendUserAgent: "SwipecartApp",
  android: { allowMixedContent: false },
  backgroundColor: "#ffffff",
};

export default config;
