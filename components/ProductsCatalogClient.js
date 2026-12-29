'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Search, X, ChevronLeft, ChevronRight, SlidersHorizontal } from 'lucide-react';
import ProductCard from './ProductCard';

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'popular', label: 'Popularity' },
  { value: 'priceLow', label: 'Price: Low to High' },
  { value: 'priceHigh', label: 'Price: High to Low' },
];

const PACK_SIZES = ['25 g', '50 g', '100 g', '250 g', '500 g', '1 kg'];

export default function ProductsCatalogClient({
  cards = [],
  total = 0,
  page = 1,
  totalPages = 1,
  categories = [],
  currentFilters = {},
  heading = 'All Spices & Masalas',
  subheading = '',
  lockedCategory = null,
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [searchInput, setSearchInput] = useState(currentFilters.q || '');
  const [minPrice, setMinPrice] = useState(currentFilters.minPrice || '');
  const [maxPrice, setMaxPrice] = useState(currentFilters.maxPrice || '');
  const [showMore, setShowMore] = useState(false);
  const firstRenderRef = useRef(true);

  // Sync input if URL ?q= changes (e.g. from Navbar search)
  useEffect(() => {
    setSearchInput(currentFilters.q || '');
  }, [currentFilters.q]);

  // Live filter products as user types (debounced)
  useEffect(() => {
    if (firstRenderRef.current) {
      firstRenderRef.current = false;
      return;
    }
    const trimmed = searchInput.trim();
    if (trimmed === (currentFilters.q || '')) return;
    const timer = setTimeout(() => {
      const params = new URLSearchParams(searchParams?.toString() || '');
      if (trimmed) params.set('q', trimmed);
      else params.delete('q');
      params.delete('page');
      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    }, 260);
    return () => clearTimeout(timer);
  }, [searchInput, currentFilters.q, pathname, router, searchParams]);

  function updateParams(patch) {
    const params = new URLSearchParams(searchParams?.toString() || '');
    Object.entries(patch).forEach(([key, val]) => {
      if (val === undefined || val === null || val === '' || val === false) {
        params.delete(key);
      } else {
        params.set(key, String(val));
      }
    });
    if (!('page' in patch)) params.delete('page');
    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  }

  function clearAll() {
    setSearchInput('');
    setMinPrice('');
    setMaxPrice('');
    router.push(pathname);
  }

  function handleSearchSubmit(e) {
    e.preventDefault();
    updateParams({ q: searchInput.trim() });
  }

  function handlePriceApply(e) {
    e.preventDefault();
    updateParams({ minPrice: minPrice.trim(), maxPrice: maxPrice.trim() });
  }

  const activeChips = [];
  if (currentFilters.q) activeChips.push({ label: `"${currentFilters.q}"`, key: 'q' });
  if (!lockedCategory && currentFilters.category) {
    const c = categories.find((x) => x.slug === currentFilters.category);
    activeChips.push({ label: c?.name || currentFilters.category, key: 'category' });
  }
  if (currentFilters.packSize) activeChips.push({ label: currentFilters.packSize, key: 'packSize' });
  if (currentFilters.minPrice) activeChips.push({ label: `Min ₹${currentFilters.minPrice}`, key: 'minPrice' });
  if (currentFilters.maxPrice) activeChips.push({ label: `Max ₹${currentFilters.maxPrice}`, key: 'maxPrice' });
  if (currentFilters.inStock === '1') activeChips.push({ label: 'In Stock Only', key: 'inStock' });

  return (
    <div className="bg-[#F6EFE6] min-h-screen py-8 sm:py-12">
      <div className="sy-container">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-[#705B4F] mb-4" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-[#5B3A2D]">Home</Link>
          <span>/</span>
          {lockedCategory ? (
            <>
              <Link href="/products" className="hover:text-[#5B3A2D]">Products</Link>
              <span>/</span>
              <span className="text-[#2B1B15] font-semibold">{lockedCategory.name}</span>
            </>
          ) : (
            <span className="text-[#2B1B15] font-semibold">All Products</span>
          )}
        </nav>

        {/* Heading */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
          <div>
            <h1 className="text-[28px] sm:text-[38px] font-bold tracking-tight text-[#2B1B15] leading-tight">
              {heading}
            </h1>
            {subheading && (
              <p className="text-sm sm:text-base text-[#705B4F] mt-1 max-w-2xl">{subheading}</p>
            )}
          </div>
          <span className="text-xs sm:text-sm font-medium text-[#705B4F] shrink-0">
            Showing {cards.length} of {total} {total === 1 ? 'product' : 'products'}
          </span>
        </div>

        {/* TOP Horizontal Filter Bar */}
        <div className="bg-white rounded-[16px] border border-[#E8D8C8] p-4 mb-6 shadow-[0_6px_22px_-16px_rgba(91,58,45,0.2)] space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            {/* Search (live filters as you type) */}
            <form onSubmit={handleSearchSubmit} className="flex-1 min-w-[200px] sm:max-w-[280px]">
              <div className="flex items-center gap-2 px-3 py-2 rounded-[10px] bg-[#F6EFE6] border border-[#E8D8C8] focus-within:border-[#5B3A2D]">
                <Search size={15} className="text-[#705B4F] shrink-0" />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search spices..."
                  className="w-full bg-transparent outline-none text-sm text-[#2B1B15] placeholder:text-[#705B4F]"
                />
                {searchInput && (
                  <button
                    type="button"
                    onClick={() => setSearchInput('')}
                    aria-label="Clear search"
                    className="text-[#806B5E] hover:text-[#2B1B15] shrink-0"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
            </form>

            {/* Category dropdown */}
            {!lockedCategory && categories.length > 0 && (
              <select
                value={currentFilters.category || ''}
                onChange={(e) => updateParams({ category: e.target.value })}
                aria-label="Filter by category"
                className="px-3.5 py-2 rounded-[10px] bg-[#F6EFE6] border border-[#E8D8C8] text-sm font-medium text-[#2B1B15] outline-none focus:border-[#5B3A2D]"
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat.slug}>{cat.name}</option>
                ))}
              </select>
            )}

            {/* Pack Size dropdown */}
            <select
              value={currentFilters.packSize || ''}
              onChange={(e) => updateParams({ packSize: e.target.value })}
              aria-label="Filter by pack size"
              className="px-3.5 py-2 rounded-[10px] bg-[#F6EFE6] border border-[#E8D8C8] text-sm font-medium text-[#2B1B15] outline-none focus:border-[#5B3A2D]"
            >
              <option value="">All Pack Sizes</option>
              {PACK_SIZES.map((sz) => (
                <option key={sz} value={sz}>{sz}</option>
              ))}
            </select>

            {/* Price toggle button on compact screens / inline on desktop */}
            <button
              type="button"
              onClick={() => setShowMore((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[10px] text-sm font-medium border transition-colors ${
                showMore || currentFilters.minPrice || currentFilters.maxPrice
                  ? 'bg-[#F0E2D2] border-[#A66A3F] text-[#5B3A2D]'
                  : 'bg-[#F6EFE6] border-[#E8D8C8] text-[#2B1B15] hover:border-[#A66A3F]'
              }`}
            >
              <SlidersHorizontal size={14} /> Price &amp; Stock
            </button>

            {/* Sort pushed right */}
            <div className="ml-auto flex items-center gap-2">
              <select
                value={currentFilters.sort || 'newest'}
                onChange={(e) => updateParams({ sort: e.target.value })}
                aria-label="Sort products"
                className="px-3.5 py-2 rounded-[10px] bg-white border border-[#D8B28C] text-sm font-semibold text-[#2B1B15] outline-none focus:border-[#5B3A2D]"
              >
                {SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Expandable secondary row: Price Range + In Stock */}
          {showMore && (
            <form
              onSubmit={handlePriceApply}
              className="pt-3 border-t border-[#E8D8C8] flex flex-wrap items-center gap-3"
            >
              <span className="text-xs font-bold uppercase tracking-wider text-[#A66A3F]">Price (₹):</span>
              <input
                type="number"
                min="0"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                placeholder="Min"
                className="w-24 px-3 py-1.5 rounded-[8px] bg-[#F6EFE6] border border-[#E8D8C8] text-sm text-[#2B1B15] outline-none focus:border-[#5B3A2D]"
              />
              <span className="text-[#705B4F] text-xs">to</span>
              <input
                type="number"
                min="0"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                placeholder="Max"
                className="w-24 px-3 py-1.5 rounded-[8px] bg-[#F6EFE6] border border-[#E8D8C8] text-sm text-[#2B1B15] outline-none focus:border-[#5B3A2D]"
              />
              <button
                type="submit"
                className="px-4 py-1.5 rounded-[8px] bg-[#5B3A2D] hover:bg-[#452A20] text-white text-xs font-bold transition-colors"
              >
                Apply
              </button>

              <label className="ml-auto inline-flex items-center gap-2 cursor-pointer text-sm font-medium text-[#2B1B15]">
                <input
                  type="checkbox"
                  checked={currentFilters.inStock === '1'}
                  onChange={(e) => updateParams({ inStock: e.target.checked ? '1' : '' })}
                  className="w-4 h-4 accent-[#5B3A2D] rounded"
                />
                In Stock Only
              </label>
            </form>
          )}

          {/* Active filter chips */}
          {activeChips.length > 0 && (
            <div className="pt-2.5 border-t border-[#E8D8C8]/70 flex flex-wrap items-center gap-2">
              {activeChips.map((chip) => (
                <button
                  key={chip.key}
                  type="button"
                  onClick={() => updateParams({ [chip.key]: '' })}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F6EFE6] border border-[#D8B28C] text-xs font-semibold text-[#5B3A2D] hover:bg-[#F0E2D2] transition-colors"
                >
                  {chip.label}
                  <X size={12} />
                </button>
              ))}
              <button
                type="button"
                onClick={clearAll}
                className="text-xs font-semibold text-[#B54735] hover:underline ml-1"
              >
                Clear all
              </button>
            </div>
          )}
        </div>

        {/* Full-width Product Grid: 2 cols mobile, 3 cols tablet, 4 cols desktop */}
        {cards.length === 0 ? (
          <div className="bg-white rounded-[18px] border border-[#E8D8C8] py-16 px-6 text-center">
            <p className="text-lg font-bold text-[#2B1B15]">No spices matched your filters</p>
            <p className="text-sm text-[#705B4F] mt-1.5">
              Try removing a filter or searching for another spice.
            </p>
            <button type="button" onClick={clearAll} className="mt-5 btn-primary text-sm">
              Clear All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5 lg:gap-6">
            {cards.map((p, idx) => (
              <ProductCard key={p._id} product={p} priority={idx < 4} />
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <nav className="mt-10 flex items-center justify-center gap-4" aria-label="Pagination">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => updateParams({ page: page - 1 })}
              className="inline-flex items-center gap-1 px-4 py-2 rounded-[9px] bg-white border border-[#E8D8C8] text-sm font-semibold text-[#2B1B15] disabled:opacity-40 hover:border-[#5B3A2D] transition-colors"
            >
              <ChevronLeft size={16} /> Prev
            </button>
            <span className="text-sm text-[#705B4F]">
              Page <strong className="text-[#2B1B15]">{page}</strong> of {totalPages}
            </span>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => updateParams({ page: page + 1 })}
              className="inline-flex items-center gap-1 px-4 py-2 rounded-[9px] bg-white border border-[#E8D8C8] text-sm font-semibold text-[#2B1B15] disabled:opacity-40 hover:border-[#5B3A2D] transition-colors"
            >
              Next <ChevronRight size={16} />
            </button>
          </nav>
        )}
      </div>
    </div>
  );
}
