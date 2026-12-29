'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Heart, ArrowRight } from 'lucide-react';
import { useWishlist } from '@/components/WhishlistContext';
import ProductCard from '@/components/ProductCard';
import { toCardProduct } from '@/lib/cardProduct';

export default function WishlistPage() {
  const { wishlist } = useWishlist();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!wishlist.length) {
      setProducts([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    fetch('/api/products/by-ids', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ids: wishlist }),
    })
      .then((r) => r.json())
      .then((d) => setProducts(d.products || []))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [wishlist]);

  return (
    <div className="bg-[#F6EFE6] min-h-[70vh] py-10 sm:py-14">
      <div className="sy-container">
        <div className="flex items-center justify-between gap-4 mb-8 pb-4 border-b border-[#E8D8C8]">
          <div>
            <h1 className="text-[28px] sm:text-[36px] font-bold text-[#2B1B15]">Your Wishlist</h1>
            <p className="text-sm text-[#705B4F]">{wishlist.length} saved {wishlist.length === 1 ? 'item' : 'items'}</p>
          </div>
          <Link href="/products" className="text-sm font-semibold text-[#5B3A2D] hover:underline inline-flex items-center gap-1">
            Browse all <ArrowRight size={14} />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-80 rounded-[16px] sy-skeleton" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="bg-white rounded-[20px] border border-[#E8D8C8] p-12 text-center max-w-md mx-auto">
            <Heart size={32} className="mx-auto text-[#D8B28C] mb-3" />
            <h2 className="text-xl font-bold text-[#2B1B15]">No saved spices yet</h2>
            <p className="text-sm text-[#705B4F] mt-1">Tap the heart on any spice to save it here.</p>
            <Link href="/products" className="mt-5 btn-primary inline-block text-sm">Explore Products</Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {products.map((p) => (
              <ProductCard key={p._id} product={toCardProduct(p)} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
