/**
 * SpiceYard Idempotent Migration & Seed Script
 * Run with: npm run seed
 *
 * Safe to re-run:
 *  - Preserves existing admin accounts, historical orders, invoices, and payment history.
 *  - Hides obsolete clothing / gift / craft categories (never deletes them).
 *  - Deactivates obsolete non-SpiceYard sample products? No — hides only if needed without deleting orders.
 *  - Upserts the 6 initial SpiceYard categories.
 *  - Upserts the 10 initial SpiceYard products with pack-size variants, stock, ingredients and SKUs.
 *  - Updates global Store Settings to SpiceYard identity.
 *  - Creates a default SpiceYard hero Banner if no active banner exists.
 */
require('dotenv').config({ path: '.env' });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const OBSOLETE_CATEGORY_SLUGS = [
  'salwar-set', 'rayon-umbrella-kurtis', 'side-open-kurtis',
  'umbrella-kurtis', 'nighties', 'innerwear', '2-piece-set',
  'gift-items', 'personalised-gifts', 'return-gifts',
  'handmade-crafts', 'craft-supplies', 'home-decor',
  'greeting-cards-and-gift-wrap', 'toys-and-kids-gifts',
];

const CATEGORIES = [
  {
    name: 'Whole Spices',
    slug: 'whole-spices',
    description: 'Premium whole spices selected for rich aroma and authentic flavour.',
    image: '/images/categories/whole-spices.jpg',
    sortOrder: 1,
    hasSizes: true,
    sizes: ['25 g', '50 g', '100 g', '250 g', '500 g', '1 kg'],
  },
  {
    name: 'Powdered Spices',
    slug: 'powdered-spices',
    description: 'Freshly processed spice powders for everyday cooking.',
    image: '/images/products/turmeric-powder.jpg',
    sortOrder: 2,
    hasSizes: true,
    sizes: ['100 g', '250 g', '500 g', '1 kg'],
  },
  {
    name: 'Masala Blends',
    slug: 'masala-blends',
    description: 'Traditional Indian masala blends crafted for delicious meals.',
    image: '/images/banners/hero-spices.jpg',
    sortOrder: 3,
    hasSizes: true,
    sizes: ['50 g', '100 g', '250 g', '500 g'],
  },
  {
    name: 'Herbs and Seasonings',
    slug: 'herbs-and-seasonings',
    description: 'Aromatic herbs and seasonings for everyday flavour.',
    image: '/images/products/black-pepper.jpg',
    sortOrder: 4,
    hasSizes: true,
    sizes: ['25 g', '50 g', '100 g', '250 g'],
  },
  {
    name: 'Organic Spices',
    slug: 'organic-spices',
    description: 'Carefully selected spice range. Verify sourcing certifications before claiming organic.',
    image: '/images/categories/whole-spices.jpg',
    sortOrder: 5,
    hasSizes: true,
    sizes: ['50 g', '100 g', '250 g', '500 g'],
  },
  {
    name: 'Bulk and Wholesale',
    slug: 'bulk-and-wholesale',
    description: 'Larger quantity options for kitchens, hotels, restaurants and businesses.',
    image: '/images/banners/hero-spices.jpg',
    sortOrder: 6,
    hasSizes: true,
    sizes: ['500 g', '1 kg'],
  },
];

function sizeToGrams(sizeStr) {
  const s = String(sizeStr || '').toLowerCase().trim();
  const num = parseFloat(s) || 100;
  if (s.includes('kg')) return num * 1000;
  return num;
}

