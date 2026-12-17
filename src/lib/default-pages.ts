// Default content for the CMS pages (Admin → Pages). Used by the database seed and
// as a fallback before pages exist in the database.
// Content format: a line starting with "## " begins a new section.
const PAGES: Record<string, { title: string; body: [string, string][] }> = {
  about: { title: "About Swipecart", body: [["Our story", "Swipecart makes personalised gifts and custom apparel that people actually love to receive. Every product is printed to order in our studio and quality-checked by hand."], ["What we do", "Custom t-shirts, hoodies, photo mugs, frames, cushions, keychains, bottles, phone cases and corporate gift hampers — delivered across India."]] },
  contact: { title: "Contact us", body: [["Customer support", "Email: support@swipecart.in\nWhatsApp / phone: see the WhatsApp button\nMon–Sat, 10am–7pm"], ["Bulk & corporate orders", "Email corporate@swipecart.in with quantity, product and logo for a custom quote within 24 hours."]] },
  faq: { title: "Frequently asked questions", body: [
    ["How long does delivery take?", "Ready-made items ship within 24 hours. Personalised items take 1–2 extra days for printing. Delivery is 2–7 days depending on your pincode — check the exact date on any product page."],
    ["Can I see my design before ordering?", "Yes. Every customisable product shows a live preview with your text, font, colour and photo before you add it to cart."],
    ["What photo quality should I upload?", "Use a clear JPG/PNG/WEBP of at least 1000×1000 px for the best print. Maximum file size is 10 MB — larger photos are fine, we keep full print quality."],
    ["Is Cash on Delivery available?", "COD is available on most pincodes for a small handling fee. Enter your pincode on the product or checkout page to confirm."],
    ["How do I track my order?", "Go to Track Order and enter your order number and phone number, or open the order from My Orders."],
    ["Can I cancel or return?", "Orders can be cancelled until they are shipped. Non-personalised items can be returned within 7 days of delivery. Personalised items are replaced free if damaged or misprinted."]] },
  shipping: { title: "Shipping policy", body: [["Charges", "Free shipping on orders above ₹499 (after discounts). A ₹49 fee applies below that. COD orders carry a ₹29 handling fee."], ["Timelines", "Metro cities: 2–4 days. Rest of India: 4–7 days. North-East and islands may take longer."]] },
  privacy: { title: "Privacy policy", body: [["Data we collect", "Name, contact details, addresses and order history to fulfil your orders. Uploaded photos are used only to print your product."], ["Payments", "Card and UPI details are handled by our payment partner (Razorpay) and never stored on our servers."]] },
  terms: { title: "Terms of service", body: [["Orders", "By placing an order you confirm that you own the rights to any images or text you upload for personalisation."], ["Pricing", "Prices are in INR and inclusive of GST. We reserve the right to cancel orders with pricing errors and issue a full refund."]] },
};


const ORDER = ["about", "contact", "faq", "shipping", "returns", "privacy", "terms"];
export const DEFAULT_PAGES = Object.entries(PAGES).map(([slug, p]) => ({
  slug, title: p.title,
  content: p.body.map(([h, t]) => `## ${h}\n${t}`).join("\n\n"),
  sortOrder: ORDER.indexOf(slug),
}));

/** Splits stored page content into [heading, text] sections. */
export function parseSections(content: string): [string, string][] {
  const out: [string, string][] = [];
  for (const chunk of content.split(/^## /m)) {
    const t = chunk.trim();
    if (!t) continue;
    const nl = t.indexOf("\n");
    out.push(nl === -1 ? [t, ""] : [t.slice(0, nl).trim(), t.slice(nl + 1).trim()]);
  }
  if (!content.trimStart().startsWith("## ") && out.length) out[0] = ["", content.split(/^## /m)[0].trim()];
  return out;
}
