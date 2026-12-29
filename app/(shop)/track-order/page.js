'use client';

import { useState } from 'react';
import Link from 'next/link';
import { PackageSearch, Truck, CheckCircle2, Clock } from 'lucide-react';
import { formatINR } from '@/lib/utils';

const STATUS_STEPS = ['placed', 'confirmed', 'packed', 'shipped', 'delivered'];

export default function TrackOrderPage() {
  const [orderNumber, setOrderNumber] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [order, setOrder] = useState(null);

  async function onSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    setOrder(null);
    try {
      const res = await fetch('/api/orders/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderNumber, phone }),
      });
      const data = await res.json();
      if (res.ok && data.order) setOrder(data.order);
      else setError(data.error || 'Order not found.');
    } catch {
      setError('Could not check order right now.');
    } finally {
      setLoading(false);
    }
  }

  const activeIdx = order ? STATUS_STEPS.indexOf(order.status) : -1;

  return (
    <div className="bg-[#F6EFE6] min-h-[75vh] py-12 sm:py-16 px-4">
      <div className="max-w-2xl mx-auto space-y-8">
        <div className="text-center">
          <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#F0E2D2] border border-[#E8D8C8] text-[#5B3A2D] mb-3">
            <PackageSearch size={22} />
          </span>
          <h1 className="text-[28px] sm:text-[36px] font-bold text-[#2B1B15]">Track Your Order</h1>
          <p className="text-sm text-[#705B4F] mt-1">
            Enter your order number and the mobile number used at checkout.
          </p>
        </div>

        <form onSubmit={onSubmit} className="bg-white rounded-[18px] border border-[#E8D8C8] p-6 sm:p-8 shadow-card space-y-4">
          <div className="grid sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#705B4F] mb-1">Order Number</label>
              <input
                required
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value.toUpperCase())}
                placeholder="e.g. SY202612291234"
                className="w-full px-3.5 py-2.5 rounded-[10px] bg-[#F6EFE6] border border-[#E8D8C8] focus:border-[#5B3A2D] outline-none text-sm uppercase text-[#2B1B15]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#705B4F] mb-1">10-Digit Mobile Number</label>
              <input
                required
                type="tel"
                inputMode="numeric"
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                placeholder="9876543210"
                className="w-full px-3.5 py-2.5 rounded-[10px] bg-[#F6EFE6] border border-[#E8D8C8] focus:border-[#5B3A2D] outline-none text-sm text-[#2B1B15]"
              />
            </div>
          </div>

          {error && (
            <p className="text-xs font-semibold text-[#B54735] bg-[#B54735]/10 px-3 py-2 rounded-[8px]">{error}</p>
          )}

          <button type="submit" disabled={loading} className="w-full btn-primary py-3 text-sm disabled:opacity-50">
            {loading ? 'Checking…' : 'Track Order'}
          </button>
        </form>

        {order && (
          <div className="bg-white rounded-[18px] border border-[#E8D8C8] p-6 sm:p-8 shadow-card space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E8D8C8]">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#A66A3F]">Order #{order.orderNumber}</p>
                <p className="text-sm text-[#705B4F] mt-0.5">
                  Placed on {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-[#5B3A2D] text-white text-xs font-bold capitalize">
                {order.status}
              </span>
            </div>

            {order.status !== 'cancelled' && order.status !== 'returned' && (
              <div className="grid grid-cols-5 gap-1.5 text-center">
                {STATUS_STEPS.map((st, idx) => {
                  const done = idx <= activeIdx;
                  return (
                    <div key={st} className="flex flex-col items-center gap-1.5">
                      <span className={`w-7 h-7 rounded-full flex items-center justify-center text-white ${done ? 'bg-[#477A45]' : 'bg-[#E8D8C8]'}`}>
                        {done ? <CheckCircle2 size={14} /> : <Clock size={13} />}
                      </span>
                      <span className={`text-[10px] sm:text-xs font-semibold capitalize ${done ? 'text-[#2B1B15]' : 'text-[#705B4F]'}`}>
                        {st}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            {(order.courier?.partner || order.courier?.trackingId) && (
              <div className="p-4 rounded-[12px] bg-[#F6EFE6] border border-[#E8D8C8] flex items-center gap-3 text-sm">
                <Truck size={18} className="text-[#5B3A2D] shrink-0" />
                <div>
                  <p className="font-bold text-[#2B1B15]">{order.courier.partner || 'Courier Partner'}</p>
                  {order.courier.trackingId && <p className="text-xs text-[#705B4F]">Tracking / AWB: {order.courier.trackingId}</p>}
                </div>
              </div>
            )}

            <div className="space-y-2 border-t border-[#E8D8C8] pt-4 text-sm">
              {order.items.map((item, i) => (
                <div key={i} className="flex justify-between">
                  <span className="text-[#2B1B15]">{item.name} {item.size !== 'One Size' ? `(${item.size})` : ''} × {item.qty}</span>
                  <span className="font-bold text-[#2B1B15]">{formatINR(item.price * item.qty)}</span>
                </div>
              ))}
              <div className="flex justify-between pt-3 border-t border-[#E8D8C8] font-bold text-base">
                <span>Total</span>
                <span className="text-[#5B3A2D]">{formatINR(order.total)}</span>
              </div>
            </div>

            <Link href={`/invoice/${order._id}`} className="btn-outline inline-block text-xs py-2 px-4">
              View Invoice
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