const PRODUCTS = [
  {
    name: 'Turmeric Powder',
    slug: 'turmeric-powder',
    sku: 'SY-POW-0001',
    categorySlug: 'powdered-spices',
    shortDescription: 'Vibrant, aromatic turmeric powder for everyday Indian cooking.',
    description: 'A vibrant, aromatic turmeric powder carefully ground to preserve natural colour and earthy warmth for everyday Indian curries, dals and golden milk.',
    ingredients: '100% turmeric.',
    origin: 'India',
    processingMethod: 'Sun-dried & hygienically ground',
    shelfLife: '12 months from packing',
    storageInstructions: 'Store in a cool, dry place inside an airtight container away from sunlight.',
    image: '/images/products/turmeric-powder.jpg',
    packSizes: ['100 g', '250 g', '500 g'],
    defaultPrice: 149,
    compareAtPrice: 199,
    stock: 100,
    isBestSeller: true,
    isFeatured: true,
    isNewArrival: false,
    tags: ['turmeric', 'haldi', 'powder', 'everyday'],
  },
  {
    name: 'Chilli Powder',
    slug: 'chilli-powder',
    sku: 'SY-POW-0002',
    categorySlug: 'powdered-spices',
    shortDescription: 'Rich red chilli powder with balanced heat and natural colour.',
    description: 'Rich red chilli powder crafted from sun-dried chillies to bring balanced heat, deep aroma and natural colour to every dish.',
    ingredients: '100% dried red chilli.',
    origin: 'India',
    processingMethod: 'Sun-dried & finely ground',
    shelfLife: '12 months from packing',
    storageInstructions: 'Store in a cool, dry place tightly sealed.',
    image: '/images/products/turmeric-powder.jpg',
    packSizes: ['100 g', '250 g', '500 g'],
    defaultPrice: 159,
    compareAtPrice: 215,
    stock: 100,
    isBestSeller: true,
    isFeatured: true,
    isNewArrival: false,
    tags: ['chilli', 'red chilli', 'mirch', 'powder'],
  },
  {
    name: 'Coriander Powder',
    slug: 'coriander-powder',
    sku: 'SY-POW-0003',
    categorySlug: 'powdered-spices',
    shortDescription: 'Fragrant coriander powder for rich traditional flavour.',
    description: 'Fragrant coriander seed powder that builds aromatic depth and gentle citrus warmth in gravies, sabzis and marinades.',
    ingredients: '100% coriander seeds.',
    origin: 'India',
    processingMethod: 'Cleaned & freshly ground',
    shelfLife: '12 months from packing',
    storageInstructions: 'Keep sealed in a cool, dry pantry.',
    image: '/images/products/turmeric-powder.jpg',
    packSizes: ['100 g', '250 g', '500 g'],
    defaultPrice: 139,
    compareAtPrice: 179,
    stock: 100,
    isBestSeller: true,
    isFeatured: false,
    isNewArrival: false,
    tags: ['coriander', 'dhania', 'powder'],
  },
  {
    name: 'Garam Masala',
    slug: 'garam-masala',
    sku: 'SY-MAS-0001',
    categorySlug: 'masala-blends',
    shortDescription: 'Aromatic traditional masala blend for curries and gravies.',
    description: 'Aromatic traditional Indian masala blend crafted to finish curries, gravies, biryanis and festive dishes with rich warmth.',
    ingredients: 'A blend of traditional spices. Configure the exact ingredient list before publishing.',
    origin: 'India',
    processingMethod: 'Small-batch roasted & blended',
    shelfLife: '12 months from packing',
    storageInstructions: 'Store airtight in a cool, dry place.',
    image: '/images/products/black-pepper.jpg',
    packSizes: ['50 g', '100 g', '250 g'],
    defaultPrice: 179,
    compareAtPrice: 249,
    stock: 100,
    isBestSeller: true,
    isFeatured: true,
    isNewArrival: true,
    tags: ['garam masala', 'masala', 'blend', 'curry'],
  },
  {
    name: 'Cumin Seeds',
    slug: 'cumin-seeds',
    sku: 'SY-WHL-0001',
    categorySlug: 'whole-spices',
    shortDescription: 'Aromatic cumin seeds for tempering and everyday cooking.',
    description: 'Whole aromatic cumin seeds (jeera) cleaned for uniform size and earthy fragrance—ideal for tempering dals, rice and spice mixes.',
    ingredients: '100% cumin seeds.',
    origin: 'India',
    processingMethod: 'Machine-cleaned & sun-dried',
    shelfLife: '12 months from packing',
    storageInstructions: 'Store dry in a sealed jar.',
    image: '/images/categories/whole-spices.jpg',
    packSizes: ['100 g', '250 g', '500 g'],
    defaultPrice: 129,
    compareAtPrice: 159,
    stock: 100,
    isBestSeller: false,
    isFeatured: false,
    isNewArrival: true,
    tags: ['cumin', 'jeera', 'whole spice'],
  },
  {
    name: 'Black Pepper',
    slug: 'black-pepper',
    sku: 'SY-WHL-0002',
    categorySlug: 'whole-spices',
    shortDescription: 'Bold and aromatic whole black peppercorns.',
    description: 'Bold, pungent whole black peppercorns selected for crisp heat and warm citrus aroma—perfect for grinding fresh over soups, stir-fries and curries.',
    ingredients: '100% black pepper.',
    origin: 'India',
    processingMethod: 'Handpicked & sun-dried',
    shelfLife: '18 months from packing',
    storageInstructions: 'Keep in an airtight container away from moisture.',
    image: '/images/products/black-pepper.jpg',
    packSizes: ['50 g', '100 g', '250 g'],
    defaultPrice: 189,
    compareAtPrice: 229,
    stock: 100,
    isBestSeller: false,
    isFeatured: true,
    isNewArrival: false,
    tags: ['black pepper', 'kali mirch', 'whole spice'],
  },
  {
    name: 'Sambar Masala',
    slug: 'sambar-masala',
    sku: 'SY-MAS-0002',
    categorySlug: 'masala-blends',
    shortDescription: 'A traditional spice blend for flavourful homemade sambar.',
    description: 'Traditional South Indian-style spice blend balanced for aromatic homemade sambar, rasam variations and lentil stews.',
    ingredients: 'Configure verified product ingredient list before publication.',
    origin: 'India',
    processingMethod: 'Roasted & freshly blended',
    shelfLife: '12 months from packing',
    storageInstructions: 'Seal tightly after every use.',
    image: '/images/products/turmeric-powder.jpg',
    packSizes: ['100 g', '250 g', '500 g'],
    defaultPrice: 159,
    compareAtPrice: 199,
    stock: 100,
    isBestSeller: false,
    isFeatured: false,
    isNewArrival: true,
    tags: ['sambar', 'masala', 'south indian'],
  },
  {
    name: 'Chicken Masala',
    slug: 'chicken-masala',
    sku: 'SY-MAS-0003',
    categorySlug: 'masala-blends',
    shortDescription: 'Aromatic masala blend for rich and flavourful chicken dishes.',
    description: 'Rich, savoury masala blend formulated to add authentic colour, aroma and depth to everyday and weekend chicken curries.',
    ingredients: 'Configure verified product ingredient list before publication.',
    origin: 'India',
    processingMethod: 'Small-batch blended',
    shelfLife: '12 months from packing',
    storageInstructions: 'Store in a cool, dry place.',
    image: '/images/products/turmeric-powder.jpg',
    packSizes: ['100 g', '250 g', '500 g'],
    defaultPrice: 189,
    compareAtPrice: 239,
    stock: 100,
    isBestSeller: false,
    isFeatured: false,
    isNewArrival: true,
    tags: ['chicken masala', 'masala', 'blend'],
  },
  {
    name: 'Cinnamon Sticks',
    slug: 'cinnamon-sticks',
    sku: 'SY-WHL-0003',
    categorySlug: 'whole-spices',
    shortDescription: 'Naturally aromatic cinnamon sticks for sweet and savoury recipes.',
    description: 'Whole aromatic cinnamon bark sticks that lend gentle sweetness and warm fragrance to pulao, biryanis, teas and desserts.',
    ingredients: '100% cinnamon.',
    origin: 'India',
    processingMethod: 'Naturally cured & dried',
    shelfLife: '18 months from packing',
    storageInstructions: 'Keep dry and airtight.',
    image: '/images/categories/whole-spices.jpg',
    packSizes: ['50 g', '100 g', '250 g'],
    defaultPrice: 119,
    compareAtPrice: 149,
    stock: 100,
    isBestSeller: false,
    isFeatured: false,
    isNewArrival: false,
    tags: ['cinnamon', 'dalchini', 'whole spice'],
  },
  {
    name: 'Dried Bay Leaves',
    slug: 'dried-bay-leaves',
    sku: 'SY-HRB-0001',
    categorySlug: 'herbs-and-seasonings',
    shortDescription: 'Aromatic dried bay leaves for rice, curries and slow-cooked dishes.',
    description: 'Whole dried aromatic bay leaves (tej patta) that gently infuse biryanis, soups, gravies and slow-cooked curries with herbal warmth.',
    ingredients: '100% dried bay leaves.',
    origin: 'India',
    processingMethod: 'Naturally dried & hand-sorted',
    shelfLife: '12 months from packing',
    storageInstructions: 'Store away from moisture in a sealed pouch.',
    image: '/images/categories/whole-spices.jpg',
    packSizes: ['25 g', '50 g', '100 g'],
    defaultPrice: 89,
    compareAtPrice: 119,
    stock: 100,
    isBestSeller: false,
    isFeatured: false,
    isNewArrival: false,
    tags: ['bay leaves', 'tej patta', 'herbs'],
  },
];

