/**
 * Demo data for Swipecart: real product photos, categories, customers, orders in every
 * status, reviews, testimonials, coupons, add-ons, banners, enquiries and 30 days of traffic.
 * Run: npm run db:seed   (WIPES the database first)
 */
import { PrismaClient, type Prisma } from "@prisma/client";
import bcrypt from "bcryptjs";
import { DEFAULT_PAGES } from "../src/lib/default-pages";

const db = new PrismaClient();
const P = (n: string) => `/images/demo/products/${n}.webp`;
const C = (n: string) => `/images/demo/categories/${n}.webp`;
/** Extra colour photos made from the product's own photo by scripts/recolor-demo.mjs */
const G = (n: string) => `/images/demo/products/gen/${n}.webp`;
const DAY = 864e5;

const HEX: Record<string, string> = {
  Tan: "#b5651d", Brown: "#5c3a1e", Black: "#18181b", Navy: "#1e2a4a", Green: "#2f5d3a", Olive: "#6b7a3a", Grey: "#6b7280",
  Blue: "#1d6fa5", Maroon: "#6b1f2a", Red: "#c81e2e", "Baby Pink": "#f4c2c2", "Sea Green": "#9fd8c4", White: "#f5f5f4",
  Pink: "#f9a8d4", Gold: "#d4a017", Silver: "#c0c0c0", Mustard: "#ca8a04", "Bottle Green": "#166534",
};
const FONTS = ["Playfair Display", "Dancing Script", "Pacifico", "Bebas Neue"];
const CHARM = { enabled: true, label: "Choose a charm", image: "/images/demo/brand/charms.webp", count: 64 };

/** Name-plate products (wallets, bags, covers…): name + optional charm, previewed on a gold plate. */
const PLATE = (label = "Name on the plate", max = 14, charm = true) => JSON.stringify({
  text: { enabled: true, label, maxLength: max, fonts: FONTS }, charm: charm ? CHARM : undefined,
  nameplate: true, photo: { enabled: false }, extraPrice: 0, giftWrap: true, giftMessage: true,
});
/** Engraved / printed text products (bottles, pens, keychains…). */
const ENGRAVE = (label = "Name to engrave", max = 16) => JSON.stringify({
  text: { enabled: true, label, maxLength: max, fonts: FONTS }, nameplate: true, photo: { enabled: false }, extraPrice: 0, giftWrap: true, giftMessage: true,
});
/** Photo products (frames, sippers, lockets…). */
const PHOTO = (label = "Name / message", max = 24) => JSON.stringify({
  text: { enabled: true, label, maxLength: max, fonts: FONTS, colors: ["#18181b", "#ffffff", "#dc2626", "#d4a017", "#2255ee"] },
  photo: { enabled: true, label: "Upload your photo" }, extraPrice: 0, giftWrap: true, giftMessage: true,
});
/** Apparel printed on our live mock-up. */
const PRINT = JSON.stringify({
  text: { enabled: true, label: "Name / quote", maxLength: 24, fonts: FONTS, colors: ["#18181b", "#ffffff", "#dc2626", "#d4a017", "#2255ee", "#ec4899"] },
  photo: { enabled: true, label: "Upload your photo" }, extraPrice: 0, giftWrap: true, giftMessage: true,
});

type Item = {
  name: string; cat: string; price: number; mrp: number; desc: string;
  colors?: [string, string | null][];   // [colour, photo for that colour]
  images?: string[];                    // extra gallery photos
  sizes?: string[]; mockup?: string; custom?: string | null;
  featured?: boolean; isNew?: boolean; tags: string; highlights: string[]; specs: Record<string, string>;
};

const WALLET_SPECS = { Material: "Premium vegan (PU) leather", Slots: "6 card + 2 cash + 1 coin", Size: "11.5 × 9.5 cm", Personalisation: "Name plate + charm" };

