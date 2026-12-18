# Swipecart — Personalised Gifts & Custom Apparel Store

Full-stack e-commerce platform for **Swipecart.in**: personalised wallets with name plate & charm, sling bags, keychains, engraved bottles, combos and corporate gifts, with a live design preview, add-ons, referral wallet, enquiries, order tracking, first-party traffic analytics, a PWA and an Android app.

| Layer | Technology |
|---|---|
| Framework | **Next.js 15** (App Router, Server Components, Server Actions, ISR) · **React 19** · **TypeScript** |
| Styling | **Tailwind CSS v4** · self-hosted Montserrat (brand) + Playfair / Dancing Script / Pacifico / Bebas Neue for name previews |
| Database | **Prisma ORM** with migrations — SQLite locally, PostgreSQL/MySQL in production |
| Auth | Signed JWT in an httpOnly cookie (jose) + bcrypt password hashes |
| Images | **sharp** (uploads → WebP, EXIF stripped) + `next/image` (AVIF/WebP, responsive `srcset`) |
| Payments | **Razorpay** (UPI / cards / netbanking) + Cash on Delivery + wallet |
| State | Zustand (cart, compare, recently viewed — persisted in the browser) |
| PWA / App | Web manifest + service worker · **Capacitor 7** Android app (APK via GitHub Actions) |

Lighthouse (production build, localhost): **Performance 90–100 · Accessibility 100 · Best practices 100 · SEO 100**. Scores were measured on home, category, shop and product pages, mobile and desktop.

### Screenshots (demo data)

| Home | Product (name plate + charm) | My orders (demo account) |
|---|---|---|
| ![Home](docs/screenshots/home-top.jpg) | ![Product](docs/screenshots/pdp.jpg) | ![Orders](docs/screenshots/account-orders.jpg) |
| **Admin dashboard** | **Category** | |
| ![Admin](docs/screenshots/admin.jpg) | ![Category](docs/screenshots/category.jpg) | |

**Phone (app-style UI — the same screens run inside the Android app)**

| Home | Categories | Product | Filters | Account | Order tracking |
|---|---|---|---|---|---|
| ![](docs/screenshots/app-home.jpg) | ![](docs/screenshots/app-categories.jpg) | ![](docs/screenshots/app-product.jpg) | ![](docs/screenshots/app-filters.jpg) | ![](docs/screenshots/app-account.jpg) | ![](docs/screenshots/app-order.jpg) |

---

## 1. Local setup (5 minutes)

Requirements: **Node.js 20+** (22 recommended) and npm.

```bash
git clone https://github.com/avdheshd24/swipecart-new.git
cd swipecart-new
npm install        # also creates .env (with a random AUTH_SECRET) if it's missing
npm run dev        # first run creates the database + demo data → http://localhost:3000
```

`.env` and the SQLite database are created automatically on first run, so there is no manual step. To start over with fresh demo data, run `npm run db:reset`.

> Seeing **"Environment variable not found: DATABASE_URL"**? You are on an older copy without the auto-setup. Run `copy .env.example .env` (Windows) or `cp .env.example .env` (Mac/Linux), then `npm run setup`.

Demo logins:

| Role | Email | Password |
|---|---|---|
| Admin | admin@swipecart.in | admin123 |
| Customer — 7 orders in every status (placed → delivered, cancelled), wishlist, wallet ₹250, referral code `AARAV100` | demo@swipecart.in | demo123 |

Coupons to try: `WELCOME10`, `FLAT100` (min ₹999), `COMBO20` (min ₹1499), `FREESHIP`.

**Demo data** (`npm run db:seed`, also added automatically when the catalogue is empty): 41 real Swipecart products with per-colour photos, 16 categories, 13 customers, ~47 orders over 30 days, reviews, testimonials, banners, add-ons, coupons, enquiries, newsletter and 30 days of traffic. Everything can be edited or deleted from `/admin`.

### Database commands

