'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { CheckCircle2, FileText, ArrowRight } from 'lucide-react';
import { formatINR } from '@/lib/utils';

export default function OrderSuccessPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(`/api/orders/${id}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.order) setOrder(d.order);
        else setError('Could not load order details.');
      })
      .catch(() => setError('Could not load order details.'));
  }, [id]);

  if (error) {
    return (
      <div className="min-h-[60vh] bg-[#F6EFE6] flex items-center justify-center px-4">
        <div className="bg-white rounded-[18px] border border-[#E8D8C8] p-8 text-center max-w-md w-full">
          <p className="text-base font-bold text-[#2B1B15]">{error}</p>
          <Link href="/" className="mt-5 btn-primary inline-block text-sm">Return Home</Link>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-[60vh] bg-[#F6EFE6] flex items-center justify-center px-4">
        <p className="text-sm text-[#705B4F]">Loading your order confirmation…</p>
      </div>
    );
  }

  return (
    <div className="bg-[#F6EFE6] min-h-[75vh] py-12 sm:py-16 px-4">
      <div className="max-w-2xl mx-auto bg-white rounded-[22px] border border-[#E8D8C8] p-6 sm:p-10 shadow-card">
        <div className="text-center">
          <div className="relative w-28 h-11 mx-auto mb-5">
            <Image src="/logo.png?v=spiceyard" alt="SPICEYARD" fill sizes="112px" className="object-contain" />
          </div>
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-[#477A45]/12 border-2 border-[#477A45] flex items-center justify-center text-[#477A45]">
            <CheckCircle2 size={32} />
          </div>
          <h1 className="text-[28px] sm:text-[34px] font-bold text-[#2B1B15]">
            Thank You for Your Order!
          </h1>
          <p className="text-sm text-[#705B4F] mt-1.5">
            We are packing your fresh spices with care.
          </p>
        </div>

        <div className="mt-8 grid sm:grid-cols-3 gap-3 text-center">
          <div className="p-4 rounded-[12px] bg-[#F6EFE6] border border-[#E8D8C8]">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#A66A3F]">Order Number</p>
            <p className="text-sm font-bold text-[#2B1B15] mt-1">{order.orderNumber}</p>
          </div>
          <div className="p-4 rounded-[12px] bg-[#F6EFE6] border border-[#E8D8C8]">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#A66A3F]">Payment Status</p>
            <p className="text-sm font-bold text-[#2B1B15] mt-1 capitalize">
              {order.paymentMethod === 'cod' ? 'Cash on Delivery' : order.paymentStatus}
            </p>
          </div>
          <div className="p-4 rounded-[12px] bg-[#F6EFE6] border border-[#E8D8C8]">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#A66A3F]">Total Amount</p>
            <p className="text-sm font-bold text-[#5B3A2D] mt-1">{formatINR(order.total)}</p>
          </div>
        </div>

        {order.shippingAddress && (
          <div className="mt-5 p-4 rounded-[12px] bg-[#F6EFE6]/70 border border-[#E8D8C8] text-sm">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#A66A3F] mb-1">Delivery Address</p>
            <p className="font-semibold text-[#2B1B15]">{order.customer?.name} · {order.customer?.phone}</p>
            <p className="text-[#705B4F]">
              {[
                order.shippingAddress.line1,
                order.shippingAddress.line2,
                order.shippingAddress.city,
                order.shippingAddress.state,
                order.shippingAddress.pincode,
              ].filter(Boolean).join(', ')}
            </p>
          </div>
        )}

        <div className="mt-6 border-t border-[#E8D8C8] pt-5 space-y-2.5">
          {(order.items || []).map((item, idx) => (
            <div key={idx} className="flex items-center justify-between text-sm">
              <span className="text-[#2B1B15] font-medium">
                {item.name} {item.size && item.size !== 'One Size' ? `(${item.size})` : ''} × {item.qty}
              </span>
              <span className="font-bold text-[#2B1B15]">{formatINR(item.price * item.qty)}</span>
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href={`/invoice/${order._id}`}
            className="btn-outline inline-flex items-center justify-center gap-2 text-sm"
          >
            <FileText size={15} /> View Invoice
          </Link>
          <Link
            href="/products"
            className="btn-primary inline-flex items-center justify-center gap-2 text-sm"
          >
            Continue Shopping <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </div>
  );
}