const ITEMS: Item[] = [
  // ───────────── Men's wallets ─────────────
  { name: "Personalised Men's Leather Wallet with Name & Charm", cat: "classic-wallets", price: 499, mrp: 1299, featured: true,
    colors: [["Tan", P("wallet-classic-tan")], ["Navy", P("wallet-classic-navy")], ["Brown", P("wallet-classic-brown")], ["Green", P("wallet-classic-green")], ["Black", P("wallet-classic-black")]],
    images: [P("wallet-classic-collage"), P("charm-wallet-slots")], custom: PLATE(), tags: "birthday,anniversary,for-him,bestseller",
    desc: "Our bestselling bi-fold wallet with your name on a gold-finish metal plate and a charm of your choice. Soft-touch vegan leather, stitched edges and a gift-ready box.",
    highlights: ["Name plate + 64 charms to choose from", "6 card slots, 2 cash pockets, coin pouch", "Comes in a gift box", "Ships in 24–48 hours"], specs: WALLET_SPECS },
  { name: "Croco Texture Personalised Wallet", cat: "croco-wallets", price: 649, mrp: 1599, featured: true,
    colors: [["Black", P("wallet-croco-black")], ["Tan", P("wallet-croco-tan")], ["Grey", P("wallet-croco-grey")], ["Olive", P("wallet-croco-olive")]],
    images: [P("wallet-embossed-black-2")], custom: PLATE(), tags: "birthday,for-him,anniversary",
    desc: "Glossy crocodile-texture wallet that looks far more expensive than it is. Personalised with a name plate and charm.",
    highlights: ["Glossy croco texture", "Name plate + charm", "RFID-safe card slots", "Gift box included"], specs: { ...WALLET_SPECS, Finish: "Glossy croco" } },
  { name: "Premium Croco Embossed Wallet", cat: "croco-wallets", price: 799, mrp: 1999, isNew: true,
    colors: [["Black", P("wallet-embossed-black")], ["Tan", P("wallet-embossed-tan")], ["Brown", P("wallet-embossed-brown")]],
    images: [P("wallet-embossed-tan-2")], custom: PLATE(), tags: "anniversary,for-him,premium",
    desc: "Deep-embossed croco leather with a heavy metal name plate. Our most premium men's wallet.",
    highlights: ["Deep embossed croco leather", "Heavy gold-finish plate", "8 card slots", "Premium magnetic box"], specs: { ...WALLET_SPECS, Slots: "8 card + 2 cash" } },
  { name: "Personalised Card Holder Wallet with Button", cat: "card-holders", price: 449, mrp: 999,
    colors: [["Tan", P("cardholder-tan")], ["Black", P("cardholder-black")], ["Brown", P("cardholder-brown")]],
    custom: PLATE("Name on the plate", 12), tags: "for-him,corporate,birthday",
    desc: "Slim card holder with snap button closure — fits 8 cards in your front pocket. Personalised with your name and charm.",
    highlights: ["Slim front-pocket design", "Snap button closure", "Holds up to 8 cards", "Name + charm"], specs: { Material: "Vegan leather", Size: "10.5 × 7.5 cm", Slots: "8 cards" } },
  { name: "Personalised Zipper Wallet for Men", cat: "zipper-wallets", price: 599, mrp: 1399,
    colors: [["Tan", P("zip-wallet-tan")], ["Navy", P("zip-wallet-navy")], ["Maroon", P("zip-wallet-maroon")]],
    images: [P("zip-wallet-collage")], custom: PLATE(), tags: "for-him,birthday,travel",
    desc: "All-round zip wallet that keeps coins and cards secure. Textured leather with your name plate.",
    highlights: ["Full zip-around closure", "Coin pocket inside", "Textured finish", "Name + charm"], specs: { Material: "Textured vegan leather", Size: "11 × 9 cm", Closure: "YKK-style zip" } },
  { name: "Charm Wallet with Name – Multi Slot", cat: "classic-wallets", price: 549, mrp: 1299, isNew: true,
    colors: [["Blue", P("charm-wallet-blue")], ["Navy", P("charm-wallet-navy")], ["Brown", P("charm-wallet-brown")]],
    images: [P("charm-wallet-colours"), P("charm-wallet-slots")], custom: PLATE(), tags: "for-him,birthday,friendship",
    desc: "Smooth matte wallet with a bold charm — choose from 64 designs including bikes, crowns, initials and zodiac.",
    highlights: ["Matte smooth finish", "6 colours available", "64 charm designs", "Gift box"], specs: WALLET_SPECS },
  { name: "Personalised Wallet – 6 Colour Collection", cat: "classic-wallets", price: 529, mrp: 1199,
    colors: [["Green", P("wallet-six-green")], ["Red", G("wallet-six-red")], ["Brown", G("wallet-six-brown")], ["Black", G("wallet-six-black")]],
    images: [P("wallet-six-collage")], custom: PLATE(), tags: "for-him,for-her,birthday",
    desc: "A colour for every personality. Unisex bi-fold wallet with your name and charm.",
    highlights: ["Unisex design", "Bright colour options", "Name + charm", "Gift-ready"], specs: WALLET_SPECS },
  { name: "Couple Name Wallet with Heart Charm", cat: "classic-wallets", price: 599, mrp: 1299, isNew: true,
    colors: [["Green", P("couple-wallet-green")], ["Tan", C("couple-wallet-tan")]],
    custom: PLATE("Couple names (e.g. Mohit ❤ Riya)", 18), tags: "valentine,anniversary,for-him",
    desc: "The perfect anniversary gift — two names joined by a heart charm on a gold plate.",
    highlights: ["Interlocked hearts charm", "Two names on one plate", "Gift box", "Valentine's favourite"], specs: WALLET_SPECS },
  { name: "Premium Bi-fold Wallet with Name", cat: "classic-wallets", price: 699, mrp: 1599,
    colors: [["Tan", P("wallet-premium-tan")], ["Black", G("wallet-premium-black")]], images: [P("wallet-premium-display"), P("trifold-collage")],
    custom: PLATE(), tags: "for-him,premium,corporate",
    desc: "Classic bi-fold with stitched edges and a signature name engraving. A gift that lasts for years.",
    highlights: ["Hand-stitched edges", "Engraved signature name", "Premium box", "1-year warranty"], specs: WALLET_SPECS },

  // ───────────── Women ─────────────
  { name: "Personalised Envelope Sling Bag for Women", cat: "sling-bags", price: 899, mrp: 1999, featured: true, isNew: true,
    colors: [["Baby Pink", P("sling-envelope-pink")], ["Tan", P("sling-envelope-tan")], ["Sea Green", P("sling-envelope-seagreen")], ["White", P("sling-envelope-white")], ["Black", P("sling-envelope-black")]],
    images: [P("sling-envelope-collage"), P("sling-envelope-inside")], custom: PLATE("Name on the bag", 14), tags: "for-her,birthday,anniversary,bestseller",
    desc: "Elegant envelope-style sling bag with a detachable strap, personalised with her name and a charm.",
    highlights: ["Detachable adjustable strap", "Fits phone, cards & keys", "Name + charm", "6 trendy colours"], specs: { Material: "Vegan leather", Size: "20 × 14 × 5 cm", Strap: "Detachable, 120 cm" } },
  { name: "Personalised Flap Sling Bag with Name", cat: "sling-bags", price: 999, mrp: 2299, featured: true,
    colors: [["Red", P("flap-bag-red")], ["Black", P("flap-bag-black")], ["Brown", P("flap-bag-brown")], ["Green", P("flap-bag-green")], ["Grey", P("flap-bag-grey")], ["Navy", P("flap-bag-navy")]],
    images: [P("flap-bag-collage")], custom: PLATE("Name on the bag", 14), tags: "for-her,birthday,anniversary",
    desc: "Structured flap sling with magnetic closure and chain-link strap. Her name, her charm, her style.",
    highlights: ["Magnetic flap closure", "Chain + leather strap", "Name + charm", "Gift box"], specs: { Material: "Vegan leather", Size: "22 × 16 × 7 cm", Strap: "Chain-link + leather" } },
  { name: "Personalised Leather Sling Bag with Chain Strap", cat: "sling-bags", price: 1099, mrp: 2499, isNew: true,
    colors: [["Tan", C("sling-tan")], ["Brown", C("sling-brown")]], custom: PLATE("Name on the bag", 14), tags: "for-her,premium,anniversary",
    desc: "Premium sling with gold chain strap and a polished metal name plate.",
    highlights: ["Gold chain strap", "Premium leather finish", "Name + charm"], specs: { Material: "Premium vegan leather", Size: "23 × 17 × 7 cm" } },
  { name: "Ladies Long Wallet with Name", cat: "ladies-wallets", price: 699, mrp: 1599,
    colors: [["Black", P("ladies-long-black")], ["Grey", P("ladies-long-grey")], ["Brown", G("ladies-long-brown")], ["Green", G("ladies-long-green")]],
    images: [P("ladies-long-collage"), P("ladies-long-inside")], custom: PLATE("Name on the wallet", 14), tags: "for-her,birthday",
    desc: "Long clutch wallet with 12 card slots, a phone pocket and a zip coin section — personalised with her name.",
    highlights: ["12 card slots + phone pocket", "Zip coin section", "Name + charm"], specs: { Material: "Vegan leather", Size: "19 × 10 cm" } },
  { name: "Ladies Multi-card Clutch with Name", cat: "ladies-wallets", price: 749, mrp: 1699,
    colors: [["Brown", P("ladies-clutch-brown")], ["Red", G("ladies-clutch-red")], ["Green", G("ladies-clutch-green")], ["Black", G("ladies-clutch-black")]],
    images: [P("ladies-clutch-collage"), P("ladies-clutch-open")], custom: PLATE("Name on the clutch", 14), tags: "for-her,anniversary",
    desc: "Snap-button clutch with ID window and plenty of card slots.",
    highlights: ["ID window", "Snap closure", "Name + charm"], specs: { Material: "Vegan leather", Size: "19 × 10 cm" } },

  // ───────────── Keychains ─────────────
  { name: "Couple Name Heart Keychain", cat: "keychains", price: 249, mrp: 499, images: [C("keychain-couple-heart")],
    custom: ENGRAVE("Two names (e.g. Vinita ❤ Ashu)", 22), tags: "valentine,anniversary,for-her,for-him",
    desc: "Laser-cut acrylic heart keychain with both your names. A sweet everyday reminder.", highlights: ["Laser cut acrylic", "Two names", "Steel ring"], specs: { Material: "Acrylic + steel ring", Size: "6 × 4 cm" } },
  { name: "Personalised Leather Keychain with Name", cat: "keychains", price: 199, mrp: 399, featured: true,
    colors: [["Tan", C("leather-keychains")], ["Brown", G("leather-keychain-brown")], ["Black", G("leather-keychain-black")], ["Red", G("leather-keychain-red")], ["Blue", G("leather-keychain-blue")]],
    custom: ENGRAVE("Name on the keychain", 12), tags: "for-him,for-her,corporate,bestseller",
    desc: "Leather strap keychain with a metal name plate. Order in bulk for teams and events.", highlights: ["Leather strap", "Metal name plate", "Bulk pricing available"], specs: { Material: "Leather + metal", Size: "12 × 2.5 cm" } },
  { name: "Doctor Name Keychain (Caduceus)", cat: "doctor-gifts", price: 299, mrp: 599, images: [C("keychain-doctor")],
    custom: ENGRAVE("Doctor's name", 16), tags: "doctor,for-him,for-her",
    desc: "Stainless steel caduceus keychain engraved with the doctor's name.", highlights: ["Stainless steel", "Laser engraved", "Doctor's Day favourite"], specs: { Material: "Stainless steel" } },
  { name: "Dentist Tooth Keychain with Name", cat: "doctor-gifts", price: 279, mrp: 549, images: [C("keychain-tooth")],
    custom: ENGRAVE("Dentist's name", 16), tags: "doctor", desc: "Tooth-shaped steel keychain for your favourite dentist.", highlights: ["Steel, laser engraved", "Custom tagline"], specs: { Material: "Stainless steel" } },
  { name: "Acrylic Music Plaque Keychain", cat: "keychains", price: 299, mrp: 599, isNew: true, images: [C("keychain-acrylic-music")],
    custom: ENGRAVE("Song name", 24), tags: "friendship,valentine", desc: "Clear acrylic keychain with your favourite song and its scannable code look.", highlights: ["Crystal-clear acrylic", "Custom song title"], specs: { Material: "Acrylic" } },
  { name: "Book Keychain with Name", cat: "keychains", price: 229, mrp: 449, images: [C("keychain-book")],
    custom: ENGRAVE("Name", 12), tags: "teacher,friendship", desc: "Mini leather-book keychain — a lovely gift for readers and teachers.", highlights: ["Mini book design", "Name engraved"], specs: { Material: "Leather + metal" } },

  // ───────────── Bottles & mugs ─────────────
  { name: "Vacuum Insulated Tumbler 890 ml with Name", cat: "bottles-mugs", price: 899, mrp: 1799, featured: true, isNew: true,
    colors: [["Black", P("tumbler-890-black")]], images: [P("tumbler-890-info")], custom: ENGRAVE("Name to engrave", 14), tags: "for-him,for-her,corporate,bestseller",
    desc: "Double-wall stainless steel tumbler that keeps drinks cold for 24 h and hot for 12 h. Laser engraved with your name.",
    highlights: ["890 ml capacity", "Cold 24 h / hot 12 h", "Leak-proof lid with straw", "Laser engraved name"], specs: { Capacity: "890 ml", Material: "304 stainless steel", Insulation: "Double-wall vacuum" } },
  { name: "Smart Temperature Bottle with Name", cat: "bottles-mugs", price: 599, mrp: 1299, featured: true,
    colors: [["Black", C("bottle-temperature-black")], ["White", C("bottle-led-white")]], custom: ENGRAVE("Name to engrave", 14), tags: "for-him,corporate,birthday",
    desc: "LED smart bottle that shows the drink temperature on the lid. Engraved with any name.", highlights: ["LED temperature display", "500 ml", "Laser engraved"], specs: { Capacity: "500 ml", Material: "Stainless steel" } },
  { name: "Photo Printed Sipper Bottle", cat: "bottles-mugs", price: 399, mrp: 799, images: [C("photo-sipper")],
    custom: PHOTO("Name / message", 20), tags: "birthday,friendship,kids", desc: "Aluminium sipper printed all-around with your photo and name.", highlights: ["Full-wrap photo print", "750 ml aluminium", "Carabiner clip"], specs: { Capacity: "750 ml", Material: "Aluminium" } },
  { name: "Personalised Steel Coffee Mug", cat: "bottles-mugs", price: 449, mrp: 899, images: [C("steel-mug-black")],
    custom: ENGRAVE("Name to engrave", 14), tags: "for-him,corporate", desc: "Matte black double-wall steel mug with lid — engraved name in signature style.", highlights: ["Double-wall steel", "Spill-proof lid", "Engraved name"], specs: { Capacity: "350 ml" } },

  // ───────────── Gifts ─────────────
  { name: "Personalised Passport Cover", cat: "passport-covers", price: 399, mrp: 899,
    colors: [["Pink", G("passport-cover-pink")], ["Black", G("passport-cover-black")], ["Green", C("passport-cover-green")]],
    custom: PLATE("Name on the cover", 14), tags: "travel,for-her,for-him,couple",
    desc: "Travel in style — leather passport cover with name plate and a travel charm.", highlights: ["Fits all Indian passports", "Card & ticket slots", "Name + charm"], specs: { Material: "Vegan leather", Size: "14 × 10 cm" } },
  { name: "Gold Flake Pen with Name", cat: "pens-desk", price: 349, mrp: 699, images: [C("pen-gold-flake")],
    custom: ENGRAVE("Name on the pen", 14), tags: "corporate,teacher,for-him", desc: "Crystal pen filled with 24k-look gold flakes, engraved with a name.", highlights: ["Gold flake barrel", "Smooth ball-point", "Gift box"], specs: { Ink: "Blue, refillable" } },
  { name: "Desk Organiser with Calendar & Name", cat: "pens-desk", price: 799, mrp: 1499, images: [C("desk-organiser")],
    custom: ENGRAVE("Name for the desk", 20), tags: "corporate,for-him", desc: "Wooden desk organiser with clock, perpetual calendar, pen holder and engraved name plate.", highlights: ["Clock + calendar", "Pen & card holder", "Engraved name"], specs: { Material: "MDF wood" } },
  { name: "Doctor Coat Pen Stand with Name", cat: "doctor-gifts", price: 649, mrp: 1299, isNew: true, images: [P("doctor-pen-stand")],
    custom: ENGRAVE("Doctor's name", 18), tags: "doctor", desc: "Ceramic doctor-coat pen stand with the doctor's name. Thoughtful Doctor's Day gift.", highlights: ["Ceramic", "Name printed", "Pen included"], specs: { Material: "Ceramic" } },
  { name: "Photo Collage Frame with Calendar", cat: "photo-gifts", price: 699, mrp: 1499, featured: true, images: [C("photo-collage-frame")],
    custom: PHOTO("Names / date", 30), tags: "birthday,anniversary,couple", desc: "Wall frame with a year calendar and up to 12 of your photos.", highlights: ["Up to 12 photos", "Calendar design", "Ready to hang"], specs: { Size: "12 × 16 in" } },
  { name: "LED Heart Photo Frame with Names", cat: "photo-gifts", price: 899, mrp: 1799, images: [C("led-heart-frame")],
    custom: PHOTO("Couple names & date", 30), tags: "valentine,anniversary,couple", desc: "Glowing LED heart frame with your photo, names and special date.", highlights: ["Warm LED lights", "Battery + USB", "Names & date"], specs: { Size: "10 × 10 in" } },
  { name: "Heart Photo Locket", cat: "photo-gifts", price: 499, mrp: 999, images: [C("heart-locket")],
    custom: PHOTO("Initials", 6), tags: "valentine,for-her", desc: "Silver-tone heart locket with two tiny photos inside.", highlights: ["Two photos", "Silver-tone chain"], specs: { Material: "Alloy, anti-tarnish" } },
  { name: "Name Bracelet – Gold Finish", cat: "rakhi-bracelets", price: 449, mrp: 899, images: [C("bracelet-name")],
    colors: [["Gold", C("bracelet-name")], ["Silver", G("bracelet-silver")]], custom: ENGRAVE("Name on the bracelet", 10), tags: "rakhi,for-him,friendship",
    desc: "Engraved name bracelet with an adjustable chain. Perfect as a Rakhi or friendship band.", highlights: ["Adjustable chain", "Laser engraved"], specs: { Material: "Stainless steel, gold finish" } },
  { name: "Designer Rakhi with Name", cat: "rakhi-bracelets", price: 199, mrp: 399, images: [C("rakhi")],
    custom: ENGRAVE("Brother's name", 10), tags: "rakhi", desc: "Handcrafted designer rakhi with your brother's name.", highlights: ["Handcrafted", "Roli-chawal included"], specs: { Pack: "1 rakhi" } },

  // ───────────── Combos & corporate ─────────────
  { name: "Men's Gift Combo – Wallet, Belt & Keychain", cat: "combos", price: 1299, mrp: 2999, featured: true, images: [C("combo-wallet-belt")],
    custom: PLATE("Name for all items", 14), tags: "for-him,birthday,anniversary,bestseller",
    desc: "Wallet, belt and keychain — all personalised with his name — packed in a premium wooden-look box.", highlights: ["3 personalised items", "Premium gift box", "Matching charm"], specs: { Includes: "Wallet, belt, keychain" } },
  { name: "Premium Men's Combo Box", cat: "combos", price: 1499, mrp: 3299, isNew: true, images: [C("combo-men-box")],
    custom: PLATE("Name for all items", 14), tags: "for-him,anniversary,premium", desc: "Wallet, card holder, keychain and pen in a luxury box — all with his name.", highlights: ["4 items", "Luxury box", "Name + charm"], specs: { Includes: "Wallet, card holder, keychain, pen" } },
  { name: "Bottle, Pen & Keychain Combo with Name", cat: "corporate", price: 999, mrp: 1999, images: [C("corporate-bottle-pen-set")],
    custom: ENGRAVE("Name / company", 20), tags: "corporate,for-him", desc: "Engraved smart bottle, metal pen and keychain in a black gift box — ideal for clients and employees.", highlights: ["3-piece set", "Logo or name engraving", "Bulk discounts"], specs: { Includes: "Bottle 500 ml, pen, keychain" } },
  { name: "Corporate Welcome Kit", cat: "corporate", price: 1799, mrp: 3499, featured: true, images: [C("corporate-kit")],
    custom: ENGRAVE("Employee name / logo text", 24), tags: "corporate", desc: "Diary, bottle, pen, keychain and card holder — branded with your logo and the employee's name.", highlights: ["5-piece kit", "Company logo + name", "Min. 10 kits for logo printing"], specs: { Includes: "Diary, bottle, pen, keychain, card holder" } },
  { name: "Bottle & Mug Combo Gift Set", cat: "combos", price: 1199, mrp: 2299, images: [C("bottle-combo-black")],
    custom: ENGRAVE("Name to engrave", 14), tags: "for-him,corporate", desc: "Engraved steel bottle with two travel cups in a gift box.", highlights: ["Bottle + 2 cups", "Engraved name"], specs: { Capacity: "500 ml" } },
  { name: "Personalised Gift Hamper", cat: "combos", price: 1599, mrp: 2999, images: [C("gift-hamper")],
    custom: ENGRAVE("Name", 14), tags: "birthday,for-her,for-him", desc: "Wallet, perfume, greeting card, chocolates and keychain — the complete surprise.", highlights: ["5 items", "Handwritten card"], specs: { Includes: "Wallet, perfume, card, chocolates, keychain" } },

  // ───────────── Custom apparel (live mock-up) ─────────────
  { name: "Custom Name Printed T-Shirt", cat: "apparel", price: 499, mrp: 999, mockup: "tshirt", sizes: ["S", "M", "L", "XL", "XXL"],
    colors: [["White", null], ["Black", null], ["Navy", null], ["Red", null], ["Bottle Green", null], ["Mustard", null]], custom: PRINT, tags: "birthday,friendship",
    desc: "180 GSM cotton tee printed with your name, quote or photo. Preview your design live.", highlights: ["100% cotton, 180 GSM", "DTF print, 50+ washes", "Live preview"], specs: { Fabric: "100% cotton", Fit: "Regular" } },
  { name: "Personalised Hoodie", cat: "apparel", price: 999, mrp: 1999, mockup: "hoodie", sizes: ["S", "M", "L", "XL", "XXL"],
    colors: [["Black", null], ["Navy", null], ["Maroon", null], ["Grey", null]], custom: PRINT, tags: "birthday,winter",
    desc: "Warm fleece hoodie with your custom print on the front.", highlights: ["320 GSM fleece", "Kangaroo pocket", "Live preview"], specs: { Fabric: "Cotton-poly fleece" } },
];

