'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import Script from 'next/script';
import toast from 'react-hot-toast';
import {
  ArrowLeft, CreditCard, Banknote, ShieldCheck, Tag, MapPin, Lock, Minus, Plus, Trash2,
} from 'lucide-react';
import { useCart, cartKey, formatSelections } from '@/components/CartContext';
import { formatINR } from '@/lib/utils';
import { INDIAN_STATES } from '@/lib/indianStates';

const PHONE_RE = /^\d{10}$/;
const PIN_RE = /^\d{6}$/;
const cleanDigits = (v, max) => String(v || '').replace(/\D/g, '').slice(0, max);

function toApiLine(i) {
  return {
    productId: i.productId,
    variantId: i.variantId,
    size: i.size,
    qty: i.qty,
    sleeveType: i.sleeveType || '',
    zipType: i.zipType || '',
    customSelections: i.customSelections || [],
    pantOption: i.pantOption,
    shawlOption: i.shawlOption,
    priceSource: i.priceSource === 'discount' ? 'discount' : 'regular',
    isCombo: i.isCombo || false,
    comboId: i.comboId,
    ...(i.packDetails ? { packDetails: i.packDetails } : {}),
  };
}

const PAYMENT_OPTIONS = [
  {
    id: 'online',
    method: 'razorpay',
    label: 'Pay Online',
    desc: 'UPI, Credit / Debit Card, Net Banking & Wallets',
    icon: CreditCard,
  },
  {
    id: 'cod',
    method: 'cod',
    label: 'Cash on Delivery (COD)',
    desc: 'Pay in cash when your spices arrive',
    icon: Banknote,
  },
];

