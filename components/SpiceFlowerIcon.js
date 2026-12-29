'use client';

import Image from 'next/image';

// Subtle section divider featuring the authentic SpiceYard star-anise logo asset
// (preserves aspect ratio with object-contain and never recreates the mark)
export function SectionDivider({ light = false, className = '' }) {
  const lineColor = light ? 'rgba(216,178,140,0.45)' : '#E8D8C8';
  return (
    <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden="true">
      <span className="h-px w-10 sm:w-14" style={{ background: lineColor }} />
      <span className="relative w-5 h-5 shrink-0 opacity-85">
        <Image
          src="/logo.png?v=spiceyard"
          alt=""
          fill
          sizes="20px"
          className={`object-contain object-top ${light ? 'brightness-0 invert opacity-75' : ''}`}
          style={{ objectPosition: 'center 15%' }}
        />
      </span>
      <span className="h-px w-10 sm:w-14" style={{ background: lineColor }} />
    </div>
  );
}
