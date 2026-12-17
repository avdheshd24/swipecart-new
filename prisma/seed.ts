import { PrismaClient, type Prisma } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();

const COLORS: Record<string, string> = {
  White: "#ffffff", Black: "#18181b", Navy: "#1e3a8a", Red: "#dc2626", Maroon: "#7f1d1d",
  "Bottle Green": "#166534", Mustard: "#ca8a04", Lavender: "#c4b5fd", Pink: "#f9a8d4",
  Grey: "#9ca3af", "Sky Blue": "#7dd3fc", Beige: "#e7d7b8", Walnut: "#78350f", Gold: "#d4a017",
  Silver: "#c0c0c0", Teal: "#0f766e", Orange: "#f97316", Purple: "#7e22ce", Mint: "#a7f3d0",
};
const APPAREL_SIZES = ["S", "M", "L", "XL", "XXL"];

const TEXT_CFG = (label = "Name / text", max = 20, photo = true, extra = 0) => JSON.stringify({
  text: { enabled: true, label, maxLength: max, fonts: ["Poppins", "Pacifico", "Playfair Display", "Bebas Neue", "Dancing Script"], colors: ["#18181b", "#ffffff", "#dc2626", "#d4a017", "#1e3a8a", "#ec4899"] },
  photo: { enabled: photo, label: "Upload your photo" },
  extraPrice: extra, giftWrap: true, giftMessage: true,
});

type P = {
  name: string; cat: string; price: number; mrp: number; mockup: string; colors: string[];
  sizes?: string[]; desc: string; brand?: string; custom?: string | null; featured?: boolean;
  tags: string; highlights: string[]; specs: Record<string, string>; xxlDelta?: number;
};