| Command | What it does |
|---|---|
| `npm run setup` | Apply migrations, generate client, seed demo data (first-time setup) |
| `npm run db:deploy` | Apply pending migrations only (use on production servers) |
| `npm run db:migrate` | After you edit `prisma/schema.prisma`: creates a new migration and applies it |
| `npm run db:seed` | Re-load demo data (**wipes existing data**) |
| `npm run db:reset` | Drop the DB, re-run every migration and seed |
| `npm run db:studio` | Visual database browser at http://localhost:5555 |

### Switching to PostgreSQL (recommended for production)

1. In `prisma/schema.prisma`, change `provider = "sqlite"` to `provider = "postgresql"`.
2. Set `DATABASE_URL="postgresql://user:pass@host:5432/swipecart"` in `.env`.
3. Delete the `prisma/migrations` folder, then run `npx prisma migrate dev --name init`. This creates a Postgres-flavoured initial migration.
4. Run `npm run db:seed` if you want the demo data.

---

## 2. Features

### Storefront
- Mega menu with category tree, search with suggestions, **Shop by occasion**.
- Home page: admin-managed **banner slider**, New arrivals, Trending, Bestsellers, live coupon strip, bulk-order call-to-action.
- **Listing filters**:
  - Quick filters: New, Customisable, In stock.
  - Category tree with counts.
  - Price: custom range and preset ranges.
  - Discount %, colour swatches, size, occasion tags, brand, rating.
  - Seven sort options.
  - Applied-filter chips and a mobile filter drawer.
  - Filters are reflected in the URL, so filtered pages are shareable.
- Product badges: **New** (auto for products added in the last `NEW_PRODUCT_DAYS`, or set manually), **Customise**, **Bestseller**, **% OFF**, **Out of stock**.
- Product page:
  - Colour and size variants with per-variant stock (fetched live), gallery, pincode delivery-date check, reviews.
  - **Live customiser**: name or text with fonts and colours, plus a photo upload of any size, previewed on the product.
  - **Add-ons**: gift box, greeting card, chocolates, express printing, and more.
  - **Enquire now** pop-up, plus a WhatsApp shortcut.
- **Compare** up to 4 products side by side.
- Wishlist and recently viewed.

### Cart, checkout, payments
- Coupons with min-order, max-discount, first-order-only, usage and expiry rules.
- Free-shipping threshold, COD fee, gift wrap and gift message.
- Address book with "Use my location" (GPS → pincode), and an estimated delivery date by pincode.
- **Wallet**: pay up to `MAX_WALLET_PERCENT`% of an order from the referral wallet.
- Razorpay online payment (signature verified on the server) or Cash on Delivery.
- Prices, stock, coupons, add-ons and wallet amounts are always **re-validated on the server**.

### Orders & tracking
- Order confirmation page, and **public tracking** at `/track` using order number + phone.
- A visual timeline of every status change: Placed → Confirmed → Printing → Shipped → Out for delivery → Delivered.
- Admin can add the courier, AWB and tracking link. The customer sees a **Track on courier website** button, with link templates for Delhivery, Blue Dart, DTDC, Xpressbees, Ecom, Shadowfax, India Post and Shiprocket.
- Customer cancellation before shipping, which restocks items and refunds the wallet amount. Printable invoice.

### Account
- Profile, orders (with tracking and cancel), addresses, wishlist and my enquiries.
- **Refer & earn**:
  - Each user gets a unique code and link.
  - A friend who signs up with it gets `REFEREE_BONUS` in their wallet.
  - The referrer gets `REFERRER_BONUS` when the friend's first order is **delivered**.
  - Wallet history is shown.

### Enquiries
- `/enquiry` page (general and bulk/corporate), plus an enquiry pop-up on every product with the selected options pre-filled.
- Spam protection with a honeypot field and a rate limit per phone number.
- Admin inbox at **Enquiries**, with statuses New / Contacted / Converted / Closed, internal notes, and one-click call, WhatsApp and email.

### Admin backend (`/admin`)
The admin is a **separate backend panel**. It has its own login at `/admin/login` (admin accounts only), a sidebar, a top bar with global search and a live-visitor counter, and it works on mobile. It does not use the store's header, footer, cart or visitor tracking. The sidebar shows badges for new orders, new enquiries, hidden reviews and low stock.

