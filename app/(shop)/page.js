import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowRight, CheckCircle2, Star, MessageCircle, Tag, PackageCheck,
} from 'lucide-react';
import { dbConnect } from '@/lib/mongodb';
import Banner from '@/models/Banner';
import Product from '@/models/Product';
import Category from '@/models/Category';
import Combo from '@/models/Combo';
import Review from '@/models/Review';
import Settings from '@/models/Settings';
import { toCardProduct } from '@/lib/cardProduct';
import { formatINR } from '@/lib/utils';
import HomeHero from '@/components/HomeHero';
import ShopByCategorySection from '@/components/ShopByCategorySection';
import ProductCard from '@/components/ProductCard';
import NewsletterSection from '@/components/NewsletterSection';
import { SectionDivider } from '@/components/SpiceFlowerIcon';
import { FadeUp, StaggerGrid, StaggerItem } from '@/components/HomeMotion';

export const revalidate = 300;

async function getHomeData() {
  await dbConnect();
  const now = new Date();
  const [banners, categories, bestSellers, newArrivals, combos, reviews, settings] =
    await Promise.all([
      Banner.find({ isActive: true }).sort({ sortOrder: 1 }).lean(),
      Category.find({ isActive: true, parent: null }).sort({ sortOrder: 1, name: 1 }).limit(6).lean(),
      Product.find({ isActive: true, isBestSeller: true })
        .populate('category', 'name slug')
        .sort({ soldCount: -1, createdAt: -1 })
        .limit(4)
        .lean(),
      Product.find({ isActive: true })
        .populate('category', 'name slug')
        .sort({ isNewArrival: -1, createdAt: -1 })
        .limit(4)
        .lean(),
      Combo.find({ isActive: true }).populate('products.product', 'name slug').limit(3).lean(),
      Review.find({ isApproved: true })
        .sort({ isFeatured: -1, createdAt: -1 })
        .populate('product', 'name slug')
        .limit(6)
        .lean(),
      Settings.findOne({ key: 'global' }).lean(),
    ]);

  return JSON.parse(
    JSON.stringify({
      banners,
      categories,
      bestSellers,
      newArrivals,
      combos,
      reviews,
      settings,
    })
  );
}

const PROMO_TILES = [
  {
    title: 'Whole Spices',
    subtitle: 'Hand-sorted aromatic seeds & pods',
    href: '/category/whole-spices',
    image: '/images/categories/whole-spices.jpg',
    fallbackSlug: 'whole-spices',
  },
  {
    title: 'Fresh Masalas',
    subtitle: 'Small-batch traditional spice blends',
    href: '/category/masala-blends',
    image: '/images/products/turmeric-powder.jpg',
    fallbackSlug: 'masala-blends',
  },
  {
    title: 'Herbs & Seasonings',
    subtitle: 'Sun-dried leaves for rich aroma',
    href: '/category/herbs-and-seasonings',
    image: '/images/products/black-pepper.jpg',
    fallbackSlug: 'herbs-and-seasonings',
  },
];