const products: P[] = [
  // Men apparel
  { name: "Custom Name Printed Cotton T-Shirt", cat: "men-tshirts", price: 499, mrp: 999, mockup: "tshirt", colors: ["White", "Black", "Navy", "Red", "Bottle Green", "Mustard"], sizes: APPAREL_SIZES, xxlDelta: 50,
    desc: "Premium 180 GSM bio-washed cotton tee printed with your name, quote or photo. Vibrant DTF print that survives 50+ washes.", custom: TEXT_CFG("Name / quote", 24, true, 0), featured: true,
    tags: "birthday,friendship,bestseller", highlights: ["100% combed cotton, 180 GSM", "DTF print — no cracking or fading", "Regular fit, ribbed round neck", "Free name personalisation"],
    specs: { Fabric: "100% Cotton", Fit: "Regular", Neck: "Round neck", Sleeve: "Half sleeve", Wash: "Machine wash cold, inside out", "Country of origin": "India" } },
  { name: "Oversized Drop-Shoulder Tee", cat: "men-tshirts", price: 649, mrp: 1299, mockup: "tshirt", colors: ["Black", "Beige", "Lavender", "Grey"], sizes: APPAREL_SIZES,
    desc: "Streetwear oversized tee with dropped shoulders and a heavy 220 GSM hand-feel. Add your own back print.", custom: TEXT_CFG("Back print text", 18, true, 49), featured: true,
    tags: "trending", highlights: ["220 GSM heavyweight cotton", "Oversized drop-shoulder fit", "Pre-shrunk"], specs: { Fabric: "100% Cotton", Fit: "Oversized", Neck: "Round neck", "Country of origin": "India" } },
  { name: "Classic Pullover Hoodie", cat: "men-hoodies", price: 999, mrp: 1999, mockup: "hoodie", colors: ["Black", "Navy", "Grey", "Maroon"], sizes: APPAREL_SIZES, xxlDelta: 100,
    desc: "Fleece-lined 320 GSM hoodie with kangaroo pocket. Personalise with your name or squad logo.", custom: TEXT_CFG("Chest print", 16, true, 0), featured: true,
    tags: "winter,bestseller", highlights: ["320 GSM brushed fleece", "Kangaroo pocket & drawstring hood", "Ribbed cuffs"], specs: { Fabric: "Cotton-poly fleece", Fit: "Regular", "Country of origin": "India" } },
  { name: "Embroidered Baseball Cap", cat: "men-caps", price: 399, mrp: 799, mockup: "cap", colors: ["Black", "White", "Navy", "Beige"],
    desc: "Six-panel cotton twill cap with adjustable strap. Add initials embroidered on the front.", custom: TEXT_CFG("Initials (max 6)", 6, false, 49),
    tags: "summer", highlights: ["Cotton twill", "Adjustable metal buckle", "Embroidered personalisation"], specs: { Material: "Cotton twill", Size: "Free size (adjustable)" } },
  { name: "Plain Polo T-Shirt", cat: "men-tshirts", price: 599, mrp: 1099, mockup: "tshirt", colors: ["White", "Black", "Navy", "Teal"], sizes: APPAREL_SIZES, custom: null,
    desc: "Smart-casual pique polo for office Fridays and weekends.", tags: "office", highlights: ["Pique cotton", "Two-button placket"], specs: { Fabric: "Cotton pique", Fit: "Slim" } },
  // Women
  { name: "Women's Personalised Crop Tee", cat: "women-tshirts", price: 449, mrp: 899, mockup: "tshirt", colors: ["White", "Pink", "Lavender", "Mint", "Black"], sizes: ["XS", "S", "M", "L", "XL"],
    desc: "Soft cotton crop tee — add a name, date or cute doodle.", custom: TEXT_CFG("Name / message", 20, true, 0), featured: true,
    tags: "birthday,valentine", highlights: ["Soft cotton-spandex", "Cropped fit"], specs: { Fabric: "95% Cotton, 5% Spandex", Fit: "Crop" } },
  { name: "Women's Zip Hoodie", cat: "women-hoodies", price: 1099, mrp: 2199, mockup: "hoodie", colors: ["Lavender", "Pink", "Black", "Beige"], sizes: ["XS", "S", "M", "L", "XL"],
    desc: "Cosy fleece hoodie with a sleeve-print option.", custom: TEXT_CFG("Print text", 16, true, 0), tags: "winter",
    highlights: ["Brushed fleece", "Full zip"], specs: { Fabric: "Cotton-poly fleece" } },
  { name: "Canvas Tote Bag with Name", cat: "women-bags", price: 349, mrp: 699, mockup: "tote", colors: ["Beige", "Black", "White"],
    desc: "12 oz heavy canvas tote — perfect gifting for teachers, bridesmaids and friends.", custom: TEXT_CFG("Name / quote", 22, true, 0), featured: true,
    tags: "gift,teacher,wedding", highlights: ["12 oz canvas", "Holds up to 10 kg", "Inner pocket"], specs: { Material: "Canvas", Dimensions: "38 × 42 cm" } },
  // Gifts
  { name: "Magic Photo Mug (11 oz)", cat: "gift-mugs", price: 299, mrp: 599, mockup: "mug", colors: ["White", "Black", "Red", "Pink"],
    desc: "Ceramic 11 oz mug printed with your photo and a message. Dishwasher and microwave safe.", custom: TEXT_CFG("Message", 30, true, 0), featured: true,
    tags: "birthday,anniversary,valentine,bestseller,corporate", highlights: ["AAA grade ceramic", "Microwave & dishwasher safe", "Full wrap print"], specs: { Material: "Ceramic", Capacity: "330 ml" } },
  { name: "Couple Mug Set of 2", cat: "gift-mugs", price: 549, mrp: 1099, mockup: "mug", colors: ["White", "Black"],
    desc: "Two matching mugs with your names and anniversary date.", custom: TEXT_CFG("Names & date", 30, true, 0),
    tags: "anniversary,valentine,wedding", highlights: ["Set of 2", "Gift box packing"], specs: { Material: "Ceramic", Capacity: "330 ml each" } },
  { name: "Personalised Photo Cushion (12×12)", cat: "gift-cushions", price: 499, mrp: 999, mockup: "cushion", colors: ["White", "Red", "Pink", "Sky Blue"],
    desc: "Soft satin cushion with filler, printed with your favourite memory.", custom: TEXT_CFG("Caption", 25, true, 0), featured: true,
    tags: "birthday,anniversary,valentine", highlights: ["Satin cover + fibre filler", "Both-side print option", "Zip closure"], specs: { Size: "12 × 12 inch", Material: "Satin" } },
  { name: "Wooden Photo Frame (8×10)", cat: "gift-frames", price: 699, mrp: 1399, mockup: "frame", colors: ["Walnut", "Black", "White", "Gold"],
    desc: "Handcrafted frame with your photo professionally printed and mounted.", custom: TEXT_CFG("Caption under photo", 30, true, 0), featured: true,
    tags: "anniversary,wedding,birthday,bestseller", highlights: ["MDF frame with glass", "Wall-mount & table-top", "Premium matte print"], specs: { Size: "8 × 10 inch", Material: "MDF wood + glass" } },
  { name: "Collage Frame — 6 Photos", cat: "gift-frames", price: 1199, mrp: 2299, mockup: "frame", colors: ["Black", "White", "Walnut"],
    desc: "A beautiful collage of six of your photos.", custom: TEXT_CFG("Title", 24, true, 0),
    tags: "anniversary,friendship", highlights: ["Six photo slots", "12 × 15 inch"], specs: { Size: "12 × 15 inch" } },
  { name: "Photo Keychain (Round)", cat: "gift-keychains", price: 199, mrp: 399, mockup: "keychain", colors: ["Silver", "Gold", "Black"],
    desc: "Acrylic-metal keychain with your photo on one side and a name on the other.", custom: TEXT_CFG("Name", 12, true, 0),
    tags: "friendship,valentine,return-gift", highlights: ["Double-side print", "Rust-proof ring"], specs: { Material: "Metal + acrylic", Diameter: "4 cm" } },
  { name: "Name Engraved Steel Bottle (750 ml)", cat: "gift-bottles", price: 599, mrp: 1199, mockup: "bottle", colors: ["Black", "White", "Silver", "Navy", "Pink"],
    desc: "Double-wall vacuum bottle that keeps drinks hot 12h / cold 24h. Laser engraved with your name.", custom: TEXT_CFG("Name to engrave", 14, false, 0), featured: true,
    tags: "corporate,birthday,fitness", highlights: ["Vacuum insulated", "Leak-proof lid", "Laser engraving"], specs: { Material: "SS 304", Capacity: "750 ml" } },
  // Accessories
  { name: "Custom Photo Phone Case", cat: "acc-phone-cases", price: 349, mrp: 799, mockup: "phonecase", colors: ["Black", "White", "Lavender", "Mint"], sizes: ["iPhone 15", "iPhone 16", "Galaxy S24", "OnePlus 12", "Pixel 9"],
    desc: "Hard-shell case with your photo, raised edges for camera protection. Pick your phone model as the size.", custom: TEXT_CFG("Name on case", 14, true, 0), featured: true,
    tags: "birthday,bestseller", highlights: ["Scratch-resistant UV print", "Raised camera lip", "Wireless charging compatible"], specs: { Material: "Polycarbonate" } },
  { name: "Sipper Bottle for Kids", cat: "acc-bottles", price: 399, mrp: 699, mockup: "bottle", colors: ["Sky Blue", "Pink", "Mint", "Orange"],
    desc: "BPA-free sipper with your child's name — perfect for school.", custom: TEXT_CFG("Child's name", 12, false, 0),
    tags: "kids,return-gift", highlights: ["BPA-free", "Spill-proof straw"], specs: { Capacity: "500 ml" } },
  { name: "Everyday Laptop Tote", cat: "acc-bags", price: 899, mrp: 1599, mockup: "tote", colors: ["Black", "Navy", "Beige"], custom: null,
    desc: "Water-resistant tote with padded 15.6\" laptop sleeve.", tags: "office", highlights: ["Water resistant", "Padded sleeve"], specs: { Fits: "Up to 15.6 inch" } },
  // Corporate
  { name: "Corporate Gift Combo (Bottle + Mug + Diary)", cat: "corporate", price: 1499, mrp: 2499, mockup: "bottle", colors: ["Black", "Navy"],
    desc: "Branded combo for employees and clients. Add your company name or logo.", custom: TEXT_CFG("Company / employee name", 30, true, 0),
    tags: "corporate,diwali", highlights: ["Logo printing", "Bulk pricing on request", "Premium gift box"], specs: { Contents: "Bottle, mug, A5 diary" } },
  { name: "Team T-Shirt (Logo Print)", cat: "corporate", price: 449, mrp: 799, mockup: "tshirt", colors: ["White", "Black", "Navy", "Red", "Orange", "Purple"], sizes: APPAREL_SIZES,
    desc: "Print your team's logo and names for events, offsites and college fests.", custom: TEXT_CFG("Team / name", 20, true, 0),
    tags: "corporate,event", highlights: ["Bulk discounts", "Logo upload"], specs: { Fabric: "100% Cotton" } },
];

