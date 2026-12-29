# Spiceyard — Spices and Beyond

A full-stack, mobile-responsive Indian spices and masala e-commerce platform built with **Next.js 14 (App Router)**, **React 18**, **MongoDB + Mongoose**, **Tailwind CSS**, and **Framer Motion**. Includes a warm brown-and-cream customer storefront (using the **Outfit** font family) and a complete admin dashboard.

> **Store Details**  
> **Spiceyard** — 25 3rd cross street extension, Vijaynagar, Velachery, Chennai 42  
> Email: `pepper.spicetree@gmail.com` · Phone: `9941984000`

---

## Features

### Storefront
- **Homepage** (`/`):
  - Announcement bar driven by Store Settings
  - Responsive Navbar with logo, live instant search (triggers from the first character with click-outside / scroll / Escape auto-close), wishlist & cart drawer triggers, and right-aligned mobile drawer menu
  - Editorial Hero Banner with consistent right-split spice photography across desktop, tablet, and mobile + dynamic trust features
  - **Shop by Category**: 6-column grid on desktop; dual-row opposing auto-scroll marquee on mobile (3 cards visible per row, pause on hover/touch, manual horizontal scroll supported)
  - **Bestselling Products** & **Fresh From Spiceyard** using the shared `SpiceProductCard` component
  - **Why Choose Spiceyard** editorial story section & **Category Promotional Cards**
  - **Value Combos** (shown automatically when active bundles exist)
  - **Customer Reviews** (real approved MongoDB reviews only)
  - **Bulk / Wholesale Enquiry CTA** & single-row **Newsletter** subscription
  - **Dynamic Footer**: columns, headings, links, brand description, and contact info powered by Admin → Store Settings and active Categories (credit: *Crafted & Designed by Nexira Solution*)
- **All Products & Category Pages** (`/products`, `/category/[slug]`):
  - Top horizontal filter bar with live debounced search, category, pack size, expandable price & stock filters, sorting, and active filter chips
  - 4-column desktop / 2-column mobile responsive grid
- **Product Details Page** (`/products/[slug]`):
  - 1:1 square image gallery with vertical thumbnails across all variants, prev/next arrows, touch swipe, zoom lightbox, and wishlist button
  - Pack-size variant selector (`50 g`, `100 g`, `250 g`, `500 g`, custom sizes) with live price, discount, and stock validation
  - Quantity controls, Add to Cart, and Buy Now
  - Dynamic trust ribbon from Store Settings (`Settings.trustFeatures`)
  - Tabbed info panel (**Description** + dynamic product highlights, **Ingredients**, **Nutritional Info** table, recent **Reviews**)
  - **Related Products** (up to 5 cards) + dedicated **All Reviews** section
- **Cart Drawer & Cart Page** (`/cart`):
  - Slide-out cart drawer with free-shipping progress bar, edge-to-edge thumbnails, **Proceed to Checkout** (opens `/cart`) & **Continue Shopping**
  - Full cart page with coupon code validation, live shipping estimate, and quantity controls
- **Checkout** (`/checkout`):
  - Single-screen 2-column layout: **Delivery Address** (left) and **Order Summary + Payment Method** (right)
  - Inline quantity `−`/`+` and delete icons right inside Order Summary with automatic subtotal, shipping, and coupon recalculation
  - **Pay Online** (Razorpay: UPI, cards, net banking, wallets) enabled by default; **Cash on Delivery (COD)** can be toggled anytime from Admin → Store Settings
  - Server-side price, stock, coupon, and shipping verification with idempotent order creation
- **Additional Pages**:
  - `/about` (editorial hero, brand manifesto & bento collage, centered promises band, scroll-linked animated `HarvestTimeline`, live store details)
  - `/bulk-enquiry`, `/contact`, `/track-order`, `/wishlist`, `/order-success/[id]`
  - Printable `/invoice/[orderId]` and `/courier-bill/[orderId]` with Spiceyard logo
  - Policy pages: `/shipping-policy`, `/returns-policy`, `/privacy-policy`, `/terms-and-conditions`
  - SEO: dynamic metadata, `sitemap.xml`, `robots.txt`, JSON-LD organization/website schema

### Admin Dashboard (`/admin`)
- Protected with JWT cookie authentication (`me_admin_token`) via `middleware.js` and `lib/apiAuth.js`
- Mobile-responsive `AdminShell` with left logo, centered page title, and right-aligned slide-out menu drawer
- **Dashboard**: sales summary, trend chart (Recharts), recent orders, and low-stock highlights
- **Products** (`/admin/products`, `/new`, `/[id]/edit`, `/bulk`):
  - Spice-domain fields (ingredients, origin, processing method, shelf life, storage instructions, product type, highlights, structured nutrition per 100 g)
  - Pack-size variants (default `50 g`, `100 g`, `250 g`, `500 g` + quick add), per-pack pricing & SKU, individual vs. common stock tracking
  - Multi-product manual entry & CSV import with preview
  - R2 presigned image uploads with reordering & removal
