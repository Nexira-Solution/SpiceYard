'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import ProductForm from '@/components/admin/ProductForm';

export default function EditProductPage() {
  const { id } = useParams();
  const [initial, setInitial] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(`/api/products/${id}?admin=1`, { cache: 'no-store' })
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error || 'Could not load product');
        setInitial(d.product);
      })
      .catch((e) => setError(e.message));
  }, [id]);

  if (error) {
    return (
      <div className="bg-white border border-[#B54735] rounded-[14px] p-6 text-sm text-[#B54735]">
        {error}
      </div>
    );
  }
  if (!initial) {
    return (
      <div className="space-y-4 max-w-4xl">
        <div className="h-10 w-64 rounded-[10px] sy-skeleton" />
        <div className="h-64 rounded-[14px] sy-skeleton" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl sm:text-[28px] font-bold text-[#2B1B15]">Edit Spice Product</h1>
        <p className="text-sm text-[#806B5E]">
          Update images, pack sizes, pricing, stock, spice metadata and SEO for {initial.name}.
        </p>
      </div>
      <ProductForm initial={initial} productId={id} />
    </div>
  );
}
