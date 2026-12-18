// Generated product mockups. Every customizable product gets a vector image that
// recolors to the selected variant, plus a "print area" used by the live
// customization preview. Products with real photos (images[]) use those instead.

export const MOCKUPS = [
  "tshirt", "hoodie", "mug", "cushion", "frame", "phonecase", "cap", "bottle", "keychain", "tote",
] as const;
export type MockupType = (typeof MOCKUPS)[number];

/** Print area in the 400×400 viewBox, where custom text/photo is placed. */
export const PRINT_AREA: Record<MockupType, { x: number; y: number; w: number; h: number; round?: boolean }> = {
  tshirt: { x: 150, y: 130, w: 100, h: 120 },
  hoodie: { x: 155, y: 150, w: 90, h: 80 },
  mug: { x: 110, y: 135, w: 140, h: 130 },
  cushion: { x: 120, y: 120, w: 160, h: 160 },
  frame: { x: 105, y: 85, w: 190, h: 230 },
  phonecase: { x: 150, y: 150, w: 100, h: 170 },
  cap: { x: 165, y: 150, w: 70, h: 45 },
  bottle: { x: 160, y: 170, w: 80, h: 140 },
  keychain: { x: 160, y: 185, w: 80, h: 80, round: true },
  tote: { x: 135, y: 175, w: 130, h: 140 },
};

function shade(hex: string, amt: number) {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
  const clamp = (v: number) => Math.max(0, Math.min(255, v));
  const r = clamp((n >> 16) + amt), g = clamp(((n >> 8) & 255) + amt), b = clamp((n & 255) + amt);
  return "#" + ((r << 16) | (g << 8) | b).toString(16).padStart(6, "0");
}

export function isLight(hex: string) {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
  const r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  return 0.299 * r + 0.587 * g + 0.114 * b > 170;
}