| Section | What you manage |
|---|---|
| **Dashboard** | Revenue, orders to process, live and today's visitors, new enquiries, 14-day sales chart, recent orders, low-stock alerts |
| **Traffic analytics** | Live visitors and the pages they are on, today vs yesterday, daily history for 7/14/30/90 days (click a day to see its top pages), sources, devices, browsers, busiest hours |
| **Orders & tracking** | Filter by status; search by order #, name, phone, email or AWB. Update the status (timeline shown to the customer), courier, AWB and tracking link, and location notes. See customer photos and personalisation to print, and add-ons to pack. Invoice. **CSV export** |
| **Enquiries** | Inbox with statuses, notes, one-click call, WhatsApp and email, CSV export |
| **Customers** | List, CSV export, and a **customer profile page**: orders, lifetime value, wallet history and adjustment, referrals, addresses, wishlist, enquiries, edit profile, make admin |
| **Reviews** | Approve or hide, reply publicly, delete. Product ratings recalculate automatically |
| **Products** | Create and edit products, drag-and-drop images, variants and stock, customisation options, New flag, add-ons, SEO |
| **Inventory** | Low-stock and out-of-stock lists; edit the stock of every size/colour on one screen |
| **Categories / Add-ons / Coupons / Home banners** | Full create, edit and delete |
| **Referrals & wallet** | Programme stats, wallet liability, every wallet transaction, top referrers |
| **Newsletter** | Subscribers, CSV export |
| **Pages & policies** | Edit About, Contact, FAQ, Shipping, Privacy and Terms, or add new pages, with a live preview. Footer links update automatically |
| **Settings** | Announcement bar; shipping fee and free-shipping threshold; gift wrap fee; return days; turn COD and online payment on/off; COD fee, COD limit and COD-blocked pincodes; referral bonuses and wallet %; phone, WhatsApp, email, address and social links; GSTIN. **Changes are live immediately; no code changes needed** |

### Mobile app experience
On phones and tablets (below 1024 px) the store switches to a native-app shell, so the website, the PWA and the Android APK all feel like an app:
- Bottom tab bar (Home · Categories · Customise · Cart · Account) with badges and haptic feedback
- Blue app bar: logo + search + delivery pincode on Home; back button + screen title on inner screens
- Full-screen **Search** (`/search`) with recent & popular searches; **Categories** screen (`/categories`) with a side rail
- Product screen: full-width swipeable photos with dots and an **Add to cart / Buy now** bar fixed at the bottom; checkout and cart get the same fixed action bar
- Filters, location and enquiry open as bottom sheets; screens slide in; skeleton loaders while loading
- "Me" screen in Account: profile card, quick tiles (orders, wishlist, wallet, addresses), help & policies, WhatsApp / call
- Safe-area (notch) support, no website footer, no text-selection or tap flashes; blue status bar in the Android app

### Images: any size, perfect fit
Upload any image in the admin panel. It is auto-rotated, stripped of EXIF data and stored as WebP. On the site every image goes through `next/image`: each device downloads only the size its slot needs (AVIF/WebP), and `object-fit` makes the image fill its box without distortion. Customer photos are kept at print resolution.

### SEO
- Per-page title, description, canonical, Open Graph and Twitter cards. An `og-image` is included.
- JSON-LD structured data:
  - Organization and WebSite with a search box.
  - **Product**: offers, price range, availability, ratings, reviews, shipping and return policy.
  - BreadcrumbList, ItemList (category pages) and **FAQPage**.
- `sitemap.xml` (with product images) and `robots.txt`. Filtered URLs are `noindex` so duplicates stay out of Google.
- Semantic HTML, skip link, accessible labels, and AA colour contrast.
- Set `GOOGLE_SITE_VERIFICATION` to verify in Search Console.

### Performance
- Storefront pages are statically generated or ISR-cached (home and product pages are refreshed every 5 minutes and immediately after admin edits). User data loads separately from `/api/me`, so pages stay cacheable.
- Self-hosted fonts (no layout shift), AVIF images, the LCP image preloaded, small JS bundles (~103 kB shared), and long-term cache headers on static assets.

