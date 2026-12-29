'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Trash2, ShoppingBag, Minus, Plus, ArrowRight, Tag } from 'lucide-react';
import toast from 'react-hot-toast';
import { useCart, cartKey, formatSelections } from '@/components/CartContext';
import { formatINR } from '@/lib/utils';

export default function CartPage() {
  const { items, updateQty, removeItem, subtotal, totalPieces } = useCart();
  const [shippingFee, setShippingFee] = useState(null);
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState('');
  const [discount, setDiscount] = useState(0);
  const [applying, setApplying] = useState(false);

  const discountedSubtotal = Math.max(0, subtotal - discount);

  useEffect(() => {
    if (items.length === 0) return;
    let cancelled = false;
    fetch('/api/admin/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        subtotal: discountedSubtotal,
        totalQty: totalPieces,
        state: 'Tamil Nadu',
        items: items.map((i) => ({
          productId: i.productId,
          comboId: i.comboId,
          isCombo: i.isCombo || false,
          qty: i.qty,
          packDetails: i.packDetails,
        })),
      }),
    })
      .then((r) => r.json())
      .then((d) => {
        if (!cancelled && typeof d.shippingCost === 'number') setShippingFee(d.shippingCost);
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [items, discountedSubtotal, totalPieces]);

  async function applyCoupon(e) {
    e?.preventDefault();
    const code = couponCode.trim();
    if (!code) return;
    setApplying(true);
    try {
      const res = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, subtotal }),
      });
      const data = await res.json();
      if (data.valid) {
        setDiscount(data.discount);
        setAppliedCoupon(code.toUpperCase());
        toast.success(data.message || 'Coupon applied!');
      } else {
        setDiscount(0);
        setAppliedCoupon('');
        toast.error(data.message || 'Invalid coupon code');
      }
    } catch {
      toast.error('Could not validate coupon');
    } finally {
      setApplying(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="min-h-[65vh] bg-[#F6EFE6] flex items-center justify-center px-4 py-20">
        <div className="bg-white rounded-[20px] border border-[#E8D8C8] p-10 max-w-md w-full text-center shadow-card">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-[#F6EFE6] border border-[#E8D8C8] flex items-center justify-center text-[#A66A3F]">
            <ShoppingBag size={28} />
          </div>
          <h1 className="text-2xl font-bold text-[#2B1B15]">Your cart is empty</h1>
          <p className="text-sm text-[#705B4F] mt-2">
            Explore our pure whole spices, aromatic powders and traditional masala blends.
          </p>
          <Link href="/products" className="mt-6 btn-primary inline-flex items-center gap-2 text-sm">
            Continue Shopping <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    );
  }

  const grandTotal = discountedSubtotal + (shippingFee ?? 0);

  return (
    <div className="bg-[#F6EFE6] min-h-screen py-8 sm:py-12">
      <div className="sy-container">
        <div className="mb-8">
          <nav className="flex items-center gap-2 text-xs text-[#705B4F] mb-3">
            <Link href="/" className="hover:text-[#5B3A2D]">Home</Link>
            <span>/</span>
            <span className="text-[#2B1B15] font-semibold">Cart</span>
          </nav>
          <h1 className="text-[28px] sm:text-[36px] font-bold text-[#2B1B15]">
            Your Cart <span className="text-[#705B4F] font-semibold text-xl">({items.length} {items.length === 1 ? 'Item' : 'Items'})</span>
          </h1>
        </div>

        <div className="grid lg:grid-cols-12 gap-7 items-start">
          {/* Items panel */}
          <div className="lg:col-span-8 bg-white rounded-[18px] border border-[#E8D8C8] divide-y divide-[#E8D8C8]">
            {items.map((item) => {
              const key = cartKey(item);
              const selText = formatSelections(item);
              return (
                <div key={key} className="p-4 sm:p-6 flex gap-4 sm:gap-5">
                  <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-[12px] bg-[#F6EFE6] border border-[#E8D8C8] overflow-hidden shrink-0">
                    <Image
                      src={item.image || '/images/products/turmeric-powder.jpg'}
                      alt={item.name}
                      fill
                      sizes="96px"
                      className="object-cover object-center"
                    />
                  </div>

                  <div className="flex-1 min-w-0 flex flex-col">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-base font-bold text-[#2B1B15]">{item.name}</h3>
                        <p className="text-xs text-[#705B4F] mt-0.5">
                          {[
                            item.size && item.size !== 'One Size' ? `Pack: ${item.size}` : null,
                            item.color && item.color !== 'Standard' ? item.color : null,
                            selText,
                          ].filter(Boolean).join(' · ') || 'Standard Pack'}
                        </p>
                      </div>
                      <p className="text-base sm:text-lg font-bold text-[#2B1B15] shrink-0">
                        {formatINR(item.price * item.qty)}
                      </p>
                    </div>

                    <div className="mt-auto pt-4 flex items-center justify-between flex-wrap gap-3">
                      <div className="flex items-center gap-3">
                        <div className="inline-flex items-center rounded-[9px] border border-[#E8D8C8] bg-[#F6EFE6]">
                          <button
                            type="button"
                            onClick={() => updateQty(key, item.qty - 1)}
                            aria-label="Decrease quantity"
                            className="w-8 h-8 flex items-center justify-center text-[#5B3A2D] hover:bg-[#F0E2D2] rounded-l-[9px]"
                          >
                            <Minus size={14} />
                          </button>
                          <span className="w-9 text-center text-sm font-bold text-[#2B1B15]">{item.qty}</span>
                          <button
                            type="button"
                            onClick={() => updateQty(key, item.qty + 1)}
                            aria-label="Increase quantity"
                            className="w-8 h-8 flex items-center justify-center text-[#5B3A2D] hover:bg-[#F0E2D2] rounded-r-[9px]"
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                        <span className="text-xs text-[#705B4F]">{formatINR(item.price)} each</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeItem(key)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#B54735] hover:underline"
                      >
                        <Trash2 size={14} /> Remove
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Summary panel */}
          <aside className="lg:col-span-4 bg-white rounded-[18px] border border-[#E8D8C8] p-6 shadow-card lg:sticky lg:top-28 space-y-5">
            <h2 className="text-lg font-bold text-[#2B1B15]">Order Summary</h2>

            {/* Coupon */}
            <form onSubmit={applyCoupon} className="space-y-2">
              <label className="text-xs font-semibold text-[#705B4F] flex items-center gap-1.5">
                <Tag size={13} className="text-[#A66A3F]" /> Have a coupon code?
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  placeholder="Enter code"
                  disabled={!!appliedCoupon}
                  className="flex-1 px-3 py-2 rounded-[9px] bg-[#F6EFE6] border border-[#E8D8C8] text-sm text-[#2B1B15] outline-none focus:border-[#5B3A2D] uppercase"
                />
                {appliedCoupon ? (
                  <button
                    type="button"
                    onClick={() => { setAppliedCoupon(''); setDiscount(0); setCouponCode(''); }}
                    className="px-3.5 py-2 rounded-[9px] border border-[#E8D8C8] text-xs font-bold text-[#B54735]"
                  >
                    Clear
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={applying || !couponCode.trim()}
                    className="px-4 py-2 rounded-[9px] bg-[#5B3A2D] hover:bg-[#452A20] text-white text-xs font-bold disabled:opacity-50"
                  >
                    Apply
                  </button>
                )}
              </div>
              {appliedCoupon && (
                <p className="text-xs font-semibold text-[#477A45]">
                  {appliedCoupon} applied — saving {formatINR(discount)}
                </p>
              )}
            </form>

            <div className="space-y-2.5 text-sm border-t border-[#E8D8C8] pt-4">
              <div className="flex justify-between text-[#705B4F]">
                <span>Subtotal</span>
                <span className="font-semibold text-[#2B1B15]">{formatINR(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-[#477A45]">
                  <span>Discount</span>
                  <span className="font-semibold">−{formatINR(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#705B4F]">
                <span>Estimated Shipping</span>
                <span className="font-semibold text-[#2B1B15]">
                  {shippingFee === null ? '—' : shippingFee === 0 ? 'Free' : formatINR(shippingFee)}
                </span>
              </div>
            </div>

            <div className="flex justify-between items-center pt-4 border-t border-[#E8D8C8]">
              <span className="text-base font-bold text-[#2B1B15]">Total</span>
              <span className="text-2xl font-bold text-[#5B3A2D]">{formatINR(grandTotal)}</span>
            </div>

            <div className="space-y-2.5 pt-1">
              <Link
                href="/checkout"
                className="w-full btn-primary inline-flex items-center justify-center gap-2 text-sm py-3.5"
              >
                Proceed to Checkout <ArrowRight size={16} />
              </Link>
              <Link
                href="/products"
                className="w-full btn-secondary block text-center text-sm py-3"
              >
                Continue Shopping
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