- **Categories** (`/admin/categories`): hierarchical categories with live product counts, image upload, ordering, hide/show, and SEO
- **Combo Offers** (`/admin/combos`): multi-product & spice-pack bundles with automatic combined pricing and savings
- **Orders & Invoices** (`/admin/orders`, `/admin/invoices`): status updates, courier/AWB tracking, printable Spiceyard invoices & shipping labels
- **Inventory, Banners, Reviews, Coupons, Bulk Enquiries, Sales Reports** (CSV export)
- **Store Settings** (`/admin/settings`):
  - Store identity, contact info & WhatsApp/Instagram links
  - **COD toggle** (default `false` — Pay Online only)
  - **Trust Benefits** editor (synced to storefront & PDP)
  - **Default All-States Shipping** + kg-wise slab chart + optional state-wise overrides & live calculator
  - **Top Announcement Bar** editor
  - **Footer Settings** (brand description, column titles, About & Support links)
  - SEO title & description

---

## Tech Stack

- **Framework**: Next.js 14 (App Router), React 18
- **Database**: MongoDB with Mongoose 8
- **Styling & Motion**: Tailwind CSS 3, Framer Motion, Lucide React, Outfit (Google Fonts)
- **Payments**: Razorpay (+ optional Cash on Delivery)
- **Storage**: Cloudflare R2 (`@aws-sdk/client-s3` presigned uploads) / optional legacy Cloudinary URLs
- **Charts & Utilities**: Recharts, PapaParse, React Hot Toast, JWT (`jsonwebtoken`), `bcryptjs`

---

## Prerequisites

- **Node.js 18+**
- **MongoDB Atlas** cluster (or local MongoDB instance)
- **Razorpay** account for online payments
- **Cloudflare R2** bucket (for image uploads in Admin)

---

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables in .env
#    (copy from .env.example if available)
```

Required environment variable names in `.env`:

- `MONGODB_URI` — MongoDB connection string
- `JWT_SECRET` — strong random secret for admin JWT signing
- `ADMIN_EMAIL` / `ADMIN_PASSWORD` — initial admin credentials (used by `npm run seed`)
- `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` / `NEXT_PUBLIC_RAZORPAY_KEY_ID` — Razorpay API keys
- `R2_ACCOUNT_ID` / `R2_ACCESS_KEY_ID` / `R2_SECRET_ACCESS_KEY` / `R2_BUCKET` / `R2_PUBLIC_URL` — Cloudflare R2 upload config
- `NEXT_PUBLIC_SITE_URL` — canonical storefront URL (e.g. `https://spiceyard.in`)
- `NEXT_PUBLIC_WHATSAPP` — optional fallback WhatsApp number (digits with country code)

```bash
# 3. Seed default admin, categories, sample products, banner, and Spiceyard settings
npm run seed

# 4. Run development server
npm run dev
```

- Storefront: `http://localhost:3000`
- Admin Login: `http://localhost:3000/admin/login`

---

## Production Build & Deployment

```bash
npm run build
npm start
```

For **Vercel**, connect the repository, add the same environment variables in **Project Settings → Environment Variables**, and ensure MongoDB Atlas Network Access permits Vercel connections.

> **Tip**: Do not run `npm run build` while `next dev` is actively running in the same directory so `.next/` build artifacts don't collide.

---

## Project Structure

```text
app/
  (shop)/          Storefront routes (home, products, category, cart, checkout, about, contact, bulk-enquiry, track-order, policies, invoice, courier-bill)
  admin/           Admin dashboard routes (products, categories, combos, orders, invoices, inventory, banners, reviews, coupons, enquiries, reports, settings)
  api/             REST API routes (products, search, categories, cart, orders, payment, coupons, newsletter, enquiries, upload, admin)
  icon.png         Favicon (Spiceyard logo)
  layout.js        Root layout, Outfit font, metadata, JSON-LD, providers
components/
  admin/           AdminShell, ProductForm, order modals & listeners
  products/        Shared SpiceProductCard component
  *.js(x)          Navbar, Footer, HomeHero, ShopByCategorySection, HarvestTimeline, CartDrawer, SpiceProductDetail, NewsletterSection, etc.
lib/               MongoDB connection, auth, pricing, shipping, discount, validation, upload helpers
models/            Mongoose schemas (Product, Category, Order, Combo, Coupon, Banner, Review, Settings, Enquiry, Newsletter, Admin)
public/            Brand logo (logo.png) and studio spice photography
scripts/seed.js    Idempotent setup script for Spiceyard data and settings
```
