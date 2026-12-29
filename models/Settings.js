// models/Settings.js  (FULL FILE)
import mongoose from 'mongoose';

// Per-state shipping override. A null / empty field means "use the global value".
const StateShippingSchema = new mongoose.Schema(
  {
    state: { type: String, required: true },
    enabled: { type: Boolean, default: true }, // false = we don't deliver here
    weightSlabs: { type: [Number], default: [] }, // own price chart; empty = "other states" chart
    extraPerKg: { type: Number, default: null }, // ₹ per extra kg above the chart
    pricePerKg: { type: Number, default: null }, // legacy
    defaultShippingCharge: { type: Number, default: null }, // legacy
    freeShippingAbove: { type: Number, default: null }
  },
  { _id: false }
);

// One YouTube live / video slot (Yesterday, Today or Tomorrow).
const LiveSlotSchema = new mongoose.Schema(
  {
    title: { type: String, default: '' },
    url: { type: String, default: '' } // any YouTube link; parsed by lib/youtube.js
  },
  { _id: false }
);

const LiveStreamsSchema = new mongoose.Schema(
  {
    yesterday: { type: LiveSlotSchema, default: () => ({}) },
    today: { type: LiveSlotSchema, default: () => ({}) },
    tomorrow: { type: LiveSlotSchema, default: () => ({}) }
  },
  { _id: false }
);

const FooterLinkSchema = new mongoose.Schema(
  {
    label: { type: String, default: '' },
    href: { type: String, default: '' }
  },
  { _id: false }
);

const FooterSettingsSchema = new mongoose.Schema(
  {
    description: {
      type: String,
      default: 'Handpicked, sun-dried and naturally processed spices and masalas crafted for richer, fresher, more authentic meals every day.'
    },
    bottomText: { type: String, default: 'Crafted with care for pure Indian spices' },
    paymentBadges: { type: [String], default: ['UPI', 'Cards', 'Net Banking'] },
    aboutTitle: { type: String, default: 'About Spiceyard' },
    aboutLinks: {
      type: [FooterLinkSchema],
      default: [
        { label: 'Our Story', href: '/about' },
        { label: 'Contact', href: '/contact' },
        { label: 'Bulk Enquiry', href: '/bulk-enquiry' },
        { label: 'Track Order', href: '/track-order' }
      ]
    },
    shopTitle: { type: String, default: 'Shop' },
    supportTitle: { type: String, default: 'Customer Support' },
    supportLinks: {
      type: [FooterLinkSchema],
      default: [
        { label: 'Shipping Policy', href: '/shipping-policy' },
        { label: 'Returns Policy', href: '/returns-policy' },
        { label: 'Privacy Policy', href: '/privacy-policy' },
        { label: 'Terms & Conditions', href: '/terms-and-conditions' },
        { label: 'FAQs', href: '/contact#faqs' }
      ]
    },
    contactTitle: { type: String, default: 'Get In Touch' }
  },
  { _id: false }
);

const SettingsSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true },
    storeName: { type: String, default: 'Spiceyard' },
    tagline: { type: String, default: 'SPICES AND BEYOND' },
    ownerName: { type: String, default: '' },
    logo: { type: String, default: '/logo.png?v=spiceyard' },
    phone: { type: String, default: '9941984000' },
    phone2: { type: String, default: '' },
    email: { type: String, default: 'pepper.spicetree@gmail.com' },
    whatsapp: { type: String, default: '919941984000' },
    instagram: { type: String, default: '' },
    address: { type: String, default: '25 3rd cross street extension Vijaynagar velachery chennai 42' },
    codEnabled: { type: Boolean, default: false },
    trustFeatures: {
      type: [String],
      default: ['100% Natural', 'No Added Preservatives', 'Farm to Kitchen', 'Premium Quality']
    },
    goodnessSection: {
      heading: { type: String, default: 'The Goodness of Pure Spices' },
      description: {
        type: String,
        default: 'Discover authentic flavour with carefully selected ingredients, traditional processing and quality you can taste.'
      },
      image: { type: String, default: '/images/banners/goodness-story.png' },
      points: {
        type: [String],
        default: [
          'Carefully sourced ingredients',
          'Traditional processing methods',
          'Freshness sealed packaging',
          'Quality checked products'
        ]
      }
    },
    qualityBanner: {
      heading: { type: String, default: 'Pure Ingredients. Honest Flavours.' },
      subtitle: { type: String, default: 'A little quality goes a long way in every kitchen.' },
      image: { type: String, default: '/images/banners/quality-banner.png' },
      buttonText: { type: String, default: 'Explore Our Collection' },
      link: { type: String, default: '/products' }
    },
    bulkBanner: {
      heading: { type: String, default: 'Need Spices in Bulk?' },
      subtitle: { type: String, default: 'Special pricing for hotels, restaurants, retailers and businesses.' },
      image: { type: String, default: '/images/banners/bulk-spices.png' },
      buttonText: { type: String, default: 'Bulk Enquiry' }
    },

    // Weight-based shipping. See lib/shipping.js, the only place this is calculated.
    weightSlabs: { type: [Number], default: [] }, // "other states" chart: [0–1kg, 1–2kg, ...]
    extraPerKg: { type: Number, default: 0 }, // ₹ per extra kg above the chart
    weightPerPiece: { type: Number, default: 0 }, // grams, used when a product has no weight

    // Legacy fields, only used while no price chart has been saved.
    shippingFee: { type: Number, default: 0 },
    pricePerKg: { type: Number, default: 0 },
    defaultShippingCharge: { type: Number, default: 0 },

    // Subtotal (₹) at or above which shipping is free. 0 = disabled.
    freeShippingAbove: { type: Number, default: 0 },

    // State-wise overrides plus a per-state "deliverable" switch.
    stateShipping: { type: [StateShippingSchema], default: [] },

    // YouTube live links shown on the homepage.
    liveStreams: { type: LiveStreamsSchema, default: () => ({}) },

    // Scrolling text strip at the top of the website.
    marquee: {
      enabled: { type: Boolean, default: true },
      messages: { type: [String], default: [] }
    },

    // Footer content managed from Admin → Site Settings
    footer: { type: FooterSettingsSchema, default: () => ({}) },

    seoTitle: { type: String },
    seoDescription: { type: String }
  },
  { timestamps: true }
);

export default mongoose.models.Settings || mongoose.model('Settings', SettingsSchema);