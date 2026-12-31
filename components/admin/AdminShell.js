'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard, Package, ListTree, ShoppingCart, Boxes, Gift, Image as ImageIcon,
  Star, Ticket, Mail, BarChart3, Settings as SettingsIcon, Menu, X, LogOut, ExternalLink,
} from 'lucide-react';

const NAV = [
  { href: '/admin',            label: 'Dashboard',      icon: LayoutDashboard },
  { href: '/admin/products',   label: 'Products',       icon: Package },
  { href: '/admin/categories', label: 'Categories',     icon: ListTree },
  { href: '/admin/orders',     label: 'Orders',         icon: ShoppingCart },
  { href: '/admin/inventory',  label: 'Inventory',      icon: Boxes },
  // { href: '/admin/combos',     label: 'Combo Offers',   icon: Gift },
  { href: '/admin/banners',    label: 'Banners',        icon: ImageIcon },
  // { href: '/admin/reviews',    label: 'Reviews',        icon: Star },
  // { href: '/admin/coupons',    label: 'Coupons',        icon: Ticket },
  { href: '/admin/enquiries',  label: 'Bulk Enquiries', icon: Mail },
  // { href: '/admin/reports',    label: 'Sales Reports',  icon: BarChart3 },
  { href: '/admin/settings',   label: 'Store Settings', icon: SettingsIcon },
];

export default function AdminShell({ admin, children }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    try {
      await fetch('/api/admin/logout', { method: 'POST' });
    } finally {
      router.push('/admin/login');
    }
  }

  const currentNav = NAV.find((n) =>
    n.href === '/admin' ? pathname === '/admin' : pathname?.startsWith(n.href)
  );

  return (
    <div className="min-h-screen flex bg-[#F6EFE6] text-[#2B1B15]">
      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 z-40 lg:hidden bg-[#2B1B15]/50 backdrop-blur-[1px]"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Deep spice-brown sidebar (opens from right on mobile, sticky left on desktop) */}
      <aside
        className={`fixed lg:sticky top-0 z-50 inset-y-0 right-0 lg:right-auto lg:left-0 w-64 h-screen bg-[#452A20] text-[#F6EFE6] flex flex-col transform transition-transform duration-200 lg:translate-x-0 shrink-0 ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between gap-2 px-4 py-4 border-b border-[#D8B28C]/20">
          <Link href="/admin" className="flex-1 flex items-center justify-center bg-[#F6EFE6] rounded-[12px] px-3 py-2">
            <div className="relative h-11 w-full max-w-[164px]">
              <Image src="/logo.png?v=spiceyard" alt="Spiceyard" fill sizes="164px" className="object-contain" priority />
            </div>
          </Link>
          <button
            type="button"
            className="lg:hidden text-[#F6EFE6]/80 hover:text-white shrink-0"
            onClick={() => setOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1 no-scrollbar">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = href === '/admin' ? pathname === '/admin' : pathname?.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                aria-current={active ? 'page' : undefined}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-[10px] text-sm font-medium transition-all ${
                  active
                    ? 'bg-[#FFFFFF] text-[#452A20] font-semibold shadow-sm'
                    : 'text-[#F6EFE6]/80 hover:bg-[#5B3A2D] hover:text-white'
                }`}
              >
                <Icon size={17} className={active ? 'text-[#5B3A2D]' : 'text-[#D8B28C]'} />
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-[#D8B28C]/20 space-y-1">
          <Link
            href="/"
            target="_blank"
            className="flex items-center gap-3 px-3.5 py-2 rounded-[10px] text-xs font-medium text-[#D8B28C] hover:bg-[#5B3A2D] hover:text-white transition-colors"
          >
            <ExternalLink size={15} /> View Storefront
          </Link>
          <button
            type="button"
            onClick={logout}
            className="flex items-center gap-3 px-3.5 py-2.5 rounded-[10px] text-sm font-medium text-[#F6EFE6]/80 hover:bg-[#B54735]/30 hover:text-white w-full transition-colors"
          >
            <LogOut size={17} /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-white border-b border-[#E8D8C8] px-4 sm:px-7 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Link href="/admin" className="lg:hidden relative h-9 w-24 shrink-0">
              <Image src="/logo.png?v=spiceyard" alt="Spiceyard" fill sizes="96px" className="object-contain object-left" />
            </Link>
            <div className="text-sm truncate lg:static absolute left-1/2 -translate-x-1/2 lg:translate-x-0 max-w-[44%] lg:max-w-none text-center lg:text-left pointer-events-none">
              <span className="text-[#705B4F] hidden sm:inline">Admin / </span>
              <span className="font-bold text-[#2B1B15]">{currentNav?.label || 'Dashboard'}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <span className="hidden sm:inline-block text-xs font-medium text-[#705B4F]">
              {admin?.name || admin?.email || 'Admin'}
            </span>
            <span className="hidden sm:flex w-8 h-8 rounded-full bg-[#5B3A2D] text-[#D8B28C] text-xs font-bold items-center justify-center">
              {(admin?.name || admin?.email || 'A').charAt(0).toUpperCase()}
            </span>
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-2 rounded-[8px] hover:bg-[#F6EFE6] text-[#2B1B15]"
            >
              <Menu size={22} />
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-7 max-w-[1320px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