async function main() {
  if (!process.env.MONGODB_URI) {
    console.error('Missing MONGODB_URI in .env.');
    process.exit(1);
  }
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB');

  const Admin = mongoose.models.Admin || mongoose.model('Admin', new mongoose.Schema({}, { strict: false, timestamps: true }));
  const Category = mongoose.models.Category || mongoose.model('Category', new mongoose.Schema({}, { strict: false, timestamps: true }));
  const Product = mongoose.models.Product || mongoose.model('Product', new mongoose.Schema({}, { strict: false, timestamps: true }));
  const Banner = mongoose.models.Banner || mongoose.model('Banner', new mongoose.Schema({}, { strict: false, timestamps: true }));
  const Settings = mongoose.models.Settings || mongoose.model('Settings', new mongoose.Schema({ key: { type: String, unique: true } }, { strict: false, timestamps: true }));

  // 1. Preserve existing admin; create one only if env credentials provided and missing
  if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
    const email = process.env.ADMIN_EMAIL.toLowerCase().trim();
    const existingAdmin = await Admin.findOne({ email });
    if (!existingAdmin) {
      const passwordHash = await bcrypt.hash(process.env.ADMIN_PASSWORD, 10);
      await Admin.create({ name: 'SpiceYard Admin', email, passwordHash, role: 'owner' });
      console.log(`Created admin account: ${email}`);
    } else {
      console.log('Existing admin account preserved.');
    }
  } else {
    console.log('Skipping admin creation (no ADMIN_EMAIL/ADMIN_PASSWORD set). Existing accounts preserved.');
  }

  // 2. Hide obsolete non-SpiceYard categories (do NOT delete them)
  const hidden = await Category.updateMany(
    { slug: { $in: OBSOLETE_CATEGORY_SLUGS }, isActive: { $ne: false } },
    { $set: { isActive: false } }
  );
  if (hidden.modifiedCount) {
    console.log(`Hid ${hidden.modifiedCount} obsolete categories (preserved in DB).`);
  }

  // 3. Upsert the 6 SpiceYard categories
  const catIdBySlug = {};
  for (const cat of CATEGORIES) {
    const doc = await Category.findOneAndUpdate(
      { slug: cat.slug },
      { $set: { ...cat, isActive: true, parent: null } },
      { upsert: true, new: true }
    );
    catIdBySlug[cat.slug] = doc._id;
    console.log(`Category ready: ${cat.name}`);
  }

  // 4. Hide obsolete products that are NOT one of the 10 SpiceYard slugs (preserves orders referencing them!)
  const spiceSlugs = PRODUCTS.map((p) => p.slug);
  const oldProductsHidden = await Product.updateMany(
    { slug: { $nin: spiceSlugs }, isActive: true },
    { $set: { isActive: false } }
  );
  if (oldProductsHidden.modifiedCount) {
    console.log(`Hid ${oldProductsHidden.modifiedCount} legacy storefront products (preserved for historical orders).`);
  }

  // 5. Upsert the 10 SpiceYard products
  for (const p of PRODUCTS) {
    const categoryId = catIdBySlug[p.categorySlug];
    const baseGrams = sizeToGrams(p.packSizes[0]);
    const sizes = p.packSizes.map((sz, idx) => {
      const ratio = sizeToGrams(sz) / baseGrams;
      // Realistic tiered pack pricing (slight bulk discount on bigger packs)
      const scale = idx === 0 ? 1 : idx === 1 ? ratio * 0.92 : ratio * 0.85;
      const packPrice = idx === 0 ? p.defaultPrice : Math.round((p.defaultPrice * scale) / 5) * 5 - 1;
      return {
        size: sz,
        stock: p.stock,
        sku: `${p.sku}-${sz.replace(/\s+/g, '').toUpperCase()}`,
        price: packPrice,
      };
    });

    const variant = {
      _id: new mongoose.Types.ObjectId(),
      color: 'Standard',
      colorHex: '#5B3A2D',
      images: [p.image],
      price: p.defaultPrice,
      compareAtPrice: p.compareAtPrice,
      stockMode: 'size',
      commonStock: 0,
      sizes: sizes.map((s) => ({ ...s, _id: new mongoose.Types.ObjectId() })),
    };

    const existing = await Product.findOne({ slug: p.slug }).select('_id').lean();
    if (!existing) {
      await Product.create({
        name: p.name,
        slug: p.slug,
        sku: p.sku,
        category: categoryId,
        shortDescription: p.shortDescription,
        description: p.description,
        ingredients: p.ingredients,
        origin: p.origin,
        processingMethod: p.processingMethod,
        shelfLife: p.shelfLife,
        storageInstructions: p.storageInstructions,
        tags: p.tags,
        weight: baseGrams,
        basePrice: p.defaultPrice,
        variants: [variant],
        isBestSeller: !!p.isBestSeller,
        isTopSeller: !!p.isBestSeller,
        isActiveSeller: true,
        isFeatured: !!p.isFeatured,
        isNewArrival: !!p.isNewArrival,
        isActive: true,
        soldCount: 0,
        rating: 0,
        reviewCount: 0,
      });
      console.log(`Created product: ${p.name}`);
    } else {
      await Product.updateOne(
        { _id: existing._id },
        {
          $set: {
            name: p.name,
            category: categoryId,
            shortDescription: p.shortDescription,
            description: p.description,
            ingredients: p.ingredients,
            origin: p.origin,
            processingMethod: p.processingMethod,
            shelfLife: p.shelfLife,
            storageInstructions: p.storageInstructions,
            tags: p.tags,
            weight: baseGrams,
            basePrice: p.defaultPrice,
            isBestSeller: !!p.isBestSeller,
            isFeatured: !!p.isFeatured,
            isNewArrival: !!p.isNewArrival,
            isActive: true,
          },
        }
      );
      console.log(`Updated product: ${p.name}`);
    }
  }

  // 6. Ensure at least one active SpiceYard hero banner
  const activeBannerCount = await Banner.countDocuments({ isActive: true });
  if (activeBannerCount === 0) {
    await Banner.create({
      title: 'Pure Spices Authentic Taste for Every Kitchen',
      subtitle: 'Handpicked, sun-dried & naturally processed spices and masalas for richer, fresher, healthier meals.',
      image: '/images/banners/hero-spices.jpg',
      mobileImage: '/images/banners/hero-spices.jpg',
      link: '/products',
      buttonText: 'Shop All Products',
      sortOrder: 1,
      isActive: true,
    });
    console.log('Created default SpiceYard hero banner.');
  } else {
    // Update any legacy banner image references if still pointing to old store assets? Leave admin banners untouched.
    console.log(`${activeBannerCount} active banner(s) preserved.`);
  }

  // 7. Update global Store Settings to SpiceYard identity
  await Settings.findOneAndUpdate(
    { key: 'global' },
    {
      $set: {
        key: 'global',
        storeName: 'Spiceyard',
        tagline: 'SPICES AND BEYOND',
        logo: '/logo.png',
        phone: '9941984000',
        email: 'pepper.spicetree@gmail.com',
        whatsapp: '919941984000',
        address: '25 3rd cross street extension Vijaynagar velachery chennai 42',
        codEnabled: true,
        shippingFee: 49,
        freeShippingAbove: 499,
        marquee: {
          enabled: true,
          messages: [
            'Free Shipping on Orders Above ₹499 | 100% Pure & Natural Spices | Farm to Kitchen',
          ],
        },
        trustFeatures: [
          '100% Natural',
          'No Added Preservatives',
          'Farm to Kitchen',
          'Premium Quality',
        ],
        goodnessSection: {
          heading: 'The Goodness of Pure Spices',
          description: 'Discover authentic flavour with carefully selected ingredients, traditional processing and quality you can taste.',
          image: '/images/banners/hero-spices.jpg',
          points: [
            'Carefully sourced ingredients',
            'Traditional processing methods',
            'Freshness sealed packaging',
            'Quality checked products',
          ],
        },
        qualityBanner: {
          heading: 'Pure Ingredients. Honest Flavours.',
          subtitle: 'A little quality goes a long way in every kitchen.',
          image: '/images/banners/hero-spices.jpg',
          buttonText: 'Explore Our Collection',
          link: '/products',
        },
        bulkBanner: {
          heading: 'Need Spices in Bulk?',
          subtitle: 'Special pricing for hotels, restaurants, retailers and businesses.',
          image: '/images/banners/hero-spices.jpg',
          buttonText: 'Bulk Enquiry',
        },
        seoTitle: 'SPICEYARD — Spices and Beyond | Pure Indian Spices & Masalas',
        seoDescription: 'Handpicked, sun-dried and naturally processed whole spices, powdered spices, masala blends, herbs and seasonings.',
      },
    },
    { upsert: true, new: true }
  );
  console.log('Store settings updated to SPICEYARD.');

  console.log('\nSpiceYard migration & seed complete!');
  await mongoose.disconnect();
}

main().catch((e) => {
  console.error('Seed error:', e);
  process.exit(1);
});
