'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight, Leaf, FlaskConicalOff, Truck, Award } from 'lucide-react';

const TRUST_ICONS = [Leaf, FlaskConicalOff, Truck, Award];

const DEFAULT_SLIDE = {
  _id: 'default-hero',
  title: 'Pure Spices Authentic Taste for Every Kitchen',
  subtitle:
    'Handpicked, sun-dried & naturally processed spices and masalas for richer, fresher, healthier meals.',
  image: '/images/banners/hero-spices.jpg',
  mobileImage: '/images/banners/hero-spices.jpg',
  buttonText: 'Shop All Products',
  link: '/products',
};

export default function HomeHero({ banners = [], trustFeatures = [] }) {
  const slides = banners.length > 0 ? banners : [DEFAULT_SLIDE];
  const [index, setIndex] = useState(0);

  const count = slides.length;

  useEffect(() => {
    if (count < 2) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % count), 5500);
    return () => clearInterval(t);
  }, [count]);

  const active = slides[index % count] || DEFAULT_SLIDE;
  const features =
    trustFeatures?.length >= 4
      ? trustFeatures.slice(0, 4)
      : ['100% Natural', 'No Added Preservatives', 'Farm to Kitchen', 'Premium Quality'];

  const titleWords = (active.title || DEFAULT_SLIDE.title).split(' ');
  const splitAt = Math.max(1, titleWords.length - 2);
  const headPart = titleWords.slice(0, splitAt).join(' ');
  const accentPart = titleWords.slice(splitAt).join(' ');

  return (
    <section className="relative bg-[#F6EFE6] overflow-hidden border-b border-[#E8D8C8]">
      <div className="relative max-w-[1440px] mx-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={active._id || index}
            initial={{ opacity: 0.25 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0.25 }}
            transition={{ duration: 0.45 }}
            className="relative flex items-center min-h-[250px] sm:min-h-[380px] lg:min-h-[560px] overflow-hidden"
          >
            {/* Right editorial spice photography — locked to same desktop right-split ratio on ALL screens */}
            <div className="pointer-events-none absolute inset-y-0 right-0 w-[62%] sm:w-[56%] lg:w-[52%] overflow-hidden">
              <Image
                src={active.image || '/images/banners/hero-spices.jpg'}
                alt={active.title || 'Spiceyard pure Indian spices'}
                fill
                sizes="(max-width: 640px) 62vw, (max-width: 1024px) 56vw, 52vw"
                priority
                className="object-cover object-right"
              />
              {/* Smooth cream blend on left edge so image merges identically on mobile, tablet & desktop */}
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(to right, #F6EFE6 0%, rgba(246,239,230,0.88) 22%, rgba(246,239,230,0.32) 48%, rgba(246,239,230,0) 78%)',
                }}
              />
            </div>

            {/* Left content — same composition across mobile, tablet & desktop */}
            <div className="relative z-10 w-[72%] sm:w-[62%] lg:w-[52%] px-4 sm:px-8 lg:px-14 py-7 sm:py-12 lg:py-16">
              <motion.span
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="inline-flex items-center gap-1.5 text-[9.5px] sm:text-[11px] lg:text-xs font-semibold uppercase tracking-[0.18em] sm:tracking-[0.22em] text-[#A66A3F] mb-2 sm:mb-4"
              >
                <Leaf size={12} className="shrink-0" /> Pure &amp; Natural Spices
              </motion.span>

              <motion.h1
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.48, delay: 0.05 }}
                className="text-[22px] sm:text-[40px] lg:text-[56px] font-extrabold leading-[1.08] tracking-[-0.025em] text-[#2B1B15]"
              >
                {headPart}{' '}
                <span className="text-[#A66A3F]">{accentPart}</span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.48, delay: 0.1 }}
                className="mt-2.5 sm:mt-4 lg:mt-5 text-[11.5px] sm:text-[15px] lg:text-[17px] text-[#705B4F] leading-snug sm:leading-relaxed max-w-[44ch] line-clamp-3 sm:line-clamp-none"
              >
                {active.subtitle || DEFAULT_SLIDE.subtitle}
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.16 }}
                className="mt-4 sm:mt-7 lg:mt-8 flex flex-wrap items-center gap-2 sm:gap-3.5"
              >
                <Link
                  href={active.link || '/products'}
                  className="inline-flex items-center gap-1.5 sm:gap-2.5 px-3.5 py-2 sm:px-6 sm:py-3 lg:px-7 lg:py-3.5 rounded-[8px] sm:rounded-[10px] bg-[#5B3A2D] hover:bg-[#452A20] text-white text-[11px] sm:text-sm lg:text-[15px] font-semibold shadow-[0_10px_20px_-10px_rgba(91,58,45,0.5)] transition-all whitespace-nowrap"
                >
                  {active.buttonText || 'Shop All Products'}
                  <ArrowRight size={14} className="shrink-0" />
                </Link>
                <Link
                  href="/bulk-enquiry"
                  className="inline-flex items-center gap-1.5 px-3 py-2 sm:px-6 sm:py-3 lg:px-7 lg:py-3.5 rounded-[8px] sm:rounded-[10px] bg-white/85 hover:bg-[#F0E2D2] text-[#2B1B15] border border-[#5B3A2D]/30 text-[11px] sm:text-sm lg:text-[15px] font-semibold transition-all whitespace-nowrap"
                >
                  Bulk Enquiry
                </Link>
              </motion.div>

              {/* Desktop inline trust strip */}
              <div className="hidden lg:grid mt-10 pt-6 border-t border-[#E8D8C8] grid-cols-4 gap-x-4 gap-y-4">
                {features.map((label, i) => {
                  const Icon = TRUST_ICONS[i % TRUST_ICONS.length];
                  return (
                    <div key={label} className="flex items-center gap-2.5">
                      <span className="w-8 h-8 rounded-full bg-[#F0E2D2] border border-[#E8D8C8] flex items-center justify-center text-[#5B3A2D] shrink-0">
                        <Icon size={15} strokeWidth={1.8} />
                      </span>
                      <span className="text-[12px] font-semibold text-[#2B1B15] leading-tight">
                        {label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Mobile/Tablet compact trust strip directly below banner */}
        <div className="lg:hidden px-4 py-3.5 border-t border-[#E8D8C8] bg-[#F6EFE6] grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {features.map((label, i) => {
            const Icon = TRUST_ICONS[i % TRUST_ICONS.length];
            return (
              <div key={label} className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-full bg-[#F0E2D2] border border-[#E8D8C8] flex items-center justify-center text-[#5B3A2D] shrink-0">
                  <Icon size={13} strokeWidth={1.8} />
                </span>
                <span className="text-[11px] font-semibold text-[#2B1B15] leading-tight">
                  {label}
                </span>
              </div>
            );
          })}
        </div>

        {/* Carousel controls only when multiple banners exist */}
        {count > 1 && (
          <>
            <button
              type="button"
              onClick={() => setIndex((i) => (i - 1 + count) % count)}
              aria-label="Previous banner"
              className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/90 hover:bg-white border border-[#E8D8C8] items-center justify-center text-[#5B3A2D] shadow-sm transition"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              onClick={() => setIndex((i) => (i + 1) % count)}
              aria-label="Next banner"
              className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/90 hover:bg-white border border-[#E8D8C8] items-center justify-center text-[#5B3A2D] shadow-sm transition"
            >
              <ChevronRight size={18} />
            </button>
            <div className="flex items-center justify-center gap-2 pb-4 lg:pb-0 lg:absolute lg:bottom-5 lg:left-1/2 lg:-translate-x-1/2 z-20">
              {slides.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`Slide ${i + 1}`}
                  className={`h-2 rounded-full transition-all ${
                    i === index ? 'w-7 bg-[#5B3A2D]' : 'w-2 bg-[#D8B28C]'
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