### PWA
- Installable: manifest, maskable icons, theme colour, and an install banner.
- Service worker:
  - Static assets: cache-first.
  - Images: stale-while-revalidate.
  - Pages: network-first, with an **offline page** fallback.
  - Account, checkout and admin pages are never cached.

---

## 3. Android app (APK)

The `android/` folder is a **Capacitor** app that opens your live website in a native shell. When you deploy website updates, they appear in the app instantly, with no Play Store update needed. Icons and splash screens come from your brand icon.

**Option A: GitHub Actions (no Android Studio needed)**
1. On GitHub, go to *Settings → Secrets and variables → Actions → Variables* and add `SITE_URL` = `https://swipecart.in`.
2. Go to the *Actions* tab, choose **Android APK**, then **Run workflow**.
3. Download `swipecart-debug-apk` from the run's artifacts and install it on any Android phone.
4. For a Play-Store-ready signed **release APK + AAB**, add the secrets `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS` and `ANDROID_KEY_PASSWORD`. The workflow then builds them automatically.

Create a keystore once with:
```bash
keytool -genkey -v -keystore release.jks -keyalg RSA -keysize 2048 -validity 10000 -alias swipecart
base64 -w0 release.jks   # paste the output into ANDROID_KEYSTORE_BASE64
```

**Option B: on your computer** (needs Android Studio / Android SDK + JDK 21)
```bash
CAP_SERVER_URL=https://swipecart.in npm run android:apk
# → android/app/build/outputs/apk/debug/app-debug.apk
npm run android:open      # open in Android Studio
```

App id: `in.swipecart.app` (change it in `capacitor.config.ts` before the first Play Store upload).

---

## 4. Going to production

1. Use PostgreSQL (see above) and set every variable in `.env.example`:
   - `AUTH_SECRET`
   - `NEXT_PUBLIC_SITE_URL=https://swipecart.in`
   - Razorpay **live** keys
   - Support phone, WhatsApp and email
2. Run `npm ci && npm run db:deploy && npm run build && npm start`. Any Node host works: a VPS with PM2/Docker, Railway, Render or Vercel.
3. **Uploads** are stored in `UPLOAD_DIR` (default `./uploads`). On a VPS, keep that folder persistent. On serverless hosts (Vercel), swap `src/lib/upload.ts` for S3, Cloudflare R2 or Cloudinary.
4. In the Razorpay dashboard, enable the payment methods you want.
5. Submit `https://swipecart.in/sitemap.xml` in Google Search Console.
6. Go to **Admin → Settings** for contact details and fees, and **Admin → Pages & policies** for your policy texts.

### Configuration (`.env`)

| Variable | Purpose | Default |
|---|---|---|
| `FREE_SHIPPING_ABOVE` / `SHIPPING_FEE` / `COD_FEE` | Starting values for shipping rules (₹), editable later in Admin → Settings | 499 / 49 / 29 |
| `REFEREE_BONUS` / `REFERRER_BONUS` | Starting referral credits (₹), editable in Admin → Settings | 100 / 150 |
| `MAX_WALLET_PERCENT` | Max % of an order payable by wallet | 20 |
| `NEW_PRODUCT_DAYS` | Auto "New" badge window | 30 |
| `NEXT_PUBLIC_WHATSAPP` | Enables WhatsApp buttons (digits only) | — |
| `GOOGLE_SITE_VERIFICATION` | Search Console token | — |

---

## 5. Project structure

```
prisma/            schema.prisma · migrations/ · seed.ts
src/app/           pages & routes (App Router)
  (store)/         storefront pages (shared header/footer layout)
  admin/           separate backend: login/, (panel)/ (dashboard, analytics, orders, settings, pages…), export/ (CSV)
  account/         customer area (orders, addresses, referral, enquiries)
  api/             me, track (analytics), stock, search, pincode, uploads, mockups
  actions/         server actions (checkout, auth, account, admin, enquiry…)
src/components/    UI components (ProductDetail customiser, Filters, BannerSlider, admin/*)
src/lib/           db, auth, pricing, catalog, analytics, wallet, seo, config, upload
public/            icons, banners, sw.js (service worker)
android/           Capacitor Android project
scripts/           asset & Android icon generators
.github/workflows/ CI (typecheck + build) and Android APK build
```
