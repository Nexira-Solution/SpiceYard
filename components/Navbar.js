'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Search, ShoppingCart, Heart, Menu, X, ChevronRight, ArrowRight,
} from 'lucide-react';
import { useCart } from './CartContext';
import { useWishlist } from './WhishlistContext';
import CouponMarquee from './CouponMarquee';
import { formatINR } from '@/lib/utils';

export default function Navbar({ categories = [], settings = null }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [searching, setSearching] = useState(false);

  const searchRef = useRef(null);
  const headerRef = useRef(null);
  const router = useRouter();
  const pathname = usePathname();
  const { count, openDrawer } = useCart();
  const { wishlist } = useWishlist();
  const wishlistCount = wishlist?.length || 0;

  const storeName = settings?.storeName || 'Spiceyard';
  const logoSrc = '/logo.png?v=spiceyard';

  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/products', label: 'All Products' },
    { href: '/about', label: 'About' },
    { href: '/track-order', label: 'Track Order' },
    { href: '/bulk-enquiry', label: 'Bulk Enquiry' },
  ];

  const isActive = (href) => {
    if (href === '/') return pathname === '/';
    return pathname?.startsWith(href);
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (searchOpen) {
      const t = setTimeout(() => searchRef.current?.focus(), 100);
      return () => clearTimeout(t);
    }
    setSuggestions([]);
  }, [searchOpen]);

  // Live product search suggestions (triggers from the very first character typed)
  useEffect(() => {
    const trimmed = query.trim();
    if (!searchOpen || trimmed.length < 1) {
      setSuggestions([]);
      setSearching(false);
      return;
    }
    setSearching(true);
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(trimmed)}`, {
          signal: controller.signal,
        });
        const data = await res.json();
        setSuggestions((data.products || []).slice(0, 8));
      } catch (e) {
        if (e.name !== 'AbortError') setSuggestions([]);
      } finally {
        setSearching(false);
      }
    }, 150);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, searchOpen]);

  // Auto-close search bar when clicking/tapping outside header
  useEffect(() => {
    if (!searchOpen) return;
    const onOutside = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setSearchOpen(false);
      }
    };
    const onScroll = () => {
      if (!query.trim()) setSearchOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('touchstart', onOutside, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('touchstart', onOutside);
      window.removeEventListener('scroll', onScroll);
    };
  }, [searchOpen, query]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  function onSearchSubmit(e) {
    e.preventDefault();
    const q = query.trim();
    if (q) {
      router.push(`/products?q=${encodeURIComponent(q)}`);
      setSearchOpen(false);
    }
  }

  return (
    <>
      <CouponMarquee initialMarquee={settings?.marquee || null} />

      <header
        ref={headerRef}
        className={`sticky top-0 z-50 transition-all duration-300 border-b ${
          scrolled
            ? 'bg-[#F6EFE6]/95 backdrop-blur-md border-[#E8D8C8] shadow-[0_6px_24px_-12px_rgba(91,58,45,0.2)]'
            : 'bg-[#F6EFE6] border-[#E8D8C8]/70'
        }`}
      >
        <div className="sy-container">
          <div className="h-[72px] sm:h-[80px] flex items-center justify-between gap-4">
            {/* Logo */}
            <Link
              href="/"
              aria-label={storeName}
              className="flex items-center shrink-0 group"
            >
              <div className="relative h-12 w-32 sm:h-14 sm:w-36 transition-transform duration-300 group-hover:scale-[1.03]">
                <Image
                  src={logoSrc}
                  alt={storeName}
                  fill
                  sizes="144px"
                  className="object-contain object-left"
                  priority
                />
              </div>
            </Link>

            {/* Desktop Navigation (no dropdown on All Products, no Account icon) */}
            <nav className="hidden lg:flex items-center gap-8" aria-label="Primary navigation">
              {navLinks.map((link) => {
                const active = isActive(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`relative py-2 text-[15px] font-medium transition-colors ${
                      active ? 'text-[#5B3A2D] font-semibold' : 'text-[#2B1B15] hover:text-[#5B3A2D]'
                    }`}
                  >
                    {link.label}
                    {active && (
                      <motion.span
                        layoutId="nav-underline"
                        className="absolute left-0 right-0 -bottom-0.5 h-[2px] rounded-full bg-[#5B3A2D]"
                      />
                    )}
                  </Link>
                );
              })}
            </nav>

            {/* Right Actions: Search, Wishlist, Cart (profile/login icon removed) */}
            <div className="flex items-center gap-1 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setSearchOpen((v) => !v)}
                aria-label="Search spices"
                className="w-10 h-10 rounded-full flex items-center justify-center text-[#2B1B15] hover:bg-[#F0E2D2] transition-colors"
              >
                {searchOpen ? <X size={20} strokeWidth={1.8} /> : <Search size={20} strokeWidth={1.8} />}
              </button>

              <Link
                href="/wishlist"
                aria-label="Wishlist"
                className="hidden sm:flex relative w-10 h-10 rounded-full items-center justify-center text-[#2B1B15] hover:bg-[#F0E2D2] transition-colors"
              >
                <Heart
                  size={20}
                  strokeWidth={1.8}
                  className={wishlistCount > 0 ? 'text-[#5B3A2D]' : ''}
                  fill={wishlistCount > 0 ? '#5B3A2D' : 'none'}
                />
                {wishlistCount > 0 && (
                  <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#A66A3F] text-white text-[10px] font-bold flex items-center justify-center">
                    {wishlistCount > 9 ? '9+' : wishlistCount}
                  </span>
                )}
              </Link>

              <button
                type="button"
                onClick={openDrawer}
                aria-label={`Open cart (${count} items)`}
                className="relative w-10 h-10 rounded-full flex items-center justify-center text-[#2B1B15] hover:bg-[#F0E2D2] transition-colors"
              >
                <ShoppingCart size={20} strokeWidth={1.8} />
                <motion.span
                  key={count}
                  initial={{ scale: 0.6 }}
                  animate={{ scale: 1 }}
                  className="absolute top-0.5 right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#5B3A2D] text-white text-[10px] font-bold flex items-center justify-center border-2 border-[#F6EFE6]"
                >
                  {count > 99 ? '99+' : count}
                </motion.span>
              </button>

              {/* Mobile menu trigger at far right */}
              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                aria-label="Open menu"
                className="lg:hidden w-10 h-10 rounded-full flex items-center justify-center text-[#2B1B15] hover:bg-[#F0E2D2] transition-colors shrink-0"
              >
                <Menu size={22} strokeWidth={1.8} />
              </button>
            </div>
          </div>
        </div>

        {/* Search Overlay */}
        <AnimatePresence>
          {searchOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden bg-[#FFFFFF] border-t border-[#E8D8C8]"
            >
              <div className="sy-container py-4">
                <form onSubmit={onSearchSubmit} className="max-w-2xl mx-auto">
                  <div className="flex items-center gap-2.5 bg-[#F6EFE6] border border-[#E8D8C8] focus-within:border-[#5B3A2D] rounded-[12px] px-4 py-2.5 transition-colors">
                    <Search size={18} className="text-[#705B4F] shrink-0" />
                    <input
                      ref={searchRef}
                      type="search"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Search turmeric, garam masala, cumin seeds..."
                      className="w-full bg-transparent outline-none text-sm text-[#2B1B15] placeholder:text-[#705B4F]"
                    />
                    <button
                      type="submit"
                      className="shrink-0 px-4 py-1.5 rounded-[8px] bg-[#5B3A2D] hover:bg-[#452A20] text-white text-xs font-semibold transition-colors"
                    >
                      Search
                    </button>
                  </div>
                </form>

                {query.trim().length >= 1 && (
                  <div className="max-w-2xl mx-auto mt-3">
                    {searching ? (
                      <p className="text-xs text-[#705B4F] px-2 py-2">Searching spices…</p>
                    ) : suggestions.length > 0 ? (
                      <div className="space-y-2.5">
                        <div className="grid sm:grid-cols-2 gap-2 max-h-[300px] overflow-y-auto pr-1">
                          {suggestions.map((p) => {
                            const img = p.variants?.[0]?.images?.[0] || '/images/products/turmeric-powder.jpg';
                            return (
                              <Link
                                key={p._id}
                                href={`/products/${p.slug}`}
                                onClick={() => { setSearchOpen(false); setQuery(''); }}
                                className="flex items-center gap-3 p-2 rounded-[10px] hover:bg-[#F6EFE6] border border-transparent hover:border-[#E8D8C8] transition-all"
                              >
                                <div className="relative w-11 h-11 rounded-[8px] bg-[#F6EFE6] overflow-hidden shrink-0">
                                  <Image src={img} alt={p.name} fill sizes="44px" className="object-cover object-center" />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <p className="text-sm font-semibold text-[#2B1B15] truncate">{p.name}</p>
                                  <p className="text-[11px] text-[#705B4F] truncate">
                                    {p.category?.name ? `${p.category.name} · ` : ''}
                                    <span className="font-bold text-[#5B3A2D]">{formatINR(p.basePrice)}</span>
                                  </p>
                                </div>
                              </Link>
                            );
                          })}
                        </div>
                        <div className="pt-1 border-t border-[#E8D8C8] text-right">
                          <Link
                            href={`/products?q=${encodeURIComponent(query.trim())}`}
                            onClick={() => setSearchOpen(false)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#5B3A2D] hover:underline"
                          >
                            View all results for &ldquo;{query.trim()}&rdquo; <ArrowRight size={13} />
                          </Link>
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs text-[#705B4F] px-2 py-2">No spices matched &ldquo;{query}&rdquo;.</p>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Mobile Slide-Out Menu */}
      <AnimatePresence>
        {menuOpen && (
          <div className="fixed inset-0 z-[70] lg:hidden" role="dialog" aria-modal="true" aria-label="Mobile menu">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMenuOpen(false)}
              className="absolute inset-0 bg-[#2B1B15]/45 backdrop-blur-[2px]"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="absolute right-0 top-0 bottom-0 w-[85%] max-w-[340px] bg-[#F6EFE6] border-l border-[#E8D8C8] flex flex-col shadow-2xl"
            >
              <div className="flex items-center justify-between px-5 py-4 border-b border-[#E8D8C8]">
                <div className="relative h-11 w-32">
                  <Image src={logoSrc} alt={storeName} fill sizes="128px" className="object-contain object-left" />
                </div>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Close menu"
                  className="w-9 h-9 rounded-full flex items-center justify-center text-[#2B1B15] hover:bg-[#F0E2D2]"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-4 py-5 space-y-6">
                <nav className="space-y-1">
                  {navLinks.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMenuOpen(false)}
                      className={`flex items-center justify-between px-3.5 py-3 rounded-[10px] text-[15px] font-semibold transition-colors ${
                        isActive(link.href)
                          ? 'bg-[#5B3A2D] text-white'
                          : 'text-[#2B1B15] hover:bg-[#F0E2D2]'
                      }`}
                    >
                      {link.label}
                      <ChevronRight size={16} className="opacity-70" />
                    </Link>
                  ))}
                </nav>

                {categories.length > 0 && (
                  <div>
                    <p className="px-3.5 mb-2 text-xs font-semibold uppercase tracking-wider text-[#A66A3F]">
                      Categories
                    </p>
                    <div className="space-y-0.5">
                      {categories.map((cat) => (
                        <Link
                          key={cat._id}
                          href={`/category/${cat.slug}`}
                          onClick={() => setMenuOpen(false)}
                          className="flex items-center justify-between px-3.5 py-2.5 rounded-[10px] text-sm font-medium text-[#2B1B15] hover:bg-[#F0E2D2] transition-colors"
                        >
                          {cat.name}
                          <ChevronRight size={14} className="text-[#A66A3F]" />
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                <div className="pt-4 border-t border-[#E8D8C8] space-y-1">
                  <Link
                    href="/wishlist"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-3 px-3.5 py-2.5 rounded-[10px] text-sm font-medium text-[#2B1B15] hover:bg-[#F0E2D2]"
                  >
                    <Heart size={16} /> Wishlist {wishlistCount > 0 ? `(${wishlistCount})` : ''}
                  </Link>
                  <Link
                    href="/contact"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-3 px-3.5 py-2.5 rounded-[10px] text-sm font-medium text-[#2B1B15] hover:bg-[#F0E2D2]"
                  >
                    <ArrowRight size={16} /> Contact Us
                  </Link>
                </div>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