import { DEFAULT_PAGES } from "../src/lib/default-pages";

async function main() {
  console.log("Resetting data…");
  for (const m of ["pageView", "visitor", "enquiry", "walletTransaction", "orderEvent", "orderItem", "order", "review", "wishlistItem", "variant", "addOn", "product", "category", "address", "coupon", "banner", "user", "newsletterSubscriber", "page", "setting"] as const) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (db[m] as any).deleteMany();
  }

  const tree = [
    { name: "Personalised Gifts", slug: "gifts", icon: "Gift", children: [
      ["Photo Mugs", "gift-mugs"], ["Cushions", "gift-cushions"], ["Photo Frames", "gift-frames"], ["Keychains", "gift-keychains"], ["Bottles", "gift-bottles"]] },
    { name: "Men", slug: "men", icon: "Shirt", children: [["T-Shirts", "men-tshirts"], ["Hoodies", "men-hoodies"], ["Caps", "men-caps"]] },
    { name: "Women", slug: "women", icon: "Sparkles", children: [["T-Shirts", "women-tshirts"], ["Hoodies", "women-hoodies"], ["Bags", "women-bags"]] },
    { name: "Accessories", slug: "accessories", icon: "Smartphone", children: [["Phone Cases", "acc-phone-cases"], ["Bottles & Sippers", "acc-bottles"], ["Bags", "acc-bags"]] },
    { name: "Corporate Gifting", slug: "corporate", icon: "Briefcase", children: [] as string[][] },
  ];
  const catId: Record<string, string> = {};
  let order = 0;
  for (const t of tree) {
    const parent = await db.category.create({ data: { name: t.name, slug: t.slug, icon: t.icon, sortOrder: order++, description: `Shop ${t.name} at Swipecart` } });
    catId[t.slug] = parent.id;
    for (const [name, slug] of t.children) {
      const c = await db.category.create({ data: { name, slug, parentId: parent.id, sortOrder: order++ } });
      catId[slug] = c.id;
    }
  }

  console.log("Creating products…");
  const created: Prisma.ProductGetPayload<{ include: { variants: true } }>[] = [];
  for (const [i, p] of products.entries()) {
    const slug = p.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const rating = Math.round((3.8 + ((i * 37) % 12) / 10) * 10) / 10;
    const prod = await db.product.create({
      data: {
        name: p.name, slug, description: p.desc, brand: p.brand ?? "Swipecart", price: p.price, mrp: p.mrp,
        mockup: p.mockup, categoryId: catId[p.cat], isFeatured: !!p.featured, tags: p.tags,
        customizable: !!p.custom, customization: p.custom ?? "{}",
        highlights: JSON.stringify(p.highlights), specs: JSON.stringify(p.specs),
        rating: Math.min(rating, 4.9), reviewCount: 0, soldCount: 50 + ((i * 131) % 900),
        // first 6 products are "new arrivals" (added in the last week), the rest are older
        createdAt: new Date(Date.now() - (i < 6 ? i + 1 : 45 + i * 3) * 864e5),
        variants: {
          create: p.colors.flatMap((color) =>
            (p.sizes ?? [null]).map((size) => ({
              sku: `SC-${String(i + 1).padStart(3, "0")}-${color.replace(/\s/g, "").slice(0, 4).toUpperCase()}${size ? "-" + size.replace(/\s/g, "") : ""}`,
              color, colorHex: COLORS[color], size,
              stock: (i + color.length + (size?.length ?? 0)) % 9 === 0 ? 0 : 5 + ((i * 7 + color.length * 3) % 40),
              priceDelta: size === "XXL" ? p.xxlDelta ?? 0 : 0,
            })),
          ),
        },
      },
      include: { variants: true },
    });
    created.push(prod);
  }

  console.log("Creating users…");
  const admin = await db.user.create({ data: { name: "Store Admin", email: "admin@swipecart.in", phone: "9999999999", role: "ADMIN", referralCode: "ADMIN01", password: await bcrypt.hash("admin123", 10) } });
  const demo = await db.user.create({
    data: {
      name: "Aarav Sharma", email: "demo@swipecart.in", phone: "9876543210", password: await bcrypt.hash("demo123", 10), referralCode: "AARAV100", walletBalance: 150,
      walletTx: { create: [{ amount: 150, type: "REFERRAL_BONUS", note: "Priya Verma placed her first order" }] },
      addresses: { create: [
        { label: "Home", fullName: "Aarav Sharma", phone: "9876543210", line1: "B-42, Lajpat Nagar II", landmark: "Near Central Market", city: "New Delhi", state: "Delhi", pincode: "110024", isDefault: true },
        { label: "Work", fullName: "Aarav Sharma", phone: "9876543210", line1: "Tower C, DLF Cyber City", city: "Gurugram", state: "Haryana", pincode: "122002" },
      ] },
    },
  });
  void admin;

  console.log("Creating reviews…");
  const reviewers = await Promise.all(["Priya", "Rohit", "Sneha", "Karan"].map(async (n, i) =>
    db.user.create({ data: { name: `${n} ${["Verma", "Gupta", "Iyer", "Singh"][i]}`, email: `${n.toLowerCase()}@example.com`, password: await bcrypt.hash("password", 10), referralCode: `${n.toUpperCase()}${i}7`, referredById: i < 2 ? demo.id : null } })));
  const comments = [
    [5, "Loved it!", "Print quality is excellent and delivery was on time. My sister loved the gift."],
    [4, "Good quality", "Fabric feels premium. Colour is exactly as shown."],
    [5, "Perfect gift", "Customisation came out exactly like the preview. Highly recommend."],
    [4, "Value for money", "Nice packaging, slightly delayed but worth it."],
  ] as const;
  for (const p of created.slice(0, 12)) {
    const n = 2 + (p.name.length % 3);
    let sum = 0;
    for (let k = 0; k < n; k++) {
      const [rating, title, comment] = comments[(k + p.name.length) % comments.length];
      sum += rating;
      await db.review.create({ data: { productId: p.id, userId: reviewers[k].id, rating, title, comment } });
    }
    await db.product.update({ where: { id: p.id }, data: { rating: Math.round((sum / n) * 10) / 10, reviewCount: n } });
  }

  console.log("Creating coupons…");
  const in90 = new Date(Date.now() + 90 * 864e5);
  await db.coupon.createMany({ data: [
    { code: "WELCOME10", description: "10% off on your first order (max ₹200)", type: "PERCENT", value: 10, maxDiscount: 200, firstOrder: true, expiresAt: in90 },
    { code: "FLAT100", description: "Flat ₹100 off on orders above ₹999", type: "FLAT", value: 100, minOrder: 999, perUser: 3, expiresAt: in90 },
    { code: "GIFT20", description: "20% off on gifts above ₹1499 (max ₹500)", type: "PERCENT", value: 20, minOrder: 1499, maxDiscount: 500, perUser: 2, expiresAt: in90 },
    { code: "FREESHIP", description: "Free shipping on any order", type: "FREESHIP", value: 0, perUser: 5, expiresAt: in90 },
    { code: "DIWALI50", description: "Expired festive offer", type: "PERCENT", value: 50, expiresAt: new Date(Date.now() - 864e5) },
  ] });


  console.log("Creating add-ons, banners, enquiries…");
  const gifts = created.filter((p) => p.customizable);
  await db.addOn.create({ data: { name: "Premium gift box", description: "Rigid box with ribbon & tissue", price: 99, applyToAll: true, sortOrder: 1 } });
  await db.addOn.create({ data: { name: "Greeting card", description: "Printed card with your gift message", price: 49, applyToAll: true, sortOrder: 2 } });
  await db.addOn.create({ data: { name: "Ferrero Rocher (3 pcs)", description: "Chocolates packed with your gift", price: 199, sortOrder: 3, products: { connect: gifts.map((p) => ({ id: p.id })) } } });
  await db.addOn.create({ data: { name: "Express printing (24h)", description: "Jump the queue — printed within 24 hours", price: 79, sortOrder: 4, products: { connect: gifts.map((p) => ({ id: p.id })) } } });
  await db.addOn.create({ data: { name: "Fairy light string", description: "Warm LED lights to decorate frames & cushions", price: 149, sortOrder: 5, products: { connect: created.filter((p) => ["frame", "cushion"].includes(p.mockup ?? "")).map((p) => ({ id: p.id })) } } });

  await db.banner.createMany({ data: [
    { title: "Your name. Your tee.", subtitle: "Custom printed t-shirts & hoodies from ₹449 — preview before you buy", image: "/images/banners/custom-tees.webp", link: "/category/men", ctaText: "Design yours", sortOrder: 1 },
    { title: "Gifts that say it all", subtitle: "Photo mugs, cushions & frames — made with love, delivered fast", image: "/images/banners/photo-gifts.webp", link: "/category/gifts", ctaText: "Shop gifts", sortOrder: 2 },
    { title: "Corporate gifting", subtitle: "Bulk orders with your logo. Get a quote within 24 hours.", image: "/images/banners/corporate.webp", link: "/enquiry?type=BULK", ctaText: "Get a quote", sortOrder: 3 },
  ] });

  await db.enquiry.createMany({ data: [
    { type: "BULK", productId: created[19].id, name: "Neha Kapoor", phone: "9811122233", email: "neha@acme.in", quantity: 120, message: "Need 120 team t-shirts with logo for our offsite on 10 Jan. Sizes mixed.", status: "NEW" },
    { type: "PRODUCT", productId: created[11].id, name: "Rahul Mehta", phone: "9898989898", message: "Can you make the frame in 12x18 size?", status: "CONTACTED", adminNote: "Quoted ₹1,299 on WhatsApp" },
    { type: "GENERAL", name: "Sana Ali", phone: "9001122334", email: "sana@example.com", message: "Do you deliver to Port Blair?", status: "CLOSED" },
  ] });

  console.log("Creating 30 days of sample traffic…");
  const paths = ["/", "/", "/", "/shop", "/category/gifts", "/category/men", "/category/women", "/compare", "/cart", "/checkout", "/track",
    ...created.slice(0, 10).map((p) => `/product/${p.slug}`)];
  const refs = [null, null, "https://www.google.com/", "https://www.instagram.com/", "https://www.facebook.com/", "https://wa.me/"];
  const devices = ["mobile", "mobile", "mobile", "desktop", "tablet"];
  let seedN = 7;
  const rnd = () => ((seedN = (seedN * 9301 + 49297) % 233280) / 233280);
  for (let d = 29; d >= 0; d--) {
    const visitors = 25 + Math.floor(rnd() * 40) + (29 - d);
    for (let v = 0; v < visitors; v++) {
      const at = new Date(Date.now() - d * 864e5 - rnd() * 20 * 3600e3);
      const views = 1 + Math.floor(rnd() * 5);
      await db.visitor.create({ data: {
        id: `seed-${d}-${v}`, firstSeen: at, lastSeen: new Date(at.getTime() + views * 40e3),
        device: devices[Math.floor(rnd() * devices.length)], browser: rnd() > 0.3 ? "Chrome" : "Safari", referrer: refs[Math.floor(rnd() * refs.length)],
        views: { create: Array.from({ length: views }, (_, k) => ({ path: paths[Math.floor(rnd() * paths.length)], createdAt: new Date(at.getTime() + k * 40e3) })) },
      } });
    }
  }

  console.log("Creating demo orders…");
  const mkOrder = async (num: string, status: string, daysAgo: number, items: { p: (typeof created)[number]; qty: number; text?: string }[], steps: [string, string, string?][]) => {
    const placed = new Date(Date.now() - daysAgo * 864e5);
    const lines = items.map(({ p, qty, text }) => {
      const v = p.variants.find((x) => x.stock > 0)!;
      return { productId: p.id, variantId: v.id, name: p.name, image: `/api/mockup/${p.mockup}?c=${v.colorHex!.slice(1)}`, color: v.color, size: v.size, quantity: qty, unitPrice: p.price + v.priceDelta,
        customization: text ? JSON.stringify({ text, font: "Pacifico", textColor: "#dc2626" }) : null };
    });
    const subtotal = lines.reduce((a, l) => a + l.unitPrice * l.quantity, 0);
    const shipping = subtotal >= 499 ? 0 : 49;
    await db.order.create({ data: {
      orderNumber: num, userId: demo.id, status, paymentMethod: "COD", paymentStatus: status === "DELIVERED" ? "PAID" : "PENDING",
      subtotal, shipping, codFee: 29, total: subtotal + shipping + 29, createdAt: placed,
      address: JSON.stringify({ fullName: "Aarav Sharma", phone: "9876543210", line1: "B-42, Lajpat Nagar II", city: "New Delhi", state: "Delhi", pincode: "110024" }),
      courier: daysAgo > 1 ? "Delhivery" : null, awb: daysAgo > 1 ? "DLV" + num.slice(-8) : null,
      expectedBy: new Date(placed.getTime() + 4 * 864e5),
      items: { create: lines },
      events: { create: steps.map(([s, note, loc], i) => ({ status: s, note, location: loc, createdAt: new Date(placed.getTime() + i * 20 * 3600e3) })) },
    } });
  };
  await mkOrder("SC2612010001", "DELIVERED", 16, [{ p: created[8], qty: 2, text: "Happy Birthday Maa" }, { p: created[11], qty: 1 }], [
    ["PLACED", "Order placed successfully"], ["CONFIRMED", "Seller confirmed your order"], ["PACKED", "Customised & packed", "Okhla, New Delhi"],
    ["SHIPPED", "Shipped via Delhivery", "Okhla Hub"], ["OUT_FOR_DELIVERY", "Out for delivery", "Lajpat Nagar"], ["DELIVERED", "Delivered to Aarav", "New Delhi"]]);
  await mkOrder("SC2612140002", "SHIPPED", 3, [{ p: created[0], qty: 1, text: "AARAV" }], [
    ["PLACED", "Order placed successfully"], ["CONFIRMED", "Seller confirmed your order"], ["PACKED", "Printed & packed", "Okhla, New Delhi"], ["SHIPPED", "In transit", "Gurugram Hub"]]);
  await mkOrder("SC2612160003", "PLACED", 0, [{ p: created[14], qty: 1, text: "Aarav" }], [["PLACED", "Order placed successfully"]]);

  await db.page.createMany({ data: DEFAULT_PAGES });
  await db.newsletterSubscriber.createMany({ data: ["priya.k@example.com", "rahul.m@example.com", "neha.s@example.com"].map((email) => ({ email })) });

  console.log("✔ Seed complete");
  console.log("  Admin: admin@swipecart.in / admin123");
  console.log("  Customer: demo@swipecart.in / demo123");
}

main().finally(() => db.$disconnect());
