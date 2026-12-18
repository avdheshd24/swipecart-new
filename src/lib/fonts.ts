import localFont from "next/font/local";

// Self-hosted Montserrat (Swipecart's brand font): one variable file for all weights,
// preloaded, no third-party font request, zero layout shift.
export const brandFont = localFont({
  src: [{ path: "../../node_modules/@fontsource-variable/montserrat/files/montserrat-latin-wght-normal.woff2", weight: "300 800", style: "normal" }],
  display: "swap",
  variable: "--font-brand",
  fallback: ["system-ui", "Segoe UI", "Roboto", "Arial", "sans-serif"],
  adjustFontFallback: "Arial",
});
