'use client';

import { useRef } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';

export default function HarvestTimeline({ steps = [] }) {
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 75%', 'end 65%'],
  });
  const scaleY = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    restDelta: 0.001,
  });

  return (
    <div ref={containerRef} className="relative max-w-4xl mx-auto">
      {/* Base track */}
      <div className="absolute left-5 md:left-1/2 md:-translate-x-1/2 top-4 bottom-4 w-[3px] rounded-full bg-[#E8D8C8]" />

      {/* Scroll-drawn active progress line */}
      <motion.div
        style={{ scaleY, transformOrigin: 'top' }}
        className="absolute left-5 md:left-1/2 md:-translate-x-1/2 top-4 bottom-4 w-[3px] rounded-full bg-gradient-to-b from-[#A66A3F] via-[#5B3A2D] to-[#452A20]"
      />

      <div className="space-y-9 sm:space-y-12">
        {steps.map((item, idx) => {
          const isLeft = idx % 2 === 0;
          return (
            <div key={item.step} className="relative grid md:grid-cols-2 gap-6 items-center">
              {/* Animated node badge */}
              <motion.span
                initial={{ scale: 0.6, opacity: 0 }}
                whileInView={{ scale: 1, opacity: 1 }}
                viewport={{ once: true, amount: 0.5 }}
                transition={{ duration: 0.45, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
                className="absolute left-5 md:left-1/2 -translate-x-1/2 w-11 h-11 rounded-full bg-[#5B3A2D] text-[#D8B28C] text-xs font-extrabold flex items-center justify-center ring-4 ring-white shadow-[0_8px_20px_-6px_rgba(91,58,45,0.45)] z-10"
              >
                {item.step}
              </motion.span>

              {/* Animated step card sliding from its side */}
              <motion.div
                initial={{ opacity: 0, x: isLeft ? -44 : 44, y: 18, scale: 0.97 }}
                whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.6, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                className={`pl-14 md:pl-0 ${
                  isLeft ? 'md:pr-12 md:text-right' : 'md:col-start-2 md:pl-12 md:text-left'
                }`}
              >
                <div className="group bg-[#F6EFE6] hover:bg-[#F0E2D2] rounded-[20px] border border-[#E8D8C8] hover:border-[#D8B28C] p-6 sm:p-7 shadow-[0_8px_26px_-18px_rgba(91,58,45,0.28)] transition-all duration-300">
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-white border border-[#E8D8C8] text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#A66A3F] mb-2.5">
                    {item.tag}
                  </span>
                  <h3 className="text-lg sm:text-xl font-bold text-[#2B1B15] group-hover:text-[#5B3A2D] transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#705B4F] mt-2 leading-relaxed">{item.desc}</p>
                </div>
              </motion.div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
