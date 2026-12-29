'use client';

import { useEffect, useState } from 'react';
import { Leaf } from 'lucide-react';

const DEFAULT_MESSAGES = [
  'Free Shipping on Orders Above ₹499 | 100% Pure & Natural Spices | Farm to Kitchen',
];

export default function CouponMarquee({ initialMarquee = null }) {
  const [marquee, setMarquee] = useState(initialMarquee);

  useEffect(() => {
    if (initialMarquee) return;
    fetch('/api/admin/settings')
      .then((r) => r.json())
      .then((d) => {
        if (d.settings?.marquee) setMarquee(d.settings.marquee);
      })
      .catch(() => {});
  }, [initialMarquee]);

  if (marquee && marquee.enabled === false) return null;
  const messages = (marquee?.messages || []).filter(Boolean);
  const activeMessages = messages.length > 0 ? messages : DEFAULT_MESSAGES;

  // Single centered message when only 1 exists; smooth marquee when multiple
  if (activeMessages.length === 1) {
    return (
      <div className="bg-[#452A20] text-[#F6EFE6] text-[11px] sm:text-xs font-medium py-2 px-4">
        <div className="sy-container flex items-center justify-center gap-2 text-center tracking-wide">
          <Leaf size={12} className="text-[#D8B28C] shrink-0" />
          <span className="truncate sm:whitespace-normal">{activeMessages[0]}</span>
        </div>
      </div>
    );
  }

  const half = Array(Math.ceil(6 / activeMessages.length)).fill(activeMessages).flat();
  const items = [...half, ...half];

  return (
    <div className="relative overflow-hidden bg-[#452A20] text-[#F6EFE6] py-2">
      <div
        className="pointer-events-none absolute left-0 top-0 bottom-0 w-10 z-10"
        style={{ background: 'linear-gradient(to right, #452A20, transparent)' }}
      />
      <div
        className="pointer-events-none absolute right-0 top-0 bottom-0 w-10 z-10"
        style={{ background: 'linear-gradient(to left, #452A20, transparent)' }}
      />
      <div className="flex animate-marquee whitespace-nowrap w-max">
        {items.map((text, i) => (
          <span
            key={i}
            className="inline-flex items-center gap-2 text-[11px] sm:text-xs font-medium tracking-wide px-8"
          >
            <Leaf size={12} className="text-[#D8B28C] shrink-0" />
            {text}
          </span>
        ))}
      </div>
    </div>
  );
}