// Deterministic pseudo-random so every seed gives the same demo
let seedN = 11;
const rnd = () => ((seedN = (seedN * 9301 + 49297) % 233280) / 233280);
const pick = <T,>(a: readonly T[]) => a[Math.floor(rnd() * a.length)];

async function main() {
  console.log("Resetting data…");
  for (const m of ["pageView", "visitor", "enquiry", "walletTransaction", "orderEvent", "orderItem", "order", "review", "wishlistItem", "variant", "addOn", "product", "category", "address", "coupon", "banner", "testimonial", "user", "newsletterSubscriber", "page", "setting"] as const) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (db[m] as any).deleteMany();
  }

  console.log("Creating categories…");
  const tree: { name: string; slug: string; icon: string; image: string; desc: string; children: [string, string, string][] }[] = [
    { name: "Wallets", slug: "wallets", icon: "Wallet", image: C("wallet-music"), desc: "Personalised men's wallets with name plate and charm",
      children: [["Classic Wallets", "classic-wallets", P("wallet-classic-tan")], ["Croco Wallets", "croco-wallets", P("wallet-croco-black")], ["Card Holders", "card-holders", P("cardholder-black")], ["Zipper Wallets", "zipper-wallets", P("zip-wallet-navy")]] },
    { name: "Women", slug: "women", icon: "Sparkles", image: C("sling-tan"), desc: "Personalised sling bags and ladies wallets",
      children: [["Sling Bags", "sling-bags", P("sling-envelope-pink")], ["Ladies Wallets", "ladies-wallets", P("ladies-long-black")]] },
    { name: "Keychains", slug: "keychains", icon: "Key", image: C("keychain-couple-heart"), desc: "Name keychains in leather, steel and acrylic", children: [] },
    { name: "Bottles & Mugs", slug: "bottles-mugs", icon: "CupSoda", image: C("bottle-temperature-black"), desc: "Engraved bottles, tumblers and mugs", children: [] },
    { name: "Combos & Corporate", slug: "gift-sets", icon: "Briefcase", image: C("combo-men-box"), desc: "Gift combos and corporate welcome kits",
      children: [["Gift Combos", "combos", C("combo-wallet-belt")], ["Corporate Gifts", "corporate", C("corporate-kit")]] },
    { name: "More Gifts", slug: "gifts", icon: "Gift", image: C("gift-stack"), desc: "Photo gifts, passport covers, pens, rakhi and more",
      children: [["Photo Gifts", "photo-gifts", C("photo-collage-frame")], ["Passport Covers", "passport-covers", C("passport-cover-pair")], ["Pens & Desk", "pens-desk", C("pen-gold-flake")],
        ["Rakhi & Bracelets", "rakhi-bracelets", C("rakhi")], ["Doctor Gifts", "doctor-gifts", C("doctor-gifts")], ["Custom Apparel", "apparel", ""]] },
  ];
  const catId: Record<string, string> = {};
  let order = 0;
  for (const t of tree) {
    const parent = await db.category.create({ data: { name: t.name, slug: t.slug, icon: t.icon, image: t.image, description: t.desc, sortOrder: order++ } });
    catId[t.slug] = parent.id;
    for (const [name, slug, image] of t.children) {
      catId[slug] = (await db.category.create({ data: { name, slug, image: image || null, parentId: parent.id, sortOrder: order++, description: `Personalised ${name.toLowerCase()} at Swipecart` } })).id;
    }
  }

  console.log("Creating products…");
  const created: Prisma.ProductGetPayload<{ include: { variants: true } }>[] = [];
  for (const [i, p] of ITEMS.entries()) {
    const slug = p.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const colors = p.colors ?? [[null as unknown as string, null]];
    const gallery = [...new Set([...(p.images ?? []), ...colors.map(([, img]) => img).filter((x): x is string => !!x)])];
    const prod = await db.product.create({
      data: {
        name: p.name, slug, description: p.desc, brand: "Swipecart", price: p.price, mrp: p.mrp,
        mockup: p.mockup ?? null, images: JSON.stringify(p.mockup ? [] : gallery),
        categoryId: catId[p.cat], isFeatured: !!p.featured, isNew: !!p.isNew, tags: p.tags,
        customizable: !!p.custom, customization: p.custom ?? "{}",
        highlights: JSON.stringify(p.highlights), specs: JSON.stringify(p.specs),
        soldCount: 40 + ((i * 137) % 1100),
        createdAt: new Date(Date.now() - (p.isNew ? 2 + (i % 5) : 40 + i * 4) * DAY),
        metaDescription: `${p.name} — ${p.desc.slice(0, 110)}`,
        variants: {
          create: colors.flatMap(([color, img], ci) =>
            (p.sizes ?? [null]).map((size) => ({
              sku: `SC-${String(i + 1).padStart(3, "0")}${color ? "-" + color.replace(/\s/g, "").slice(0, 4).toUpperCase() : ""}${size ? "-" + size : ""}`,
              color: color ?? null, colorHex: color ? HEX[color] ?? "#cccccc" : null, image: img, size,
              // a few variants low/out of stock so inventory alerts have something to show
              stock: (i + ci) % 11 === 5 ? 0 : (i + ci) % 7 === 3 ? 3 : 12 + ((i * 7 + ci * 5) % 60),
              priceDelta: size === "XXL" ? 50 : 0,
            })),
          ),
        },
      },
      include: { variants: true },
    });
    created.push(prod);
  }
  const bySlug = (frag: string) => created.find((p) => p.slug.includes(frag))!;

  console.log("Creating customers…");
  const hash = await bcrypt.hash("demo123", 10);
  await db.user.create({ data: { name: "Store Admin", email: "admin@swipecart.in", phone: "9999999999", role: "ADMIN", referralCode: "ADMIN01", password: await bcrypt.hash("admin123", 10) } });
  const demo = await db.user.create({
    data: {
      name: "Aarav Sharma", email: "demo@swipecart.in", phone: "9876543210", password: hash, referralCode: "AARAV100", walletBalance: 250,
      createdAt: new Date(Date.now() - 120 * DAY),
      addresses: { create: [
        { label: "Home", fullName: "Aarav Sharma", phone: "9876543210", line1: "B-42, Lajpat Nagar II", landmark: "Near Central Market", city: "New Delhi", state: "Delhi", pincode: "110024", isDefault: true },
        { label: "Office", fullName: "Aarav Sharma", phone: "9876543210", line1: "Tower C, 5th floor, DLF Cyber City", city: "Gurugram", state: "Haryana", pincode: "122002" },
      ] },
    },
  });
  const people = [
    ["Priya Verma", "Mumbai", "Maharashtra", "400050"], ["Rohit Gupta", "Jaipur", "Rajasthan", "302017"], ["Sneha Iyer", "Bengaluru", "Karnataka", "560034"],
    ["Karan Singh", "Chandigarh", "Chandigarh", "160017"], ["Ananya Das", "Kolkata", "West Bengal", "700019"], ["Vikram Patel", "Ahmedabad", "Gujarat", "380015"],
    ["Meera Nair", "Kochi", "Kerala", "682016"], ["Arjun Reddy", "Hyderabad", "Telangana", "500081"], ["Pooja Mishra", "Lucknow", "Uttar Pradesh", "226010"],
    ["Rahul Mehta", "Pune", "Maharashtra", "411001"], ["Neha Kapoor", "Noida", "Uttar Pradesh", "201301"], ["Sahil Khan", "Indore", "Madhya Pradesh", "452001"],
  ] as const;
  const customers = [];
  for (const [i, [name, city, state, pin]] of people.entries()) {
    const first = name.split(" ")[0];
    customers.push(await db.user.create({ data: {
      name, email: `${first.toLowerCase()}@example.com`, phone: `98${String(10000000 + i * 1234567).slice(0, 8)}`, password: hash,
      referralCode: `${first.toUpperCase().slice(0, 5)}${10 + i}`, referredById: i < 3 ? demo.id : null, createdAt: new Date(Date.now() - (90 - i * 6) * DAY),
      walletBalance: i < 3 ? 100 : 0,
      walletTx: i < 3 ? { create: [{ amount: 100, type: "SIGNUP_BONUS", note: "Welcome bonus for joining with a referral code" }] } : undefined,
      addresses: { create: [{ label: "Home", fullName: name, phone: `98${String(10000000 + i * 1234567).slice(0, 8)}`, line1: `${12 + i * 7}, ${pick(["MG Road", "Park Street", "Station Road", "Lake View", "Civil Lines", "Sector 18"])}`, city, state, pincode: pin, isDefault: true }] },
    } }));
  }
  await db.walletTransaction.createMany({ data: [
    { userId: demo.id, amount: 150, type: "REFERRAL_BONUS", note: "Priya Verma's first order was delivered", createdAt: new Date(Date.now() - 40 * DAY) },
    { userId: demo.id, amount: 150, type: "REFERRAL_BONUS", note: "Rohit Gupta's first order was delivered", createdAt: new Date(Date.now() - 20 * DAY) },
    { userId: demo.id, amount: -50, type: "ORDER_PAYMENT", note: "Used on order SC2611280007", createdAt: new Date(Date.now() - 20 * DAY) },
  ] });

  console.log("Creating reviews & testimonials…");
  const REVIEWS = [
    [5, "Absolutely loved it!", "The name plate looks premium and the charm is exactly as in the chart. My husband loved it."],
    [5, "Perfect gift", "Ordered for my brother's birthday — packaging was beautiful and delivery was on time."],
    [4, "Good quality", "Leather feels soft and the stitching is neat. Colour is exactly as shown in the photo."],
    [5, "Worth every rupee", "Second time ordering from Swipecart. Personalisation is always spot on."],
    [4, "Nice, slightly delayed", "Product is great, delivery took one extra day but customer support kept me updated on WhatsApp."],
    [5, "Superb finishing", "Engraving is sharp and clean. Looks way more expensive than the price."],
    [3, "Okay", "Product is fine but the box was slightly dented. Item itself was perfect."],
  ] as const;
  for (const [i, p] of created.entries()) {
    const n = i % 6 === 5 ? 0 : 2 + (i % 4);
    let sum = 0;
    for (let k = 0; k < n; k++) {
      const [rating, title, comment] = REVIEWS[(i + k * 3) % REVIEWS.length];
      sum += rating;
      await db.review.create({ data: { productId: p.id, userId: customers[(i + k) % customers.length].id, rating, title, comment, createdAt: new Date(Date.now() - (3 + k * 5 + (i % 9)) * DAY),
        adminReply: rating === 3 ? "Sorry about the box! We've improved our outer packaging — thank you for the feedback." : null } });
    }
    if (n) await db.product.update({ where: { id: p.id }, data: { rating: Math.round((sum / n) * 10) / 10, reviewCount: n } });
  }
  await db.testimonial.createMany({ data: [
    { name: "Ritika Sharma", city: "Delhi", rating: 5, image: "/images/demo/brand/testimonial-1.webp", sortOrder: 1, text: "Gifted the croco wallet with my husband's name on our anniversary — he hasn't stopped showing it off! The quality is amazing for the price." },
    { name: "Aditya Verma", city: "Mumbai", rating: 5, image: "/images/demo/brand/testimonial-2.webp", sortOrder: 2, text: "Ordered 50 corporate welcome kits with our logo. Everything arrived on time and perfectly engraved. Will order again for Diwali." },
    { name: "Sana Qureshi", city: "Bengaluru", rating: 5, image: "/images/demo/brand/testimonial-3.webp", sortOrder: 3, text: "The envelope sling bag in baby pink is so pretty. Loved the charm options — I chose the butterfly." },
    { name: "Manish Joshi", city: "Jaipur", rating: 4, image: "/images/demo/brand/testimonial-4.webp", sortOrder: 4, text: "Tumbler keeps water cold all day in the Jaipur heat. Engraving is very neat." },
    { name: "Kavya Menon", city: "Kochi", rating: 5, image: "/images/demo/brand/testimonial-5.webp", sortOrder: 5, text: "Customer support on WhatsApp helped me choose the right charm. Super quick delivery!" },
  ] });

  console.log("Creating coupons, add-ons, banners…");
  const in90 = new Date(Date.now() + 90 * DAY);
  await db.coupon.createMany({ data: [
    { code: "WELCOME10", description: "10% off on your first order (max ₹200)", type: "PERCENT", value: 10, maxDiscount: 200, firstOrder: true, expiresAt: in90, usedCount: 38 },
    { code: "FLAT100", description: "Flat ₹100 off on orders above ₹999", type: "FLAT", value: 100, minOrder: 999, perUser: 3, expiresAt: in90, usedCount: 21 },
    { code: "COMBO20", description: "20% off on orders above ₹1499 (max ₹500)", type: "PERCENT", value: 20, minOrder: 1499, maxDiscount: 500, perUser: 2, expiresAt: in90, usedCount: 9 },
    { code: "FREESHIP", description: "Free shipping on any order", type: "FREESHIP", value: 0, perUser: 5, expiresAt: in90, usedCount: 14 },
    { code: "DIWALI50", description: "Diwali offer (expired)", type: "PERCENT", value: 50, expiresAt: new Date(Date.now() - DAY) },
  ] });
  const customs = created.filter((p) => p.customizable);
  await db.addOn.create({ data: { name: "Premium gift box", description: "Magnetic rigid box with ribbon", price: 99, applyToAll: true, sortOrder: 1 } });
  await db.addOn.create({ data: { name: "Greeting card", description: "Card printed with your gift message", price: 49, applyToAll: true, sortOrder: 2 } });
  await db.addOn.create({ data: { name: "Ferrero Rocher (3 pcs)", description: "Chocolates packed with your gift", price: 199, sortOrder: 3, products: { connect: customs.map((p) => ({ id: p.id })) } } });
  await db.addOn.create({ data: { name: "Express dispatch (24h)", description: "Personalised and shipped within 24 hours", price: 79, sortOrder: 4, products: { connect: customs.map((p) => ({ id: p.id })) } } });
  await db.addOn.create({ data: { name: "Extra charm", description: "Add a second charm of your choice", price: 59, sortOrder: 5, products: { connect: created.filter((p) => p.customization.includes('"charm"')).map((p) => ({ id: p.id })) } } });
  await db.banner.createMany({ data: [
    { title: "Best of the month — super sale", image: "/images/demo/banners/customised-gifts.webp", link: "/shop?sort=popular", ctaText: "", textOverlay: false, sortOrder: 1 },
    { title: "Personalised photo gifts", image: "/images/demo/banners/best-of-month-mug.webp", link: "/category/gifts", ctaText: "", textOverlay: false, sortOrder: 2 },
    { title: "Sale — up to 50% off", image: "/images/demo/banners/sale-boxing-day.webp", link: "/shop?disc=40", ctaText: "", textOverlay: false, sortOrder: 3 },
  ] });

  console.log("Creating orders…");
  const STEP_NOTES: Record<string, [string, string?]> = {
    PLACED: ["Order placed successfully"], CONFIRMED: ["Seller confirmed your order"], PACKED: ["Personalised, quality-checked & packed", "Swipecart Studio, New Delhi"],
    SHIPPED: ["Shipped via Delhivery", "Okhla Hub, New Delhi"], OUT_FOR_DELIVERY: ["Out for delivery — agent will call before arriving"], DELIVERED: ["Delivered"],
  };
  const FLOW = ["PLACED", "CONFIRMED", "PACKED", "SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED"];
  let orderSeq = 1;
  type Line = { p: (typeof created)[number]; qty?: number; color?: string; text?: string; charm?: number; font?: string };
  const mkOrder = async (u: { id: string; name: string; phone: string | null }, addr: { city: string; state: string; pincode: string; line1: string }, status: string, daysAgo: number, items: Line[], opts: { pay?: "COD" | "RAZORPAY"; coupon?: [string, number]; wallet?: number; giftWrap?: boolean; msg?: string } = {}) => {
    const placed = new Date(Date.now() - daysAgo * DAY - (orderSeq % 7) * 3600e3);
    const lines = items.map(({ p, qty = 1, color, text, charm, font }) => {
      const v = p.variants.find((x) => (color ? x.color === color : true) && x.stock > 0) ?? p.variants[0];
      let imgs: string[] = []; try { imgs = JSON.parse(p.images); } catch {}
      const image = v.image ?? imgs[0] ?? (p.mockup ? `/api/mockup/${p.mockup}?c=${(v.colorHex ?? "#ffffff").slice(1)}` : "/placeholder.svg");
      return { productId: p.id, variantId: v.id, name: p.name, image, color: v.color, size: v.size, quantity: qty, unitPrice: p.price + v.priceDelta,
        customization: text || charm ? JSON.stringify({ text, font: font ?? "Playfair Display", charm }) : null };
    });
    const subtotal = lines.reduce((a, l) => a + l.unitPrice * l.quantity, 0);
    const discount = opts.coupon?.[1] ?? 0;
    const shipping = subtotal - discount >= 499 ? 0 : 49;
    const pay = opts.pay ?? (orderSeq % 3 === 0 ? "RAZORPAY" : "COD");
    const codFee = pay === "COD" ? 29 : 0;
    const giftWrap = opts.giftWrap ? 49 : 0;
    const total = subtotal - discount + shipping + codFee + giftWrap - (opts.wallet ?? 0);
    const flowIdx = FLOW.indexOf(status);
    const steps = status === "CANCELLED" ? ["PLACED", "CANCELLED"] : FLOW.slice(0, flowIdx + 1);
    const num = `SC${placed.toISOString().slice(2, 10).replace(/-/g, "")}${String(orderSeq++).padStart(4, "0")}`;
    const shipped = flowIdx >= 3;
    await db.order.create({ data: {
      orderNumber: num, userId: u.id, status, paymentMethod: pay,
      paymentStatus: status === "CANCELLED" ? (pay === "RAZORPAY" ? "REFUNDED" : "PENDING") : pay === "RAZORPAY" || status === "DELIVERED" ? "PAID" : "PENDING",
      paymentRef: pay === "RAZORPAY" ? `pay_${num.slice(-8)}DEMO` : null,
      subtotal, discount, couponCode: opts.coupon?.[0] ?? null, shipping, codFee, giftWrap, walletUsed: opts.wallet ?? 0, total,
      giftMessage: opts.msg ?? null, createdAt: placed, updatedAt: placed,
      address: JSON.stringify({ fullName: u.name, phone: u.phone, ...addr }),
      courier: shipped ? "Delhivery" : null, awb: shipped ? `DLV${num.slice(-9)}` : null,
      trackingUrl: shipped ? `https://www.delhivery.com/track-v2/package/DLV${num.slice(-9)}` : null,
      expectedBy: new Date(placed.getTime() + 5 * DAY),
      items: { create: lines },
      events: { create: steps.map((s, k) => ({
        status: s, note: s === "CANCELLED" ? "Cancelled by customer — refund initiated" : s === "DELIVERED" ? `Delivered to ${u.name.split(" ")[0]}` : STEP_NOTES[s][0],
        location: s === "OUT_FOR_DELIVERY" || s === "DELIVERED" ? addr.city : STEP_NOTES[s]?.[1], createdAt: new Date(placed.getTime() + k * 18 * 3600e3),
      })) },
    } });
    return num;
  };

  // The demo customer's account shows one order in every stage
  const home = { line1: "B-42, Lajpat Nagar II", city: "New Delhi", state: "Delhi", pincode: "110024" };
  await mkOrder(demo, home, "DELIVERED", 32, [{ p: bySlug("men-s-leather-wallet"), color: "Tan", text: "AARAV", charm: 2 }, { p: bySlug("leather-keychain"), text: "Aarav" }], { pay: "RAZORPAY", coupon: ["WELCOME10", 69] });
  await mkOrder(demo, home, "DELIVERED", 20, [{ p: bySlug("envelope-sling"), color: "Baby Pink", text: "Riya", charm: 36 }], { giftWrap: true, msg: "Happy birthday Riya! Love, Aarav", wallet: 50 });
  await mkOrder(demo, home, "CANCELLED", 12, [{ p: bySlug("smart-temperature-bottle"), color: "Black", text: "Aarav" }], { pay: "RAZORPAY" });
  await mkOrder(demo, home, "SHIPPED", 3, [{ p: bySlug("croco-texture"), color: "Black", text: "Papa", charm: 13 }, { p: bySlug("gold-flake-pen"), text: "Papa" }]);
  await mkOrder(demo, { line1: "Tower C, 5th floor, DLF Cyber City", city: "Gurugram", state: "Haryana", pincode: "122002" }, "OUT_FOR_DELIVERY", 2, [{ p: bySlug("tumbler-890"), text: "Aarav S." }], { pay: "RAZORPAY" });
  await mkOrder(demo, home, "PACKED", 1, [{ p: bySlug("couple-name-wallet"), color: "Green", text: "Aarav ❤ Riya", charm: 57 }, { p: bySlug("couple-name-heart"), text: "Aarav ❤ Riya" }], { giftWrap: true, msg: "Happy anniversary!" });
  await mkOrder(demo, home, "PLACED", 0, [{ p: bySlug("custom-name-printed-t-shirt"), text: "AARAV", font: "Bebas Neue" }]);

  // Other customers: ~40 orders spread over the last 30 days for the dashboard & reports
  const statuses = ["DELIVERED", "DELIVERED", "DELIVERED", "DELIVERED", "SHIPPED", "CONFIRMED", "PACKED", "CANCELLED", "OUT_FOR_DELIVERY", "PLACED"];
  const buyable = created.filter((p) => p.variants.some((v) => v.stock > 0));
  for (let k = 0; k < 40; k++) {
    const c = customers[k % customers.length];
    const a = await db.address.findFirstOrThrow({ where: { userId: c.id } });
    const daysAgo = Math.floor((k * 29) / 40) + (k % 3 === 0 ? 0 : 1);
    const st = daysAgo <= 1 ? pick(["PLACED", "CONFIRMED", "PACKED"]) : daysAgo <= 4 ? pick(["SHIPPED", "OUT_FOR_DELIVERY", "PACKED"]) : pick(statuses);
    const n = 1 + Math.floor(rnd() * 2);
    const items: Line[] = Array.from({ length: n }, () => {
      const p = pick(buyable);
      return { p, qty: rnd() > 0.85 ? 2 : 1, text: p.customizable ? c.name.split(" ")[0] : undefined, charm: p.customization.includes('"charm"') && rnd() > 0.4 ? 1 + Math.floor(rnd() * 64) : undefined };
    });
    await mkOrder(c, { line1: a.line1, city: a.city, state: a.state, pincode: a.pincode }, st, daysAgo, items, k % 5 === 0 ? { coupon: ["FLAT100", 100] } : {});
  }

  console.log("Wishlist, enquiries, newsletter, content…");
  for (const frag of ["premium-croco-embossed", "flap-sling", "corporate-welcome-kit", "led-heart-photo-frame"]) await db.wishlistItem.create({ data: { userId: demo.id, productId: bySlug(frag).id } });
  await db.enquiry.createMany({ data: [
    { type: "BULK", productId: bySlug("corporate-welcome-kit").id, name: "Neha Kapoor", phone: "9811122233", email: "neha@acmetech.in", quantity: 120, message: "Need 120 welcome kits with our logo for new joiners in January. Please share best price and timeline.", status: "NEW", details: "Product: Corporate Welcome Kit · Qty 120" },
    { type: "BULK", productId: bySlug("leather-keychain").id, name: "Rahul Mehta", phone: "9898989898", email: "rahul@weddingco.in", quantity: 300, message: "300 leather keychains with couple names for a wedding return gift.", status: "CONTACTED", adminNote: "Quoted ₹129/pc, sample sent on WhatsApp" },
    { type: "PRODUCT", productId: bySlug("envelope-sling").id, name: "Sana Ali", phone: "9001122334", message: "Is the baby pink sling available with a gold chain strap?", status: "CONVERTED", adminNote: "Ordered with custom chain" },
    { type: "GENERAL", name: "Imran Shaikh", phone: "9123498765", email: "imran@example.com", message: "Do you deliver to Port Blair? How many days?", status: "NEW" },
    { type: "PRODUCT", productId: bySlug("men-s-leather-wallet").id, name: "Deepak Yadav", phone: "9555512345", message: "Can I get two charms on the same wallet?", status: "CLOSED", adminNote: "Suggested the Extra charm add-on" },
  ] });
  await db.newsletterSubscriber.createMany({ data: ["priya@example.com", "rohit@example.com", "sneha@example.com", "karan@example.com", "giftlover@example.com", "office@acmetech.in"].map((email, i) => ({ email, createdAt: new Date(Date.now() - i * 4 * DAY) })) });
  await db.page.createMany({ data: DEFAULT_PAGES });
  await db.setting.createMany({ data: [
    { key: "announcement", value: "Free shipping above ₹499 · Use WELCOME10 for 10% off your first order" },
    { key: "email", value: "support@swipecart.in" },
    { key: "phone", value: "+91 70117 04898" },
    { key: "whatsapp", value: "917011704898" },
    { key: "address", value: "Delhi NCR, India" },
    { key: "instagram", value: "https://www.instagram.com/swipecart.in" },
    { key: "facebook", value: "https://www.facebook.com/people/swipecart/61557251518760/" },
    { key: "supportHours", value: "Mon–Sat, 10am–7pm" },
  ] });

  console.log("Creating 30 days of sample traffic…");
  const paths = ["/", "/", "/", "/shop", "/category/wallets", "/category/women", "/category/keychains", "/category/bottles-mugs", "/category/gift-sets", "/cart", "/checkout", "/track",
    ...created.filter((p) => p.isFeatured).map((p) => `/product/${p.slug}`)];
  const refs = [null, null, "https://www.google.com/", "https://www.instagram.com/", "https://www.instagram.com/", "https://www.facebook.com/", "https://wa.me/"];
  const devices = ["mobile", "mobile", "mobile", "desktop", "tablet"];
  for (let d = 29; d >= 0; d--) {
    const visitors = 30 + Math.floor(rnd() * 40) + (29 - d);
    for (let v = 0; v < visitors; v++) {
      const at = new Date(Date.now() - d * DAY - rnd() * 20 * 3600e3);
      const views = 1 + Math.floor(rnd() * 5);
      await db.visitor.create({ data: {
        id: `seed-${d}-${v}`, firstSeen: at, lastSeen: new Date(at.getTime() + views * 40e3),
        device: pick(devices), browser: rnd() > 0.3 ? "Chrome" : "Safari", referrer: pick(refs),
        views: { create: Array.from({ length: views }, (_, k) => ({ path: pick(paths), createdAt: new Date(at.getTime() + k * 40e3) })) },
      } });
    }
  }

  console.log("✔ Demo data ready");
  console.log(`  ${created.length} products · ${customers.length + 1} customers · ${orderSeq - 1} orders`);
  console.log("  Admin:    admin@swipecart.in / admin123  →  /admin/login");
  console.log("  Customer: demo@swipecart.in / demo123    →  /login (has orders in every status)");
}

main().finally(() => db.$disconnect());
