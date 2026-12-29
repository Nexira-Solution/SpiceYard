'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { SectionDivider } from '@/components/SpiceFlowerIcon';
import { FadeUp, StaggerGrid, StaggerItem } from '@/components/HomeMotion';

function AutoScrollCategoryRow({ items, direction = 'ltr', paused }) {
  const trackRef = useRef(null);
  const pausedRef = useRef(paused);
  const draggingRef = useRef(false);
  const resumeTimerRef = useRef(null);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  // Duplicate list so seamless infinite scrolling works in both directions
  const looped = [...items, ...items, ...items];

  useEffect(() => {
    const el = trackRef.current;
    if (!el || !items.length) return;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    // Start in the middle copy so both directions can wrap immediately
    const setStart = () => {
      const third = el.scrollWidth / 3;
      if (third > 0) el.scrollLeft = third;
    };
    const initTimer = setTimeout(setStart, 60);

    let rafId;
    const speed = direction === 'ltr' ? -0.55 : 0.55; // ltr moves cards left->right; rtl moves cards right->left

    const tick = () => {
      if (!pausedRef.current && !draggingRef.current) {
        const third = el.scrollWidth / 3;
        if (third > 0) {
          el.scrollLeft += speed;
          if (el.scrollLeft >= third * 2) el.scrollLeft -= third;
          else if (el.scrollLeft <= 0) el.scrollLeft += third;
        }
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      clearTimeout(initTimer);
      clearTimeout(resumeTimerRef.current);
      cancelAnimationFrame(rafId);
    };
  }, [items.length, direction]);

  function handlePointerDown() {
    draggingRef.current = true;
    clearTimeout(resumeTimerRef.current);
  }

  function handlePointerUp() {
    clearTimeout(resumeTimerRef.current);
    resumeTimerRef.current = setTimeout(() => {
      draggingRef.current = false;
    }, 1200);
  }

  return (
    <div
      ref={trackRef}
      onTouchStart={handlePointerDown}
      onTouchEnd={handlePointerUp}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onScroll={() => {
        const el = trackRef.current;
        if (!el) return;
        const third = el.scrollWidth / 3;
        if (third <= 0) return;
        if (el.scrollLeft >= third * 2 + 20) el.scrollLeft -= third;
        else if (el.scrollLeft <= 0) el.scrollLeft += third;
      }}
      className="flex gap-2.5 overflow-x-auto no-scrollbar px-3 select-none"
      style={{ WebkitOverflowScrolling: 'touch' }}
    >
      {looped.map((cat, idx) => (
        <Link
          key={`${cat._id}-${idx}`}
          href={`/category/${cat.slug}`}
          draggable={false}
          className="group shrink-0 w-[calc((100vw-44px)/3)] min-w-[108px] max-w-[180px] bg-[#F6EFE6] active:bg-[#F0E2D2] rounded-[14px] border border-[#E8D8C8] p-2.5 text-center transition-colors"
        >
          <div className="relative aspect-square rounded-[10px] overflow-hidden bg-[#F0E2D2] mb-2">
            <Image
              src={cat.image || '/images/categories/whole-spices.jpg'}
              alt={cat.name}
              fill
              sizes="(max-width: 1024px) 32vw, 180px"
              className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
            />
          </div>
          <h3 className="text-[11.5px] sm:text-[13px] font-bold text-[#2B1B15] leading-tight line-clamp-2">
            {cat.name}
          </h3>
        </Link>
      ))}
    </div>
  );
}

export default function ShopByCategorySection({ categories = [] }) {
  const [sectionPaused, setSectionPaused] = useState(false);

  // Split categories into 2 balanced rows for mobile marquee (minimum 3 cards per row)
  const mid = Math.ceil(categories.length / 2);
  let row1 = categories.slice(0, mid);
  let row2 = categories.slice(mid);
  if (row1.length < 3 && categories.length > 0) {
    while (row1.length < 3) row1 = [...row1, ...categories].slice(0, Math.max(3, categories.length));
  }
  if (row2.length === 0) {
    row2 = [...row1].reverse();
  } else if (row2.length < 3) {
    while (row2.length < 3) row2 = [...row2, ...categories].slice(0, Math.max(3, row2.length + categories.length));
  }

  return (
    <section
      className="py-10 sm:py-16 lg:py-[80px] bg-[#FFFFFF] overflow-hidden"
      onMouseEnter={() => setSectionPaused(true)}
      onMouseLeave={() => setSectionPaused(false)}
    >
      <div className="sy-container">
        <FadeUp className="text-center mb-7 sm:mb-12">
          <h2 className="text-[26px] sm:text-[36px] font-bold tracking-tight text-[#2B1B15]">
            Shop by Category
          </h2>
          <SectionDivider className="mt-2.5 sm:mt-3" />
        </FadeUp>
      </div>

      {categories.length === 0 ? (
        <p className="text-center text-sm text-[#705B4F] py-8 px-4">
          Categories will appear here once added in the admin dashboard.
        </p>
      ) : (
        <>
          {/* Mobile & Tablet: Exactly 2 rows, 3 visible per row, opposing auto-scroll + manual scroll, pauses on hover */}
          <div className="lg:hidden space-y-3">
            <AutoScrollCategoryRow items={row1} direction="ltr" paused={sectionPaused} />
            <AutoScrollCategoryRow items={row2} direction="rtl" paused={sectionPaused} />
          </div>

          {/* Desktop: Clean 6-column horizontal grid */}
          <div className="hidden lg:block sy-container">
            <StaggerGrid className="grid grid-cols-6 gap-5">
              {categories.map((cat) => (
                <StaggerItem key={cat._id}>
                  <Link
                    href={`/category/${cat.slug}`}
                    className="group block h-full bg-[#F6EFE6] hover:bg-[#F0E2D2] rounded-[16px] border border-[#E8D8C8] hover:border-[#D8B28C] p-4 text-center transition-all duration-300"
                  >
                    <div className="relative aspect-square rounded-[12px] overflow-hidden bg-[#F0E2D2] mb-3.5">
                      <Image
                        src={cat.image || '/images/categories/whole-spices.jpg'}
                        alt={cat.name}
                        fill
                        sizes="180px"
                        className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <h3 className="text-[15px] font-bold text-[#2B1B15] leading-snug group-hover:text-[#5B3A2D] transition-colors">
                      {cat.name}
                    </h3>
                  </Link>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </div>
        </>
      )}
    </section>
  );
}
