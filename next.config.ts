import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  compress: true,
  experimental: {
    serverActions: { bodySizeLimit: "10mb" },
    optimizePackageImports: ["lucide-react"],
  },
  images: {
    // Any uploaded/linked image is resized on the fly to fit the slot it is shown in.
    formats: ["image/avif", "image/webp"],
    // local images (incl. generated mockups such as /api/mockup/tshirt?c=ffffff) may carry a query string
    localPatterns: [{ pathname: "/**" }],
    qualities: [60, 70, 75],
    remotePatterns: [{ protocol: "https", hostname: "**" }],
    minimumCacheTTL: 60 * 60 * 24 * 30,
    deviceSizes: [360, 480, 640, 750, 828, 1080, 1280, 1600, 1920],
    imageSizes: [48, 64, 96, 128, 200, 256, 320],
  },
  async redirects() {
    return [
      { source: "/new", destination: "/shop?new=1", permanent: false },
      { source: "/customize", destination: "/shop?custom=1", permanent: false },
      { source: "/customise", destination: "/shop?custom=1", permanent: false },
      { source: "/account/wishlist", destination: "/wishlist", permanent: false },
    ];
  },
  async headers() {
    return [
      { source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache, no-store, must-revalidate" }, { key: "Service-Worker-Allowed", value: "/" }] },
      { source: "/(icons|images)/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
      { source: "/:path*", headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "X-Frame-Options", value: "SAMEORIGIN" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(self)" },
      ] },
    ];
  },
};

export default nextConfig;