export default function CheckoutPage() {
  const { items, subtotal, totalPieces, clearCart, updateQty, removeItem, setItemStock } = useCart();
  const router = useRouter();
  const requestIdRef = useRef(
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `sy-${Date.now()}-${Math.random().toString(36).slice(2)}`
  );

  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    line1: '',
    line2: '',
    city: '',
    state: 'Tamil Nadu',
    pincode: '',
    landmark: '',
  });
  const [selectedPayId, setSelectedPayId] = useState('online');
  const [codEnabled, setCodEnabled] = useState(false);
  const [coupon, setCoupon] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState('');
  const [applyingCoupon, setApplyingCoupon] = useState(false);
  const [discount, setDiscount] = useState(0);
  const [shipping, setShipping] = useState(null);
  const [shippingLoading, setShippingLoading] = useState(false);
  const [deliverable, setDeliverable] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const availablePayments = useMemo(
    () => PAYMENT_OPTIONS.filter((opt) => opt.id !== 'cod' || codEnabled),
    [codEnabled]
  );

  const selectedOption =
    availablePayments.find((o) => o.id === selectedPayId) || availablePayments[0];
  const paymentMethod = selectedOption.method;
  const discountedSubtotal = Math.max(0, subtotal - discount);
  const total = shipping !== null ? Math.round(discountedSubtotal + shipping) : null;

  useEffect(() => {
    fetch('/api/admin/settings')
      .then((r) => r.json())
      .then((d) => {
        const enabled = d?.settings?.codEnabled === true;
        setCodEnabled(enabled);
        if (!enabled) setSelectedPayId('online');
      })
      .catch(() => {});
  }, []);

  const shippingItems = useMemo(
    () =>
      items.map((i) => ({
        productId: i.productId,
        comboId: i.comboId,
        isCombo: i.isCombo || false,
        qty: i.qty,
        packDetails: i.packDetails,
      })),
    [items]
  );

  const fetchShipping = useCallback(async () => {
    if (!items.length) return;
    setShippingLoading(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subtotal: discountedSubtotal,
          totalQty: totalPieces,
          state: form.state,
          items: shippingItems,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setShipping(data.shippingCost);
        setDeliverable(data.deliverable !== false);
      }
    } catch {
      toast.error('Could not calculate shipping');
    } finally {
      setShippingLoading(false);
    }
  }, [discountedSubtotal, totalPieces, form.state, shippingItems, items.length]);

  useEffect(() => { fetchShipping(); }, [fetchShipping]);

  // Keep applied coupon discount valid if cart subtotal changes via qty/delete controls
  useEffect(() => {
    if (!appliedCoupon || !subtotal) return;
    let cancelled = false;
    fetch('/api/coupons/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: appliedCoupon, subtotal }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        if (data.valid) setDiscount(data.discount);
        else {
          setDiscount(0);
          setAppliedCoupon('');
        }
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [subtotal, appliedCoupon]);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function applyCoupon() {
    const code = coupon.trim();
    if (!code) { toast.error('Enter a coupon code'); return; }
    setApplyingCoupon(true);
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
        setCoupon(code.toUpperCase());
        toast.success(data.message || 'Coupon applied');
      } else {
        setDiscount(0);
        setAppliedCoupon('');
        toast.error(data.message || 'Invalid coupon');
      }
    } catch {
      toast.error('Could not validate coupon');
    } finally {
      setApplyingCoupon(false);
    }
  }

  function validateAddress() {
    if (!form.name.trim() || !form.phone.trim() || !form.line1.trim() || !form.city.trim() || !form.state || !form.pincode.trim()) {
      toast.error('Please fill all required address fields');
      return false;
    }
    if (!PHONE_RE.test(form.phone)) {
      toast.error('Please enter a valid 10-digit mobile number');
      return false;
    }
    if (!PIN_RE.test(form.pincode)) {
      toast.error('Please enter a valid 6-digit pincode');
      return false;
    }
    if (!deliverable) {
      toast.error(`Sorry, we do not deliver to ${form.state} yet`);
      return false;
    }
    return true;
  }

  async function validateStock() {
    try {
      const res = await fetch('/api/cart/validate-stock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: items.map((i) => ({ ...toApiLine(i), name: i.name, packKey: i.packKey })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Could not verify stock');
        return false;
      }
      if (data.valid) return true;
      (data.issues || []).forEach((issue) => {
        const match = items.find((i) => cartKey(i) === cartKey(issue)) ||
          items.find((i) => (i.productId || '') === (issue.productId || '') && (i.size || '') === (issue.size || ''));
        const key = cartKey(match || issue);
        if (issue.reason === 'unavailable' || issue.reason === 'out_of_stock') {
          toast.error(`${issue.name || 'Item'} is out of stock and was removed`);
          removeItem(key);
        } else if (issue.reason === 'insufficient_stock') {
          toast.error(`Only ${issue.availableStock} left of ${issue.name || 'item'} — adjusted`);
          updateQty(key, issue.availableStock);
          setItemStock(key, issue.availableStock);
        }
      });
      return false;
    } catch {
      toast.error('Could not verify stock');
      return false;
    }
  }

  async function placeOrder() {
    if (submitting) return;
    if (!validateAddress()) return;
    if (!items.length) { toast.error('Your cart is empty'); return; }
    if (shipping === null) { toast.error('Shipping is still calculating'); return; }

    setSubmitting(true);
    const stockOk = await validateStock();
    if (!stockOk) { setSubmitting(false); return; }

    const orderItems = items.map(toApiLine);

    try {
      if (paymentMethod === 'razorpay') {
        if (typeof window === 'undefined' || !window.Razorpay) {
          toast.error('Payment gateway is still loading. Please retry in a moment.');
          setSubmitting(false);
          return;
        }
        const orderRes = await fetch('/api/payment/create-order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            items: orderItems,
            customer: { name: form.name, phone: form.phone, email: form.email },
            shippingAddress: form,
            couponCode: appliedCoupon,
            expectedTotal: total,
          }),
        });
        const orderData = await orderRes.json();
        if (!orderRes.ok) {
          toast.error(orderData.error || 'Payment gateway error');
          if (orderRes.status === 409) fetchShipping();
          setSubmitting(false);
          return;
        }

        const rzp = new window.Razorpay({
          key: orderData.keyId,
          amount: orderData.order.amount,
          currency: 'INR',
          name: 'Spiceyard',
          description: 'Spices and Beyond',
          order_id: orderData.order.id,
          prefill: { name: form.name, contact: form.phone, email: form.email },
          theme: { color: '#5B3A2D' },
          handler: async function (response) {
            try {
              const finalRes = await fetch('/api/orders', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  items: orderItems,
                  customer: { name: form.name, phone: form.phone, email: form.email },
                  shippingAddress: form,
                  couponCode: appliedCoupon,
                  paymentMethod: 'razorpay',
                  razorpayOrderId: response.razorpay_order_id,
                  razorpayPaymentId: response.razorpay_payment_id,
                  razorpaySignature: response.razorpay_signature,
                }),
              });
              const finalData = await finalRes.json();
              if (finalRes.ok) {
                clearCart();
                router.push(`/order-success/${finalData.order._id}`);
                return;
              }
            } catch {} finally {
              setSubmitting(false);
            }
            toast.error(`Payment received. Confirming order — Payment ID: ${response.razorpay_payment_id}`);
            clearCart();
            router.push('/');
          },
          modal: { ondismiss: () => setSubmitting(false) },
        });
        rzp.on?.('payment.failed', (resp) => {
          toast.error(resp?.error?.description || 'Payment failed. Please try again.');
          setSubmitting(false);
        });
        rzp.open();
      } else {
        const res = await fetch('/api/orders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            items: orderItems,
            customer: { name: form.name, phone: form.phone, email: form.email },
            shippingAddress: form,
            couponCode: appliedCoupon,
            paymentMethod: 'cod',
            clientRequestId: requestIdRef.current,
          }),
        });
        const data = await res.json();
        if (res.ok) {
          clearCart();
          router.push(`/order-success/${data.order._id}`);
        } else {
          toast.error(data.error || 'Could not place order');
        }
        setSubmitting(false);
      }
    } catch {
      toast.error('Something went wrong. Please try again.');
      setSubmitting(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="min-h-[60vh] bg-[#F6EFE6] flex items-center justify-center px-4">
        <div className="bg-white rounded-[18px] border border-[#E8D8C8] p-10 text-center max-w-md w-full">
          <h1 className="text-xl font-bold text-[#2B1B15]">Your cart is empty</h1>
          <p className="text-sm text-[#705B4F] mt-1.5">Add spices before proceeding to checkout.</p>
          <Link href="/products" className="mt-5 btn-primary inline-block text-sm">Browse Products</Link>
        </div>
      </div>
    );
  }

  const inputCls =
    'w-full px-3.5 py-2.5 rounded-[10px] bg-[#F6EFE6]/70 border border-[#E8D8C8] focus:border-[#5B3A2D] focus:bg-white outline-none text-sm text-[#2B1B15] transition-colors';

  return (
    <div className="bg-[#F6EFE6] min-h-screen py-8 sm:py-12">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="afterInteractive" />

      <div className="sy-container">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-7">
          <div>
            <nav className="flex items-center gap-2 text-xs text-[#705B4F] mb-2">
              <Link href="/" className="hover:text-[#5B3A2D]">Home</Link>
              <span>/</span>
              <Link href="/cart" className="hover:text-[#5B3A2D]">Cart</Link>
              <span>/</span>
              <span className="text-[#2B1B15] font-semibold">Checkout</span>
            </nav>
            <h1 className="text-[28px] sm:text-[34px] font-bold text-[#2B1B15]">
              Secure Checkout
            </h1>
          </div>

          <Link
            href="/cart"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5B3A2D] hover:underline"
          >
            <ArrowLeft size={15} /> Back to Cart
          </Link>
        </div>

        <div className="grid lg:grid-cols-12 gap-7 items-start">
          {/* Left: Address Details */}
          <section className="lg:col-span-7 bg-white rounded-[18px] border border-[#E8D8C8] p-6 sm:p-8 shadow-card space-y-5">
            <div className="flex items-center gap-2.5 pb-3 border-b border-[#E8D8C8]">
              <span className="w-9 h-9 rounded-[10px] bg-[#F6EFE6] border border-[#E8D8C8] flex items-center justify-center text-[#5B3A2D]">
                <MapPin size={18} />
              </span>
              <div>
                <h2 className="text-xl font-bold text-[#2B1B15]">Delivery Address</h2>
                <p className="text-xs text-[#705B4F]">Enter your shipping details below</p>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#705B4F] mb-1">Full Name *</label>
                <input
                  value={form.name}
                  onChange={(e) => update('name', e.target.value)}
                  placeholder="e.g. Priya Sharma"
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#705B4F] mb-1">Phone Number (10 digits) *</label>
                <input
                  type="tel"
                  inputMode="numeric"
                  value={form.phone}
                  onChange={(e) => update('phone', cleanDigits(e.target.value, 10))}
                  placeholder="9876543210"
                  className={inputCls}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#705B4F] mb-1">Email (optional)</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => update('email', e.target.value)}
                placeholder="you@example.com"
                className={inputCls}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#705B4F] mb-1">Address Line 1 *</label>
              <input
                value={form.line1}
                onChange={(e) => update('line1', e.target.value)}
                placeholder="House / Flat / Street name"
                className={inputCls}
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#705B4F] mb-1">Area / Landmark</label>
                <input
                  value={form.line2}
                  onChange={(e) => update('line2', e.target.value)}
                  placeholder="Optional"
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#705B4F] mb-1">City *</label>
                <input
                  value={form.city}
                  onChange={(e) => update('city', e.target.value)}
                  placeholder="City"
                  className={inputCls}
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#705B4F] mb-1">State *</label>
                <select
                  value={form.state}
                  onChange={(e) => update('state', e.target.value)}
                  className={inputCls}
                >
                  {INDIAN_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#705B4F] mb-1">Pincode *</label>
                <input
                  inputMode="numeric"
                  value={form.pincode}
                  onChange={(e) => update('pincode', cleanDigits(e.target.value, 6))}
                  placeholder="600042"
                  className={inputCls}
                />
              </div>
            </div>

            {!deliverable && (
              <p className="text-xs font-semibold text-[#B54735] bg-[#B54735]/10 px-3.5 py-2.5 rounded-[10px]">
                Sorry, we do not currently deliver to {form.state}.
              </p>
            )}

            <div className="flex items-center gap-2 text-xs text-[#705B4F] pt-2 border-t border-[#E8D8C8]">
              <ShieldCheck size={15} className="text-[#477A45] shrink-0" />
              <span>Your address details are used only for delivering your Spiceyard order.</span>
            </div>
          </section>

          {/* Right: Order Summary + Payment Method */}
          <aside className="lg:col-span-5 bg-white rounded-[18px] border border-[#E8D8C8] p-6 shadow-card lg:sticky lg:top-28 space-y-5">
            <h2 className="text-lg font-bold text-[#2B1B15]">Order Summary</h2>

            <div className="divide-y divide-[#E8D8C8]/60 max-h-72 overflow-y-auto pr-1.5">
              {items.map((item) => {
                const key = cartKey(item);
                const sel = formatSelections(item);
                const atMax = typeof item.stock === 'number' && item.qty >= item.stock;
                return (
                  <div key={key} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
                    <div className="relative w-16 h-16 rounded-[10px] bg-[#F6EFE6] border border-[#E8D8C8] overflow-hidden shrink-0">
                      <Image
                        src={item.image || '/images/products/turmeric-powder.jpg'}
                        alt={item.name}
                        fill
                        sizes="64px"
                        className="object-cover object-center"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-semibold text-[#2B1B15] truncate">{item.name}</p>
                        <button
                          type="button"
                          onClick={() => removeItem(key)}
                          aria-label={`Remove ${item.name}`}
                          title="Remove item"
                          className="text-[#806B5E] hover:text-[#B54735] p-0.5 transition-colors shrink-0"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                      <p className="text-xs text-[#705B4F] mt-0.5">
                        {[item.size !== 'One Size' ? item.size : null, sel].filter(Boolean).join(' · ') || 'Standard Pack'}
                      </p>
                      <div className="mt-2 flex items-center justify-between gap-2">
                        <div className="inline-flex items-center rounded-[8px] border border-[#E8D8C8] bg-[#F6EFE6]">
                          <button
                            type="button"
                            onClick={() => updateQty(key, item.qty - 1)}
                            disabled={item.qty <= 1}
                            aria-label={`Decrease quantity of ${item.name}`}
                            className="w-6 h-6 flex items-center justify-center text-[#5B3A2D] hover:bg-[#F0E2D2] rounded-l-[8px] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                          >
                            <Minus size={12} />
                          </button>
                          <span className="w-7 text-center text-xs font-bold text-[#2B1B15]">
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQty(key, item.qty + 1)}
                            disabled={atMax}
                            aria-label={`Increase quantity of ${item.name}`}
                            className="w-6 h-6 flex items-center justify-center text-[#5B3A2D] hover:bg-[#F0E2D2] rounded-r-[8px] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                          >
                            <Plus size={12} />
                          </button>
                        </div>
                        <span className="text-sm font-bold text-[#2B1B15] shrink-0">
                          {formatINR(item.price * item.qty)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Coupon */}
            <div className="pt-3 border-t border-[#E8D8C8] flex gap-2">
              <div className="relative flex-1">
                <Tag size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A66A3F]" />
                <input
                  value={coupon}
                  onChange={(e) => setCoupon(e.target.value.toUpperCase())}
                  placeholder="Coupon code"
                  disabled={!!appliedCoupon}
                  className="w-full pl-8 pr-3 py-2 rounded-[9px] bg-[#F6EFE6] border border-[#E8D8C8] text-xs uppercase text-[#2B1B15] outline-none focus:border-[#5B3A2D]"
                />
              </div>
              {appliedCoupon ? (
                <button
                  type="button"
                  onClick={() => { setAppliedCoupon(''); setDiscount(0); setCoupon(''); }}
                  className="px-3 py-2 rounded-[9px] border border-[#E8D8C8] text-xs font-semibold text-[#B54735]"
                >
                  Remove
                </button>
              ) : (
                <button
                  type="button"
                  onClick={applyCoupon}
                  disabled={applyingCoupon || !coupon.trim()}
                  className="px-4 py-2 rounded-[9px] bg-[#5B3A2D] hover:bg-[#452A20] text-white text-xs font-bold disabled:opacity-50"
                >
                  Apply
                </button>
              )}
            </div>

            {/* Totals */}
            <div className="space-y-2 text-sm pt-3 border-t border-[#E8D8C8]">
              <div className="flex justify-between text-[#705B4F]">
                <span>Subtotal</span>
                <span className="font-semibold text-[#2B1B15]">{formatINR(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-[#477A45]">
                  <span>Discount ({appliedCoupon})</span>
                  <span className="font-semibold">−{formatINR(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#705B4F]">
                <span>Shipping</span>
                <span className="font-semibold text-[#2B1B15]">
                  {shippingLoading ? 'Calculating…' : shipping === 0 ? 'Free' : shipping !== null ? formatINR(shipping) : '—'}
                </span>
              </div>
            </div>

            <div className="flex justify-between items-center pt-3 border-t border-[#E8D8C8]">
              <span className="text-base font-bold text-[#2B1B15]">Grand Total</span>
              <span className="text-2xl font-bold text-[#5B3A2D]">
                {total !== null ? formatINR(total) : '—'}
              </span>
            </div>

            {/* Payment Method */}
            <div className="pt-4 border-t border-[#E8D8C8] space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#2B1B15]">Payment Method</h3>
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#477A45]">
                  <Lock size={12} /> Encrypted
                </span>
              </div>

              <div className="space-y-2.5">
                {availablePayments.map((opt) => {
                  const Icon = opt.icon;
                  const active = selectedOption.id === opt.id;
                  return (
                    <label
                      key={opt.id}
                      className={`flex items-center gap-3 p-3.5 rounded-[12px] border-2 cursor-pointer transition-all ${
                        active
                          ? 'border-[#5B3A2D] bg-[#F6EFE6]'
                          : 'border-[#E8D8C8] bg-white hover:border-[#D8B28C]'
                      }`}
                    >
                      <input
                        type="radio"
                        name="paymentOption"
                        checked={active}
                        onChange={() => setSelectedPayId(opt.id)}
                        className="accent-[#5B3A2D] w-4 h-4 shrink-0"
                      />
                      <span className="w-9 h-9 rounded-[9px] bg-white border border-[#E8D8C8] flex items-center justify-center text-[#5B3A2D] shrink-0">
                        <Icon size={17} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-[#2B1B15]">{opt.label}</p>
                        <p className="text-[11.5px] text-[#705B4F]">{opt.desc}</p>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Pay / Place Order */}
            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                onClick={placeOrder}
                disabled={submitting || shippingLoading || shipping === null || !deliverable}
                className="w-full btn-primary py-3.5 text-sm font-bold inline-flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <Lock size={15} />
                {submitting
                  ? 'Processing Order…'
                  : paymentMethod === 'cod'
                    ? `Place COD Order — ${total !== null ? formatINR(total) : '…'}`
                    : `Pay Online — ${total !== null ? formatINR(total) : '…'}`}
              </button>

              <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#477A45] font-medium">
                <ShieldCheck size={13} />
                <span>Prices, stock and shipping are verified securely on our server.</span>
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
