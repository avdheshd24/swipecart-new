import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Toaster } from "@/components/Toast";
import { brandFont } from "@/lib/fonts";
import { SITE } from "@/lib/config";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name} — Personalised Gifts & Custom Printed Apparel`, template: `%s | ${SITE.name}` },
  description: SITE.description,
  applicationName: SITE.name,
  keywords: ["personalised gifts", "custom t-shirt printing", "photo mug", "customised gifts online India", "name printed t-shirt", "photo frame gift", "corporate gifts", "birthday gifts", "anniversary gifts"],
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: SITE.name, locale: "en_IN", url: "/", title: `${SITE.name} — Personalised Gifts & Custom Apparel`, description: SITE.description, images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: SITE.name }] },
  twitter: { card: "summary_large_image", title: `${SITE.name} — Personalised Gifts & Custom Apparel`, description: SITE.description, images: ["/og-image.jpg"] },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
  icons: { icon: [{ url: "/icons/favicon-48.png", sizes: "48x48", type: "image/png" }, { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }], apple: "/icons/apple-touch-icon.png" },
  appleWebApp: { capable: true, title: SITE.name, statusBarStyle: "black-translucent" },
  formatDetection: { telephone: false },
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION || undefined },
};

export const viewport: Viewport = {
  themeColor: "#2255ee",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover", // draw under the notch / status bar like a native app (safe-area insets are padded)
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={brandFont.variable}>
      <body className="min-h-screen font-sans">
        {children}
        <Toaster />
      </body>
    </html>
  );
}
