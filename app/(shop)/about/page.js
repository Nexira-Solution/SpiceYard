import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowRight, Leaf, ShieldCheck, Sprout, Sparkles,
  MapPin, Phone, Mail, MessageCircle, Award,
} from 'lucide-react';
import { dbConnect } from '@/lib/mongodb';
import Settings from '@/models/Settings';
import { FadeUp, StaggerGrid, StaggerItem } from '@/components/HomeMotion';
import HarvestTimeline from '@/components/HarvestTimeline';

export const revalidate = 300;

export const metadata = {
  title: 'About Us',
  description: 'Discover the story of Spiceyard — pure, handpicked and naturally processed Indian spices and masalas from Chennai.',
  alternates: { canonical: '/about' },
};

const PROMISES = [
  {
    num: '01',
    icon: Leaf,
    title: 'Single-Origin Purity',
    desc: 'Whole spices and masalas selected for natural colour, rich aroma and authentic taste — never diluted with fillers.',
  },
  {
    num: '02',
    icon: ShieldCheck,
    title: 'Zero Artificial Additives',
    desc: 'No synthetic dyes, no chemical preservatives, and no unnecessary anti-caking agents in any Spiceyard pouch.',
  },
  {
    num: '03',
    icon: Sprout,
    title: 'Traditional Craft',
    desc: 'Thoughtful cleaning, sun-drying and small-batch roasting methods that respect classic Indian kitchen standards.',
  },
  {
    num: '04',
    icon: Sparkles,
    title: 'Freshness Locked In',
    desc: 'Hygienically packed to protect essential oils so the aroma hits you the moment you open the seal.',
  },
];

const JOURNEY_STEPS = [
  {
    step: '01',
    tag: 'Origin',
    title: 'Careful Sourcing',
    desc: 'Every spice begins with handpicked whole ingredients sourced for bold fragrance, colour and peak freshness.',
  },
  {
    step: '02',
    tag: 'Preparation',
    title: 'Sun-Dried & Hand-Sorted',
    desc: 'Naturally dried and cleaned to remove impurities while keeping delicate essential oils and potency intact.',
  },
  {
    step: '03',
    tag: 'Craft',
    title: 'Small-Batch Processing',
    desc: 'Ground and blended in small, fresh batches so every masala delivers deep flavour without bitter overheating.',
  },
  {
    step: '04',
    tag: 'Delivery',
    title: 'Sealed for Your Kitchen',
    desc: 'Packed cleanly and dispatched across India so Spiceyard arrives kitchen-ready at your doorstep.',
  },
];

async function getStoreSettings() {
  try {
    await dbConnect();
    const s = await Settings.findOne({ key: 'global' }).lean();
    return s ? JSON.parse(JSON.stringify(s)) : null;
  } catch {
    return null;
  }
}

