'use client';

import Link from 'next/link';
import { User, PackageSearch, Heart, ShoppingCart, ArrowRight } from 'lucide-react';
import { useCart } from '@/components/CartContext';
import { useWishlist } from '@/components/WhishlistContext';

export default function AccountPage() {
  const { count } = useCart();
  const { wishlist } = useWishlist();

  return (
    <div className="bg-[#F6EFE6] min-h-[75vh] py-12 sm:py-16 px-4">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="bg-white rounded-[20px] border border-[#E8D8C8] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="w-14 h-14 rounded-full bg-[#F0E2D2] border border-[#D8B28C] flex items-center justify-center text-[#5B3A2D]">
              <User size={26} />
            </span>
            <div>
              <h1 className="text-2xl font-bold text-[#2B1B15]">My SpiceYard Account</h1>
              <p className="text-sm text-[#705B4F]">Track your orders, manage saved spices and explore your cart.</p>
            </div>
          </div>
          <Link href="/products" className="btn-primary text-sm inline-flex items-center gap-2 self-start sm:self-center">
            Shop Spices <ArrowRight size={15} />
          </Link>
        </div>

        <div className="grid sm:grid-cols-3 gap-5">
          <Link href="/track-order" className="bg-white rounded-[16px] border border-[#E8D8C8] hover:border-[#D8B28C] p-6 transition-all group">
            <span className="w-11 h-11 rounded-[12px] bg-[#F6EFE6] text-[#5B3A2D] flex items-center justify-center mb-4">
              <PackageSearch size={20} />
            </span>
            <h2 className="text-base font-bold text-[#2B1B15] group-hover:text-[#5B3A2D]">Order History &amp; Tracking</h2>
            <p className="text-xs text-[#705B4F] mt-1">Securely look up any order using your order number and mobile.</p>
          </Link>

          <Link href="/wishlist" className="bg-white rounded-[16px] border border-[#E8D8C8] hover:border-[#D8B28C] p-6 transition-all group">
            <span className="w-11 h-11 rounded-[12px] bg-[#F6EFE6] text-[#5B3A2D] flex items-center justify-center mb-4">
              <Heart size={20} />
            </span>
            <h2 className="text-base font-bold text-[#2B1B15] group-hover:text-[#5B3A2D]">Saved Wishlist ({wishlist.length})</h2>
            <p className="text-xs text-[#705B4F] mt-1">View your favourite whole spices and masala blends.</p>
          </Link>

          <Link href="/cart" className="bg-white rounded-[16px] border border-[#E8D8C8] hover:border-[#D8B28C] p-6 transition-all group">
            <span className="w-11 h-11 rounded-[12px] bg-[#F6EFE6] text-[#5B3A2D] flex items-center justify-center mb-4">
              <ShoppingCart size={20} />
            </span>
            <h2 className="text-base font-bold text-[#2B1B15] group-hover:text-[#5B3A2D]">Shopping Cart ({count})</h2>
            <p className="text-xs text-[#705B4F] mt-1">Review your selected packs and proceed to checkout.</p>
          </Link>
        </div>
      </div>
    </div>
  );
}
