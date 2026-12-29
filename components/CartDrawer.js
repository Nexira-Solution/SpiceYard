'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart, cartKey, formatSelections } from './CartContext';
import { formatINR } from '@/lib/utils';

export default function CartDrawer() {
  const {
    items,
    drawerOpen,
    closeDrawer,
    updateQty,
    removeItem,
    subtotal,
    count,
  } = useCart();

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') closeDrawer();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [drawerOpen, closeDrawer]);

  const freeShipThreshold = 499;
  const remaining = Math.max(0, freeShipThreshold - subtotal);
  const progress = Math.min(100, Math.round((subtotal / freeShipThreshold) * 100));

  return (
    <AnimatePresence>
      {drawerOpen && (
        <div className="fixed inset-0 z-[80]" role="dialog" aria-modal="true" aria-label="Shopping cart">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={closeDrawer}
            className="absolute inset-0 bg-[#2B1B15]/45 backdrop-blur-[2px]"
          />

          {/* Drawer panel */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="absolute right-0 top-0 bottom-0 w-full max-w-[420px] bg-[#FFFFFF] flex flex-col shadow-2xl border-l border-[#E8D8C8]"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#E8D8C8] bg-[#F6EFE6]">
              <div className="flex items-center gap-2.5">
                <ShoppingBag size={20} className="text-[#5B3A2D]" />
                <h2 className="text-lg font-bold text-[#2B1B15]">
                  Your Cart <span className="text-sm font-medium text-[#705B4F]">({count})</span>
                </h2>
              </div>
              <button
                type="button"
                onClick={closeDrawer}
                aria-label="Close cart"
                className="w-9 h-9 rounded-full flex items-center justify-center text-[#705B4F] hover:text-[#2B1B15] hover:bg-[#F0E2D2] transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Free shipping bar */}
            {items.length > 0 && (
              <div className="px-5 py-3 bg-[#F0E2D2]/60 border-b border-[#E8D8C8]">
                <p className="text-xs font-medium text-[#5B3A2D] mb-1.5">
                  {remaining > 0
                    ? `Add ${formatINR(remaining)} more for free shipping`
                    : 'You have unlocked Free Shipping!'}
                </p>
                <div className="h-1.5 w-full rounded-full bg-[#E8D8C8] overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.4, ease: 'easeOut' }}
                    className="h-full rounded-full bg-[#477A45]"
                  />
                </div>
              </div>
            )}

            {/* Cart items */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <div className="w-16 h-16 rounded-full bg-[#F6EFE6] border border-[#E8D8C8] flex items-center justify-center mb-4">
                    <ShoppingBag size={26} className="text-[#A66A3F]" />
                  </div>
                  <p className="text-base font-semibold text-[#2B1B15]">Your spice basket is empty</p>
                  <p className="text-sm text-[#705B4F] mt-1 max-w-[240px]">
                    Explore our handpicked whole spices, masalas and aromatic herbs.
                  </p>
                  <Link
                    href="/products"
                    onClick={closeDrawer}
                    className="mt-6 btn-primary inline-flex items-center gap-2 text-sm"
                  >
                    Browse Spices <ArrowRight size={15} />
                  </Link>
                </div>
              ) : (
                items.map((item) => {
                  const key = cartKey(item);
                  const selText = formatSelections(item);
                  return (
                    <div
                      key={key}
                      className="flex gap-3.5 pb-4 border-b border-[#E8D8C8]/70 last:border-0"
                    >
                      <div className="relative w-20 h-20 rounded-[12px] bg-[#F6EFE6] border border-[#E8D8C8] overflow-hidden shrink-0">
                        <Image
                          src={item.image || '/images/products/turmeric-powder.jpg'}
                          alt={item.name}
                          fill
                          sizes="80px"
                          className="object-cover object-center"
                        />
                      </div>

                      <div className="flex-1 min-w-0 flex flex-col">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-semibold text-[#2B1B15] line-clamp-1">{item.name}</h3>
                          <button
                            type="button"
                            onClick={() => removeItem(key)}
                            aria-label={`Remove ${item.name}`}
                            className="text-[#705B4F] hover:text-[#B54735] transition-colors shrink-0 p-0.5"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>

                        <p className="text-xs text-[#705B4F] mt-0.5">
                          {[item.size && item.size !== 'One Size' ? item.size : null, item.color && item.color !== 'Standard' ? item.color : null, selText]
                            .filter(Boolean)
                            .join(' · ') || 'Standard pack'}
                        </p>

                        <div className="mt-auto pt-2.5 flex items-center justify-between">
                          <div className="inline-flex items-center border border-[#E8D8C8] rounded-lg bg-[#F6EFE6]/60">
                            <button
                              type="button"
                              onClick={() => updateQty(key, item.qty - 1)}
                              aria-label="Decrease quantity"
                              className="w-7 h-7 flex items-center justify-center text-[#5B3A2D] hover:bg-[#F0E2D2] rounded-l-lg transition-colors"
                            >
                              <Minus size={13} />
                            </button>
                            <span className="w-8 text-center text-xs font-semibold text-[#2B1B15]">
                              {item.qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQty(key, item.qty + 1)}
                              aria-label="Increase quantity"
                              className="w-7 h-7 flex items-center justify-center text-[#5B3A2D] hover:bg-[#F0E2D2] rounded-r-lg transition-colors"
                            >
                              <Plus size={13} />
                            </button>
                          </div>

                          <span className="text-sm font-bold text-[#2B1B15]">
                            {formatINR(item.price * item.qty)}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="px-5 py-4 border-t border-[#E8D8C8] bg-[#F6EFE6] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-[#705B4F]">Subtotal</span>
                  <span className="text-xl font-bold text-[#2B1B15]">{formatINR(subtotal)}</span>
                </div>
                <p className="text-[11px] text-[#705B4F]">
                  Shipping and coupon discounts calculated at checkout.
                </p>
                <div className="flex flex-col gap-2.5">
                  <Link
                    href="/cart"
                    onClick={closeDrawer}
                    className="w-full btn-primary inline-flex items-center justify-center gap-2 text-sm py-3.5"
                  >
                    Proceed to Checkout <ArrowRight size={15} />
                  </Link>
                  <button
                    type="button"
                    onClick={closeDrawer}
                    className="w-full btn-secondary text-center text-sm py-3"
                  >
                    Continue Shopping
                  </button>
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