export default async function HomePage() {
  const {
    banners,
    categories,
    bestSellers,
    newArrivals,
    combos,
    reviews,
    settings,
  } = await getHomeData();

  const goodness = settings?.goodnessSection || {
    heading: 'The Goodness of Pure Spices',
    description:
      'Discover authentic flavour with carefully selected ingredients, traditional processing and quality you can taste.',
    image: '/images/banners/hero-spices.jpg',
    points: [
      'Carefully sourced ingredients',
      'Traditional processing methods',
      'Freshness sealed packaging',
      'Quality checked products',
    ],
  };

  const bulkBanner = settings?.bulkBanner || {
    heading: 'Need Spices in Bulk?',
    subtitle: 'Special pricing for hotels, restaurants, retailers and businesses.',
    image: '/images/banners/hero-spices.jpg',
    buttonText: 'Bulk Enquiry',
  };

  const whatsapp = (settings?.whatsapp || process.env.NEXT_PUBLIC_WHATSAPP || '').replace(/\D/g, '');

  // Bind promo tiles to live MongoDB category images when available
  const catBySlug = Object.fromEntries(categories.map((c) => [c.slug, c]));

  return (
    <div className="bg-[#F6EFE6]">
      {/* 03 & 04: Editorial Hero Banner + Brand Trust Features */}
      <HomeHero
        banners={banners}
        trustFeatures={settings?.trustFeatures || []}
      />

      {/* 05: Shop by Category (mobile dual-row auto-scroll marquee, desktop 6-col grid) */}
      <ShopByCategorySection categories={categories} />

      {/* 06: Bestselling Products */}
      <section className="py-12 sm:py-16 lg:py-[80px] bg-[#F6EFE6]">
        <div className="sy-container">
          <FadeUp className="flex items-end justify-between gap-3 mb-7 sm:mb-9">
            <div className="text-left min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="h-[2px] w-6 sm:w-7 bg-[#A66A3F] rounded-full shrink-0" />
                <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.18em] sm:tracking-[0.2em] text-[#A66A3F]">
                  Kitchen Favourites
                </span>
              </div>
              <h2 className="text-[24px] sm:text-[36px] font-bold tracking-tight text-[#2B1B15] leading-tight">
                Bestselling Products
              </h2>
            </div>
            <Link
              href="/products?sort=popular"
              className="inline-flex items-center gap-1 sm:gap-1.5 text-xs sm:text-sm font-semibold text-[#5B3A2D] hover:text-[#452A20] hover:gap-2 transition-all shrink-0 whitespace-nowrap pb-1"
            >
              View All <ArrowRight size={15} />
            </Link>
          </FadeUp>

          {bestSellers.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-[16px] border border-[#E8D8C8]">
              <p className="text-sm text-[#705B4F]">No bestselling spices yet. Mark products as Bestseller in Admin.</p>
              <Link href="/products" className="btn-primary inline-flex items-center gap-2 text-sm mt-4">
                Browse All Spices <ArrowRight size={15} />
              </Link>
            </div>
          ) : (
            <StaggerGrid className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-6">
              {bestSellers.map((p, idx) => (
                <StaggerItem key={p._id}>
                  <ProductCard product={toCardProduct(p)} priority={idx < 2} badge="Bestseller" />
                </StaggerItem>
              ))}
            </StaggerGrid>
          )}
        </div>
      </section>

      {/* 08: Why Choose SpiceYard ("The Goodness of Pure Spices") */}
      <section className="py-14 sm:py-20 lg:py-[88px] bg-[#FFFFFF]">
        <div className="sy-container">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <FadeUp className="lg:col-span-6">
              <div className="relative aspect-[4/3] rounded-[22px] overflow-hidden border border-[#E8D8C8] bg-[#F0E2D2] shadow-soft">
                <Image
                  src={goodness.image || '/images/banners/hero-spices.jpg'}
                  alt={goodness.heading}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
            </FadeUp>

            <FadeUp delay={0.1} className="lg:col-span-6 space-y-5">
              <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#A66A3F]">
                Why Choose SpiceYard
              </span>
              <h2 className="text-[30px] sm:text-[40px] font-bold tracking-tight leading-[1.12] text-[#2B1B15]">
                {goodness.heading}
              </h2>
              <p className="text-[15px] sm:text-base text-[#705B4F] leading-relaxed max-w-[52ch]">
                {goodness.description}
              </p>

              <ul className="grid sm:grid-cols-2 gap-3.5 pt-2">
                {(goodness.points || []).map((pt) => (
                  <li
                    key={pt}
                    className="flex items-center gap-3 p-3.5 rounded-[12px] bg-[#F6EFE6] border border-[#E8D8C8]"
                  >
                    <CheckCircle2 size={18} className="text-[#477A45] shrink-0" />
                    <span className="text-sm font-semibold text-[#2B1B15]">{pt}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-3">
                <Link
                  href="/about"
                  className="btn-primary inline-flex items-center gap-2 text-sm"
                >
                  Learn Our Story <ArrowRight size={15} />
                </Link>
              </div>
            </FadeUp>
          </div>
        </div>
      </section>

      {/* 09: Special Offers and Combo Products ("Bring Home More Flavour") */}
      {combos.length > 0 && (
        <section className="py-14 sm:py-20 bg-[#5B3A2D] text-[#F6EFE6]">
          <div className="sy-container">
            <FadeUp className="text-center mb-10">
              <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#D8B28C]">
                Value Bundles
              </span>
              <h2 className="mt-2 text-[28px] sm:text-[38px] font-bold tracking-tight text-white">
                Bring Home More Flavour
              </h2>
              <SectionDivider light className="mt-3" />
            </FadeUp>

            <div className="grid md:grid-cols-3 gap-6">
              {combos.map((c) => {
                const savings = c.originalPrice > c.comboPrice ? c.originalPrice - c.comboPrice : 0;
                return (
                  <FadeUp key={c._id}>
                    <div className="bg-[#FFFFFF] text-[#2B1B15] rounded-[18px] overflow-hidden border border-[#E8D8C8] flex flex-col h-full">
                      <div className="relative aspect-[4/3] bg-[#F6EFE6]">
                        <Image
                          src={c.images?.[0] || '/images/products/turmeric-powder.jpg'}
                          alt={c.name}
                          fill
                          sizes="(max-width: 768px) 100vw, 33vw"
                          className="object-contain p-3"
                        />
                        {savings > 0 && (
                          <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-[6px] bg-[#477A45] text-white text-xs font-semibold">
                            <Tag size={12} /> Save {formatINR(savings)}
                          </span>
                        )}
                      </div>
                      <div className="p-5 flex flex-col flex-1">
                        <h3 className="text-lg font-bold text-[#2B1B15]">{c.name}</h3>
                        {c.description && (
                          <p className="text-sm text-[#705B4F] mt-1 line-clamp-2">{c.description}</p>
                        )}
                        <div className="flex items-baseline gap-2.5 mt-4">
                          <span className="text-xl font-bold text-[#5B3A2D]">{formatINR(c.comboPrice)}</span>
                          {savings > 0 && (
                            <span className="text-sm text-[#705B4F] line-through">{formatINR(c.originalPrice)}</span>
                          )}
                        </div>
                        <Link
                          href={`/combo/${c.slug}`}
                          className="mt-4 btn-primary text-center text-sm inline-flex items-center justify-center gap-2"
                        >
                          <PackageCheck size={16} /> View Bundle
                        </Link>
                      </div>
                    </div>
                  </FadeUp>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 07: Category Promotional Cards (3 wide photographic tiles) */}
      <section className="py-12 sm:py-16 bg-[#F6EFE6]">
        <div className="sy-container">
          <div className="grid md:grid-cols-3 gap-5">
            {PROMO_TILES.map((tile) => {
              const liveCat = catBySlug[tile.fallbackSlug];
              const imgSrc = liveCat?.image || tile.image;
              return (
                <FadeUp key={tile.title}>
                  <Link
                    href={liveCat ? `/category/${liveCat.slug}` : tile.href}
                    className="group relative block h-[220px] sm:h-[240px] rounded-[18px] overflow-hidden border border-[#E8D8C8]"
                  >
                    <Image
                      src={imgSrc}
                      alt={tile.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div
                      className="absolute inset-0"
                      style={{
                        background:
                          'linear-gradient(180deg, rgba(43,27,21,0.12) 0%, rgba(43,27,21,0.78) 100%)',
                      }}
                    />
                    <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 flex items-end justify-between gap-3">
                      <div>
                        <h3 className="text-xl font-bold text-white">{tile.title}</h3>
                        <p className="text-xs sm:text-sm text-[#F6EFE6]/85 mt-0.5">{tile.subtitle}</p>
                      </div>
                      <span className="w-9 h-9 rounded-full bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center text-white shrink-0 group-hover:bg-[#5B3A2D] group-hover:border-[#5B3A2D] transition-colors">
                        <ArrowRight size={16} />
                      </span>
                    </div>
                  </Link>
                </FadeUp>
              );
            })}
          </div>
        </div>
      </section>

      {/* 10: New Arrivals ("Fresh From SpiceYard") */}
      <section className="py-12 sm:py-16 lg:py-[80px] bg-[#FFFFFF]">
        <div className="sy-container">
          <FadeUp className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9">
            <div>
              <div className="flex items-center gap-2.5 mb-1.5">
                <span className="h-[2px] w-7 bg-[#A66A3F] rounded-full" />
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A66A3F]">
                  Just Stocked
                </span>
              </div>
              <h2 className="text-[28px] sm:text-[36px] font-bold tracking-tight text-[#2B1B15]">
                Fresh From SpiceYard
              </h2>
            </div>
            <Link
              href="/products?sort=newest"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5B3A2D] hover:gap-2.5 transition-all"
            >
              View All <ArrowRight size={16} />
            </Link>
          </FadeUp>

          {newArrivals.length === 0 ? (
            <p className="text-sm text-[#705B4F] py-8 text-center">New arrivals will appear here shortly.</p>
          ) : (
            <StaggerGrid className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
              {newArrivals.map((p) => (
                <StaggerItem key={p._id}>
                  <ProductCard product={toCardProduct(p)} badge={p.isNewArrival ? 'New' : null} />
                </StaggerItem>
              ))}
            </StaggerGrid>
          )}
        </div>
      </section>

      {/* 12: Customer Reviews (only real approved reviews from MongoDB — zero fake reviews) */}
      {reviews.length > 0 && (
        <section className="py-14 sm:py-20 bg-[#F6EFE6]">
          <div className="sy-container">
            <FadeUp className="text-center mb-10">
              <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#A66A3F]">
                Customer Stories
              </span>
              <h2 className="mt-1.5 text-[28px] sm:text-[36px] font-bold tracking-tight text-[#2B1B15]">
                Loved in Every Kitchen
              </h2>
              <SectionDivider className="mt-3" />
            </FadeUp>

            <div className="flex md:grid md:grid-cols-3 gap-5 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-2">
              {reviews.map((r) => (
                <div
                  key={r._id}
                  className="snap-start shrink-0 w-[84%] sm:w-[60%] md:w-auto bg-[#FFFFFF] rounded-[16px] border border-[#E8D8C8] p-6 flex flex-col"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-11 h-11 rounded-full bg-[#F0E2D2] border border-[#D8B28C] flex items-center justify-center text-[#5B3A2D] font-bold text-base shrink-0">
                      {(r.customerName || 'C').charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[#2B1B15]">{r.customerName}</p>
                      <div className="flex items-center gap-0.5 mt-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            size={13}
                            className={i < Math.round(r.rating || 5) ? 'text-[#D99A32] fill-[#D99A32]' : 'text-[#E8D8C8]'}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                  <p className="text-sm text-[#705B4F] leading-relaxed flex-1">
                    &ldquo;{r.comment}&rdquo;
                  </p>
                  <div className="mt-4 pt-3 border-t border-[#E8D8C8]/70 flex items-center justify-between text-xs text-[#705B4F]">
                    <span>{r.isVerifiedPurchase ? 'Verified Buyer' : r.product?.name || 'SpiceYard Customer'}</span>
                    {r.createdAt && (
                      <span>{new Date(r.createdAt).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 13: Bulk Order CTA (same desktop horizontal style on mobile & desktop) */}
      <section className="py-10 sm:py-14 bg-[#FFFFFF]">
        <div className="sy-container">
          <FadeUp className="relative overflow-hidden rounded-[20px] sm:rounded-[22px] bg-[#452A20] border border-[#5B3A2D] flex items-center min-h-[210px] sm:min-h-[260px] lg:min-h-[300px]">
            {/* Right image blended into dark brown across ALL screen sizes */}
            <div className="pointer-events-none absolute inset-y-0 right-0 w-[62%] sm:w-[54%] lg:w-1/2">
              <Image
                src={bulkBanner.image || '/images/banners/hero-spices.jpg'}
                alt="Spiceyard bulk spices"
                fill
                sizes="(max-width: 640px) 62vw, 50vw"
                className="object-cover object-right"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(to right, #452A20 0%, rgba(69,42,32,0.88) 28%, rgba(69,42,32,0.28) 58%, rgba(69,42,32,0) 100%)',
                }}
              />
            </div>

            <div className="relative z-10 w-[78%] sm:w-[64%] lg:w-[54%] p-5 sm:p-10 lg:p-12">
              <span className="text-[10px] sm:text-xs font-semibold uppercase tracking-[0.2em] text-[#D8B28C]">
                Wholesale &amp; B2B
              </span>
              <h2 className="mt-1.5 sm:mt-2 text-[22px] sm:text-[32px] lg:text-[38px] font-bold text-white leading-tight">
                {bulkBanner.heading}
              </h2>
              <p className="mt-2 sm:mt-2.5 text-[12px] sm:text-sm lg:text-base text-[#F6EFE6]/85 max-w-md leading-snug sm:leading-relaxed">
                {bulkBanner.subtitle}
              </p>
              <div className="mt-4 sm:mt-7 flex flex-wrap gap-2 sm:gap-3">
                <Link
                  href="/bulk-enquiry"
                  className="inline-flex items-center gap-1.5 sm:gap-2 px-4 py-2 sm:px-6 sm:py-3 rounded-[9px] sm:rounded-[10px] bg-[#D8B28C] hover:bg-[#F0E2D2] text-[#2B1B15] text-xs sm:text-sm font-bold transition-colors whitespace-nowrap"
                >
                  {bulkBanner.buttonText || 'Bulk Enquiry'} <ArrowRight size={14} />
                </Link>
                {whatsapp && (
                  <a
                    href={`https://wa.me/${whatsapp}?text=${encodeURIComponent('Hi Spiceyard, I would like to request bulk spice pricing.')}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 sm:gap-2 px-3.5 py-2 sm:px-6 sm:py-3 rounded-[9px] sm:rounded-[10px] bg-[#452A20]/70 border border-[#D8B28C]/55 hover:bg-[#5B3A2D] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
                  >
                    <MessageCircle size={14} /> WhatsApp
                  </a>
                )}
              </div>
            </div>
          </FadeUp>
        </div>
      </section>

      {/* 14: Newsletter */}
      <NewsletterSection />
    </div>
  );
}