function body(type: MockupType, c: string): string {
  const d = shade(c, -28), l = shade(c, 22), s = isLight(c) ? "#d4d4d8" : shade(c, -45);
  switch (type) {
    case "tshirt":
      return `<path d="M140 60 L95 78 L40 130 L78 178 L110 150 L110 350 L290 350 L290 150 L322 178 L360 130 L305 78 L260 60 Q200 100 140 60Z" fill="${c}" stroke="${s}" stroke-width="3"/>
        <path d="M140 60 Q200 100 260 60 Q248 82 200 88 Q152 82 140 60Z" fill="${d}"/>
        <path d="M110 150 L110 350 L130 350 L130 160Z" fill="${d}" opacity=".35"/>`;
    case "hoodie":
      return `<path d="M135 75 L90 92 L40 160 L75 205 L108 172 L108 360 L292 360 L292 172 L325 205 L360 160 L310 92 L265 75Z" fill="${c}" stroke="${s}" stroke-width="3"/>
        <path d="M135 75 Q140 30 200 28 Q260 30 265 75 Q250 120 200 125 Q150 120 135 75Z" fill="${d}"/>
        <path d="M155 80 Q200 115 245 80 Q235 60 200 58 Q165 60 155 80Z" fill="${shade(c, -55)}"/>
        <path d="M150 270 L250 270 L265 330 L135 330Z" fill="${d}" opacity=".55"/>
        <line x1="185" y1="120" x2="182" y2="175" stroke="${l}" stroke-width="3"/><line x1="215" y1="120" x2="218" y2="175" stroke="${l}" stroke-width="3"/>`;
    case "mug":
      return `<path d="M270 160 Q340 160 338 215 Q336 270 268 268" fill="none" stroke="${d}" stroke-width="22"/>
        <rect x="90" y="110" width="190" height="210" rx="14" fill="${c}" stroke="${s}" stroke-width="3"/>
        <ellipse cx="185" cy="112" rx="95" ry="14" fill="${d}"/>
        <rect x="100" y="125" width="16" height="180" rx="8" fill="${l}" opacity=".6"/>`;
    case "cushion":
      return `<path d="M80 90 Q200 60 320 90 Q345 200 320 310 Q200 340 80 310 Q55 200 80 90Z" fill="${c}" stroke="${s}" stroke-width="3"/>
        <path d="M80 90 Q200 120 320 90 M80 310 Q200 280 320 310" fill="none" stroke="${d}" stroke-width="2" opacity=".6"/>`;
    case "frame":
      return `<rect x="80" y="60" width="240" height="280" rx="4" fill="${c}" stroke="${s}" stroke-width="3"/>
        <rect x="100" y="80" width="200" height="240" fill="#fafafa" stroke="${d}" stroke-width="4"/>
        <path d="M80 60 L100 80 M320 60 L300 80 M80 340 L100 320 M320 340 L300 320" stroke="${d}" stroke-width="2"/>`;
    case "phonecase":
      return `<rect x="130" y="40" width="140" height="300" rx="28" fill="${c}" stroke="${s}" stroke-width="3"/>
        <rect x="145" y="58" width="54" height="70" rx="14" fill="${d}"/>
        <circle cx="163" cy="78" r="10" fill="#18181b"/><circle cx="163" cy="108" r="10" fill="#18181b"/><circle cx="185" cy="93" r="5" fill="#fef9c3"/>`;
    case "cap":
      return `<path d="M100 230 Q100 110 200 110 Q300 110 300 230Z" fill="${c}" stroke="${s}" stroke-width="3"/>
        <path d="M95 228 Q200 250 305 228 Q350 240 365 262 Q260 285 95 250Z" fill="${d}"/>
        <circle cx="200" cy="112" r="8" fill="${d}"/>
        <path d="M200 112 L200 230 M150 125 Q140 180 145 232 M250 125 Q260 180 255 232" stroke="${d}" stroke-width="2" fill="none" opacity=".6"/>`;
    case "bottle":
      return `<rect x="175" y="40" width="50" height="40" rx="8" fill="${d}"/>
        <path d="M170 80 L230 80 L240 120 Q260 135 260 160 L260 340 Q260 360 240 360 L160 360 Q140 360 140 340 L140 160 Q140 135 160 120Z" fill="${c}" stroke="${s}" stroke-width="3"/>
        <rect x="152" y="150" width="12" height="190" rx="6" fill="${l}" opacity=".6"/>`;
    case "keychain":
      return `<circle cx="200" cy="95" r="38" fill="none" stroke="#a1a1aa" stroke-width="9"/>
        <rect x="192" y="128" width="16" height="30" rx="4" fill="#a1a1aa"/>
        <circle cx="200" cy="225" r="72" fill="${c}" stroke="${s}" stroke-width="3"/>
        <circle cx="200" cy="168" r="8" fill="#f4f4f5" stroke="${d}" stroke-width="2"/>`;
    case "tote":
      return `<path d="M150 150 Q150 60 200 60 Q250 60 250 150" fill="none" stroke="${d}" stroke-width="12"/>
        <path d="M100 140 L300 140 L315 350 L85 350Z" fill="${c}" stroke="${s}" stroke-width="3"/>
        <rect x="100" y="140" width="200" height="14" fill="${d}" opacity=".5"/>`;
  }
}

export function mockupSVG(type: MockupType, color = "#ffffff", bg = "#f4f4f5") {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><rect width="400" height="400" fill="${bg}"/>${body(type, color)}</svg>`;
}

export function mockupURL(type: string, color?: string | null) {
  return `/api/mockup/${type}?c=${encodeURIComponent((color || "#ffffff").replace("#", ""))}`;
}

/** Main image for a product (optionally for a color). */
export function productImage(
  p: { images: string; mockup: string | null; variants?: { colorHex: string | null; image?: string | null }[] },
  colorHex?: string | null,
) {
  let imgs: string[] = [];
  try { imgs = JSON.parse(p.images); } catch {}
  if (p.mockup) return mockupURL(p.mockup, colorHex ?? p.variants?.find((v) => v.colorHex)?.colorHex);
  return imgs[0] || p.variants?.find((v) => v.image)?.image || "/placeholder.svg";
}

export function productGallery(
  p: { images: string; mockup: string | null },
  colorHex?: string | null,
) {
  let imgs: string[] = [];
  try { imgs = JSON.parse(p.images); } catch {}
  const first = p.mockup ? [mockupURL(p.mockup, colorHex)] : [];
  const all = [...first, ...imgs];
  return all.length ? all : ["/placeholder.svg"];
}