export default async function AboutPage() {
  const settings = await getStoreSettings();
  const storeName = settings?.storeName || 'Spiceyard';
  const tagline = settings?.tagline || 'SPICES AND BEYOND';
  const email = settings?.email || 'pepper.spicetree@gmail.com';
  const phone = settings?.phone || '9941984000';
  const whatsapp = String(settings?.whatsapp || '919941984000').replace(/\D/g, '');
  const address =
    settings?.address || '25 3rd cross street extension Vijaynagar velachery chennai 42';

  return (
    <div className="bg-[#F6EFE6] overflow-x-hidden">
      {/* 1. Full-Bleed Editorial Hero */}
      <section className="relative min-h-[460px] sm:min-h-[540px] flex items-center overflow-hidden bg-[#2B1B15]">
        <Image
          src="/images/banners/hero-spices.jpg"
          alt={`${storeName} — whole spices and masalas`}
          fill
          sizes="100vw"
          priority
          className="object-cover object-center opacity-55 scale-[1.02]"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(105deg, rgba(43,27,21,0.92) 0%, rgba(69,42,32,0.78) 48%, rgba(43,27,21,0.38) 100%)',
          }}
        />

        <div className="relative w-full sy-container py-16 sm:py-24">
          <div className="max-w-2xl text-left space-y-5">
            <FadeUp>
              <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-[#F6EFE6]/12 border border-[#D8B28C]/35 backdrop-blur-sm">
                <span className="relative w-6 h-6 rounded-full bg-[#F6EFE6] overflow-hidden shrink-0">
                  <Image src="/logo.png?v=spiceyard" alt={storeName} fill sizes="24px" className="object-contain p-0.5" />
                </span>
                <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#F0E2D2]">
                  {storeName} · {tagline}
                </span>
              </div>
            </FadeUp>

            <FadeUp delay={0.08}>
              <h1 className="text-[38px] sm:text-[54px] lg:text-[62px] font-extrabold leading-[1.04] tracking-tight text-white">
                Honest Spices.{' '}
                <span className="text-[#D8B28C]">Unforgettable</span> Flavour.
              </h1>
            </FadeUp>

            <FadeUp delay={0.14}>
              <p className="text-base sm:text-lg text-[#F0E2D2]/90 leading-relaxed max-w-xl">
                Built on one simple belief: every pinch that enters your kitchen should smell fresh, taste authentic, and stay completely pure.
              </p>
            </FadeUp>

            <FadeUp delay={0.2}>
              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link
                  href="/products"
                  className="px-7 py-3.5 rounded-[12px] bg-[#D8B28C] hover:bg-[#F0E2D2] text-[#2B1B15] text-sm font-bold inline-flex items-center gap-2 transition-colors"
                >
                  Shop Our Collection <ArrowRight size={16} />
                </Link>
                <Link
                  href="/bulk-enquiry"
                  className="px-7 py-3.5 rounded-[12px] border border-[#D8B28C]/50 hover:bg-white/10 text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors"
                >
                  Bulk &amp; Wholesale
                </Link>
              </div>
            </FadeUp>
          </div>
        </div>
      </section>

      {/* 2. Manifesto + Asymmetric Bento Collage */}
      <section className="py-16 sm:py-24 bg-[#F6EFE6]">
        <div className="sy-container grid lg:grid-cols-12 gap-12 lg:gap-14 items-center">
          {/* Story Copy */}
          <FadeUp className="lg:col-span-6 space-y-6">
            <div className="flex items-center gap-2.5">
              <span className="h-[2px] w-8 bg-[#A66A3F] rounded-full" />
              <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#A66A3F]">
                Our Story
              </span>
            </div>

            <h2 className="text-[30px] sm:text-[42px] font-bold leading-[1.12] tracking-tight text-[#2B1B15]">
              Rooted in Tradition, Packed for Today&apos;s Kitchen
            </h2>

            <blockquote className="pl-5 border-l-4 border-[#A66A3F] text-lg sm:text-xl font-medium text-[#5B3A2D] leading-snug">
              &ldquo;When spices are truly pure, a smaller pinch carries richer aroma, deeper colour, and brighter warmth.&rdquo;
            </blockquote>

            <div className="space-y-4 text-[15px] sm:text-base text-[#705B4F] leading-relaxed max-w-[56ch]">
              <p>
                {storeName} started in Chennai with a straightforward frustration: everyday kitchen spices had lost their soul to fillers, artificial dyes, and long warehouse storage.
              </p>
              <p>
                So we went back to fundamentals — selecting aromatic whole spices, drying them naturally, crafting small-batch masala blends, and sealing them cleanly so every order reaches your pantry fresh and honest.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-3 border-t border-[#E8D8C8]">
              {[
                { label: 'Natural', value: '100%' },
                { label: 'Added Colours', value: 'Zero' },
                { label: 'Dispatch', value: 'All India' },
              ].map((stat) => (
                <div key={stat.label}>
                  <p className="text-2xl sm:text-3xl font-extrabold text-[#5B3A2D]">{stat.value}</p>
                  <p className="text-xs font-medium text-[#705B4F] mt-0.5">{stat.label}</p>
                </div>
              ))}
            </div>
          </FadeUp>

          {/* Bento Image Collage */}
          <FadeUp delay={0.1} className="lg:col-span-6">
            <div className="relative grid grid-cols-12 gap-3.5 sm:gap-4">
              <div className="col-span-7 relative aspect-[4/5] rounded-[22px] overflow-hidden border border-[#E8D8C8] bg-[#F0E2D2] shadow-soft">
                <Image
                  src="/images/categories/whole-spices.jpg"
                  alt="Handpicked whole spices"
                  fill
                  sizes="(max-width: 1024px) 58vw, 30vw"
                  className="object-cover"
                />
              </div>

              <div className="col-span-5 flex flex-col gap-3.5 sm:gap-4">
                <div className="relative flex-1 min-h-[150px] rounded-[20px] overflow-hidden border border-[#E8D8C8] bg-[#F0E2D2] shadow-soft">
                  <Image
                    src="/images/products/turmeric-powder.jpg"
                    alt="Pure turmeric powder"
                    fill
                    sizes="(max-width: 1024px) 40vw, 22vw"
                    className="object-cover"
                  />
                </div>
                <div className="relative flex-1 min-h-[150px] rounded-[20px] overflow-hidden border border-[#E8D8C8] bg-[#F0E2D2] shadow-soft">
                  <Image
                    src="/images/products/black-pepper.jpg"
                    alt="Fresh black pepper"
                    fill
                    sizes="(max-width: 1024px) 40vw, 22vw"
                    className="object-cover"
                  />
                </div>
              </div>

              {/* Floating Seal */}
              <div className="absolute -bottom-4 left-6 sm:left-10 px-4 py-2.5 rounded-[14px] bg-[#5B3A2D] text-white border border-[#D8B28C]/40 shadow-lg flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-full bg-[#D8B28C]/20 flex items-center justify-center text-[#D8B28C]">
                  <Award size={16} />
                </span>
                <div className="leading-tight">
                  <p className="text-xs font-bold">Small-Batch Fresh</p>
                  <p className="text-[10.5px] text-[#F0E2D2]/80">Quality checked every pack</p>
                </div>
              </div>
            </div>
          </FadeUp>
        </div>
      </section>

      {/* 3. Signature Deep-Brown Split Band (What Makes Us Different) */}
      <section className="py-16 sm:py-24 bg-gradient-to-br from-[#452A20] via-[#5B3A2D] to-[#452A20] text-[#F6EFE6]">
        <div className="sy-container grid lg:grid-cols-12 gap-12 items-center">
          <FadeUp className="lg:col-span-5 space-y-4">
            <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#D8B28C]">
              The {storeName} Standard
            </span>
            <h2 className="text-[30px] sm:text-[42px] font-bold leading-[1.1] tracking-tight text-white">
              What Makes Every Pouch Worth Opening
            </h2>
            <p className="text-sm sm:text-base text-[#F0E2D2]/80 leading-relaxed max-w-md">
              Instead of chasing shortcuts, we focus on four quiet habits that protect flavour from raw spice to final seal.
            </p>
          </FadeUp>

          <StaggerGrid className="lg:col-span-7 divide-y divide-[#D8B28C]/20 border-t border-b border-[#D8B28C]/20">
            {PROMISES.map(({ num, icon: Icon, title, desc }) => (
              <StaggerItem key={num}>
                <div className="py-6 sm:py-7 flex items-start gap-4 sm:gap-6 group">
                  <span className="text-xs font-bold tracking-[0.18em] text-[#D8B28C]/80 pt-1.5 shrink-0">
                    {num}
                  </span>
                  <span className="w-11 h-11 rounded-[12px] bg-[#D8B28C]/15 border border-[#D8B28C]/30 flex items-center justify-center text-[#D8B28C] shrink-0 group-hover:bg-[#D8B28C] group-hover:text-[#2B1B15] transition-colors">
                    <Icon size={20} />
                  </span>
                  <div>
                    <h3 className="text-lg sm:text-xl font-bold text-white">{title}</h3>
                    <p className="text-sm sm:text-[15px] text-[#F0E2D2]/80 mt-1.5 leading-relaxed">
                      {desc}
                    </p>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* 4. Alternating Harvest-to-Kitchen Timeline */}
      <section className="py-16 sm:py-24 bg-[#FFFFFF]">
        <div className="sy-container">
          <FadeUp className="text-center max-w-xl mx-auto mb-14">
            <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#A66A3F]">
              Our Craft
            </span>
            <h2 className="mt-2 text-[30px] sm:text-[40px] font-bold tracking-tight text-[#2B1B15]">
              From Harvest to Your Kitchen
            </h2>
          </FadeUp>

          <HarvestTimeline steps={JOURNEY_STEPS} />
        </div>
      </section>

      {/* 5. Visit & Connect Split Card */}
      <section className="py-16 sm:py-20 bg-[#F6EFE6]">
        <div className="sy-container">
          <div className="grid lg:grid-cols-12 gap-6 items-stretch">
            {/* Store Info Card */}
            <FadeUp className="lg:col-span-7 bg-white rounded-[24px] border border-[#E8D8C8] p-7 sm:p-10 shadow-card flex flex-col justify-between gap-7">
              <div className="flex items-center gap-4">
                <div className="relative w-16 h-16 rounded-[16px] bg-[#F6EFE6] border border-[#E8D8C8] overflow-hidden shrink-0">
                  <Image src="/logo.png?v=spiceyard" alt={storeName} fill sizes="64px" className="object-contain p-1.5" />
                </div>
                <div>
                  <h2 className="text-2xl font-extrabold text-[#2B1B15]">{storeName}</h2>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#A66A3F]">
                    {tagline}
                  </p>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4 text-sm">
                <div className="flex items-start gap-3 p-4 rounded-[14px] bg-[#F6EFE6] border border-[#E8D8C8]">
                  <MapPin size={18} className="text-[#A66A3F] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#A66A3F]">Address</p>
                    <p className="text-[#2B1B15] font-medium mt-0.5 leading-snug">{address}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-4 rounded-[14px] bg-[#F6EFE6] border border-[#E8D8C8]">
                  <Mail size={18} className="text-[#A66A3F] shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#A66A3F]">Email</p>
                    <a
                      href={`mailto:${email}`}
                      className="text-[#2B1B15] font-medium hover:text-[#5B3A2D] break-all mt-0.5 block"
                    >
                      {email}
                    </a>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-4 rounded-[14px] bg-[#F6EFE6] border border-[#E8D8C8]">
                  <Phone size={18} className="text-[#A66A3F] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#A66A3F]">Phone</p>
                    <a
                      href={`tel:${phone}`}
                      className="text-[#2B1B15] font-semibold hover:text-[#5B3A2D] mt-0.5 block"
                    >
                      {phone}
                    </a>
                  </div>
                </div>
                {whatsapp && (
                  <a
                    href={`https://wa.me/${whatsapp}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-start gap-3 p-4 rounded-[14px] bg-[#477A45]/10 hover:bg-[#477A45]/15 border border-[#477A45]/25 transition-colors"
                  >
                    <MessageCircle size={18} className="text-[#477A45] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#477A45]">WhatsApp</p>
                      <p className="text-[#2B1B15] font-semibold mt-0.5">Chat with us →</p>
                    </div>
                  </a>
                )}
              </div>
            </FadeUp>

            {/* Action Card */}
            <FadeUp
              delay={0.08}
              className="lg:col-span-5 rounded-[24px] bg-[#5B3A2D] text-white p-7 sm:p-10 flex flex-col justify-between gap-6"
            >
              <div>
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D8B28C]">
                  Bring It Home
                </span>
                <h3 className="mt-2 text-[28px] sm:text-[32px] font-bold leading-[1.12]">
                  Taste the {storeName} Difference
                </h3>
                <p className="mt-3 text-sm sm:text-[15px] text-[#F0E2D2]/85 leading-relaxed">
                  Explore fresh whole spices, everyday powders, and small-batch masalas — or reach out for hotels, retail and bulk orders.
                </p>
              </div>

              <div className="flex flex-col gap-3">
                <Link
                  href="/products"
                  className="w-full text-center px-6 py-3.5 rounded-[12px] bg-[#D8B28C] hover:bg-[#F0E2D2] text-[#2B1B15] text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors"
                >
                  Shop All Products <ArrowRight size={16} />
                </Link>
                <div className="grid grid-cols-2 gap-3">
                  <Link
                    href="/contact"
                    className="text-center px-4 py-3 rounded-[12px] border border-[#D8B28C]/45 hover:bg-[#452A20] text-white text-sm font-semibold transition-colors"
                  >
                    Contact Us
                  </Link>
                  <Link
                    href="/bulk-enquiry"
                    className="text-center px-4 py-3 rounded-[12px] border border-[#D8B28C]/45 hover:bg-[#452A20] text-white text-sm font-semibold transition-colors"
                  >
                    Bulk Enquiry
                  </Link>
                </div>
              </div>
            </FadeUp>
          </div>
        </div>
      </section>
    </div>
  );
}
