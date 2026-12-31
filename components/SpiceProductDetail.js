'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Home, ChevronRight, ChevronUp, ChevronDown, ChevronLeft,
  Crown, Star, Check, Minus, Plus, Truck, ShoppingCart, Zap,
  Heart, ZoomIn, Leaf, FlaskConical, Award, CookingPot, Soup,
  BadgeCheck, CheckCircle2, ArrowRight, X,
} from 'lucide-react';
import { formatINR } from '@/lib/utils';
import { getSizeStock, getVariantTotalStock } from '@/lib/stock';
import { applyDiscount, isDiscountLive } from '@/lib/discount';
import { useCart } from '@/components/CartContext';
import { useWishlist } from '@/components/WhishlistContext';
import SpiceProductCard from '@/components/products/SpiceProductCard';
import toast from 'react-hot-toast';

const TRUST_ICONS = [Leaf, FlaskConical, Truck, Award];

function pickTrustIcon(label, idx) {
  const s = String(label || '').toLowerCase();
  if (s.includes('natural') || s.includes('organic') || s.includes('pure')) return Leaf;
  if (s.includes('preservative') || s.includes('chemical') || s.includes('additive')) return FlaskConical;
  if (s.includes('farm') || s.includes('delivery') || s.includes('shipping') || s.includes('kitchen')) return Truck;
  if (s.includes('quality') || s.includes('premium') || s.includes('grade')) return Award;
  return TRUST_ICONS[idx % TRUST_ICONS.length];
}

const HIGHLIGHT_ICONS = [CookingPot, Leaf, Soup, BadgeCheck];

function pickHighlightIcon(item, idx) {
  const text = `${item?.title || ''} ${item?.subtitle || ''}`.toLowerCase();
  if (text.includes('aroma') || text.includes('fresh') || text.includes('leaf') || text.includes('natural')) return Leaf;
  if (text.includes('flavour') || text.includes('flavor') || text.includes('taste') || text.includes('curry')) return Soup;
  if (text.includes('blend') || text.includes('roast') || text.includes('traditional') || text.includes('cook')) return CookingPot;
  if (text.includes('everyday') || text.includes('quality') || text.includes('pure') || text.includes('use')) return BadgeCheck;
  return HIGHLIGHT_ICONS[idx % HIGHLIGHT_ICONS.length];
}

export default function SpiceProductDetail({ data, trustFeatures = [] }) {
  const router = useRouter();
  const { addItem } = useCart();
  const { isWishlisted, addToWishlist, removeFromWishlist } = useWishlist();
  const { product, reviews = [], related = [] } = data;

  const variants = useMemo(() => product.variants || [], [product.variants]);
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(() => {
    const idx = variants.findIndex((v) => getVariantTotalStock(v) > 0);
    return idx >= 0 ? idx : 0;
  });

  const activeVariant = variants[selectedVariantIdx] || null;
  const images = useMemo(() => {
    const primary = (activeVariant?.images || []).filter(Boolean);
    const allVariantImgs = variants.flatMap((v) => (v?.images || []).filter(Boolean));
    const unique = [...new Set([...primary, ...allVariantImgs])];
    return unique.length ? unique : ['/images/products/turmeric-powder.jpg'];
  }, [activeVariant, variants]);

  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);

  const sizes = useMemo(() => activeVariant?.sizes || [], [activeVariant]);
  const [selectedSize, setSelectedSize] = useState(() => {
    const inStock = sizes.find((s) =>
      activeVariant?.stockMode === 'common' ? true : (s.stock || 0) > 0
    );
    return inStock?.size || sizes[0]?.size || 'One Size';
  });

  const [qty, setQty] = useState(1);
  const [activeTab, setActiveTab] = useState('description');
  const [fromDiscount, setFromDiscount] = useState(false);
  const [busyAction, setBusyAction] = useState(''); // '' | 'cart' | 'buy'
  const touchStartX = useRef(null);
  const carouselRef = useRef(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setFromDiscount(new URLSearchParams(window.location.search).get('src') === 'discount');
    }
  }, []);

  const useDiscount = fromDiscount && isDiscountLive(product);
  const sizeObj = sizes.find((s) => s.size === selectedSize);
  const baseUnitPrice =
    Number(sizeObj?.price) > 0
      ? Number(sizeObj.price)
      : Number(activeVariant?.price) || Number(product.basePrice) || 0;
  const unitPrice = useDiscount ? applyDiscount(baseUnitPrice, product.discount) : baseUnitPrice;

  // Compare-at scales proportionally when a larger pack is selected, or uses exact per-size compareAtPrice if set
  const rawCompareAt = (() => {
    if (useDiscount) return baseUnitPrice;
    if (Number(sizeObj?.compareAtPrice) > unitPrice) return Number(sizeObj.compareAtPrice);
    if (Number(activeVariant?.compareAtPrice) > unitPrice) return Number(activeVariant.compareAtPrice);
    const vBase = Number(activeVariant?.price) || 0;
    const vCmp = Number(activeVariant?.compareAtPrice) || 0;
    if (vBase > 0 && vCmp > vBase && unitPrice > vBase) {
      return Math.round((unitPrice * (vCmp / vBase)) / 5) * 5 - 1;
    }
    return 0;
  })();

  const compareAt = rawCompareAt > unitPrice ? rawCompareAt : 0;
  const discountPct = compareAt ? Math.round(((compareAt - unitPrice) / compareAt) * 100) : 0;

  const stock = activeVariant ? getSizeStock(activeVariant, selectedSize) : 0;
  const outOfStock = stock <= 0;
  const lowStock = !outOfStock && stock <= 5;
  const wished = isWishlisted(product._id);

  const hasRealSizes = sizes.length > 0 && !(sizes.length === 1 && sizes[0].size === 'One Size');
  const displaySizeSuffix =
    selectedSize && selectedSize !== 'One Size' ? ` (${selectedSize})` : '';

  const prevImage = () => setActiveImgIdx((i) => (i === 0 ? images.length - 1 : i - 1));
  const nextImage = () => setActiveImgIdx((i) => (i === images.length - 1 ? 0 : i + 1));

  function onTouchStart(e) {
    touchStartX.current = e.touches[0].clientX;
  }
  function onTouchEnd(e) {
    if (touchStartX.current == null || images.length < 2) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) > 40) (dx < 0 ? nextImage() : prevImage());
  }

  function handleSelectSize(sz) {
    setSelectedSize(sz);
    const sStock = getSizeStock(activeVariant, sz);
    setQty((q) => (sStock > 0 ? Math.min(q, sStock) : 1));
  }

  function handleWishlist() {
    if (wished) removeFromWishlist(product._id);
    else addToWishlist(product._id);
  }

  function buildPayload() {
    return {
      productId: product._id,
      variantId: activeVariant._id,
      comboId: null,
      name: product.name,
      image: images[0],
      color: activeVariant.color || 'Standard',
      size: selectedSize,
      price: unitPrice,
      priceSource: useDiscount ? 'discount' : 'regular',
      weight: Number(sizeObj?.weightGrams) || Number(product.weight) || 0,
      qty,
      stock,
    };
  }

  function handleAddToCart() {
    if (busyAction || outOfStock || !activeVariant) {
      if (outOfStock) toast.error('This pack size is out of stock');
      return;
    }
    setBusyAction('cart');
    addItem(buildPayload());
    setTimeout(() => setBusyAction(''), 300);
  }

  function handleBuyNow() {
    if (busyAction || outOfStock || !activeVariant) {
      if (outOfStock) toast.error('This pack size is out of stock');
      return;
    }
    setBusyAction('buy');
    const ok = addItem(buildPayload(), { openDrawer: false });
    if (ok) router.push('/checkout');
    else setBusyAction('');
  }

  function scrollCarousel(dir) {
    if (!carouselRef.current) return;
    carouselRef.current.scrollBy({ left: dir * 280, behavior: 'smooth' });
  }

  const hasRating = Number(product.reviewCount) > 0 && Number(product.rating) > 0;
  const mainImage = images[activeImgIdx] || images[0];

  const tabs = [
    { id: 'description', label: 'Description' },
    { id: 'ingredients', label: 'Ingredients' },
    { id: 'nutrition', label: 'Nutritional Info' },
    // { id: 'reviews', label: `Reviews (${reviews.length})` },
  ];

  return (
    <div className="relative bg-[#F6EFE6] min-h-screen overflow-x-hidden">
      {/* Subtle decorative corner leaf accents */}
      <Leaf
        aria-hidden="true"
        className="pointer-events-none hidden lg:block absolute top-10 -right-5 text-[#477A45]/20 rotate-[25deg]"
        size={72}
        strokeWidth={1.1}
      />

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 pt-3 sm:pt-4 pb-16 sm:pb-20">
        {/* ABOVE-THE-FOLD 100vh SECTION: Breadcrumb + Gallery/Info + Trust Benefits */}
        <div className="lg:min-h-[calc(100vh-120px)] flex flex-col justify-between">
          <div>
            {/* 1. Breadcrumb Navigation */}
            <nav
              className="flex flex-wrap items-center gap-1.5 text-[12px] sm:text-[13px] text-[#705B4F] mb-3 sm:mb-4"
              aria-label="Breadcrumb"
            >
              <Link href="/" className="inline-flex items-center gap-1 hover:text-[#5B3A2D] transition-colors">
                <Home size={13} strokeWidth={1.8} />
                <span>Home</span>
              </Link>
              <ChevronRight size={13} className="text-[#A66A3F]/70" />
              {product.category?.slug ? (
                <>
                  <Link href={`/category/${product.category.slug}`} className="hover:text-[#5B3A2D] transition-colors">
                    {product.category.name}
                  </Link>
                  <ChevronRight size={13} className="text-[#A66A3F]/70" />
                </>
              ) : (
                <>
                  <Link href="/products" className="hover:text-[#5B3A2D] transition-colors">
                    All Products
                  </Link>
                  <ChevronRight size={13} className="text-[#A66A3F]/70" />
                </>
              )}
              <span className="font-semibold text-[#2B1B15] truncate">{product.name}</span>
            </nav>

            {/* 2 & 3. Main Two-Column Product Area */}
            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,48fr)_minmax(0,52fr)] gap-6 lg:gap-[36px] items-center">
              {/* LEFT: Gallery (Square Main Image + Prev/Next Arrows) */}
              <div className="flex flex-col-reverse sm:flex-row gap-3 items-center sm:items-start justify-center">
                {/* Vertical Thumbnail Column */}
                {images.length > 1 && (
                  <div className="flex sm:flex-col items-center gap-[10px] w-full sm:w-[70px] shrink-0 overflow-x-auto sm:overflow-visible no-scrollbar">
                    <button
                      type="button"
                      onClick={prevImage}
                      aria-label="Previous image"
                      className="hidden sm:flex w-7 h-5 items-center justify-center text-[#705B4F] hover:text-[#5B3A2D] transition-colors"
                    >
                      <ChevronUp size={16} />
                    </button>

                    {images.map((img, i) => {
                      const active = i === activeImgIdx;
                      return (
                        <button
                          key={`${img}-${i}`}
                          type="button"
                          onClick={() => setActiveImgIdx(i)}
                          aria-label={`Select image ${i + 1}`}
                          className={`relative w-[64px] h-[64px] sm:w-[70px] sm:h-[70px] rounded-[12px] overflow-hidden shrink-0 bg-[#FFFDF9] border-2 transition-all ${
                            active
                              ? 'border-[#5B3A2D] shadow-sm'
                              : 'border-[#E8D8C8] opacity-75 hover:opacity-100 hover:border-[#D8B28C]'
                          }`}
                        >
                          <Image src={img} alt="" fill sizes="70px" className="object-contain p-0.5" />
                        </button>
                      );
                    })}

                    <button
                      type="button"
                      onClick={nextImage}
                      aria-label="Next image"
                      className="hidden sm:flex w-7 h-5 items-center justify-center text-[#705B4F] hover:text-[#5B3A2D] transition-colors"
                    >
                      <ChevronDown size={16} />
                    </button>
                  </div>
                )}

                {/* TRUE SQUARE Main Image Box (fits cleanly inside 100vh) */}
                <div
                  className="relative w-full aspect-square max-w-[min(100%,calc(100vh-230px),520px)] rounded-[20px] bg-[#EAD5BC] border border-[#E8D8C8] overflow-hidden touch-pan-y shadow-[0_14px_34px_-18px_rgba(91,58,45,0.25)]"
                  onTouchStart={onTouchStart}
                  onTouchEnd={onTouchEnd}
                >
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={mainImage}
                      initial={{ opacity: 0.35, scale: 0.985 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0.35 }}
                      transition={{ duration: 0.22, ease: 'easeOut' }}
                      onClick={() => setZoomOpen(true)}
                      className="relative w-full h-full cursor-zoom-in"
                    >
                      <Image
                        src={mainImage}
                        alt={`${product.name}${displaySizeSuffix}`}
                        fill
                        priority
                        sizes="(max-width: 1024px) 100vw, 520px"
                        className="object-contain"
                      />
                    </motion.div>
                  </AnimatePresence>

                  {/* Previous / Next Navigation Arrows directly on the main image */}
                  {images.length > 1 && (
                    <>
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.88 }}
                        onClick={(e) => { e.stopPropagation(); prevImage(); }}
                        aria-label="Previous image"
                        className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/95 hover:bg-white border border-[#E8D8C8] shadow-md flex items-center justify-center text-[#5B3A2D] transition-colors"
                      >
                        <ChevronLeft size={20} strokeWidth={2} />
                      </motion.button>
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.88 }}
                        onClick={(e) => { e.stopPropagation(); nextImage(); }}
                        aria-label="Next image"
                        className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/95 hover:bg-white border border-[#E8D8C8] shadow-md flex items-center justify-center text-[#5B3A2D] transition-colors"
                      >
                        <ChevronRight size={20} strokeWidth={2} />
                      </motion.button>

                      {/* Image counter pill */}
                      <span className="absolute bottom-3.5 left-3.5 z-10 px-2.5 py-1 rounded-full bg-[#2B1B15]/70 backdrop-blur-sm text-white text-[11px] font-semibold tracking-wide">
                        {activeImgIdx + 1} / {images.length}
                      </span>
                    </>
                  )}

                  {/* Wishlist Heart (Top-Right White Circle) */}
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.88 }}
                    onClick={handleWishlist}
                    aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
                    aria-pressed={wished}
                    className="absolute top-3.5 right-3.5 z-10 w-10 h-10 rounded-full bg-white/95 hover:bg-white border border-[#E8D8C8] shadow-sm flex items-center justify-center transition-colors"
                  >
                    <Heart
                      size={18}
                      strokeWidth={1.8}
                      className={wished ? 'text-[#B54735]' : 'text-[#5B3A2D]'}
                      fill={wished ? '#B54735' : 'none'}
                    />
                  </motion.button>

                  {/* Zoom Icon (Bottom-Right White Circle) */}
                  <button
                    type="button"
                    onClick={() => setZoomOpen(true)}
                    aria-label="Zoom product image"
                    className="absolute bottom-3.5 right-3.5 z-10 w-10 h-10 rounded-full bg-white/95 hover:bg-white border border-[#E8D8C8] shadow-sm flex items-center justify-center text-[#5B3A2D] transition-colors"
                  >
                    <ZoomIn size={18} strokeWidth={1.9} />
                  </button>
                </div>
              </div>

              {/* RIGHT: Product Information */}
              <div className="flex flex-col justify-center">
                {/* Bestseller Badge (only when marked bestseller) */}
                {product.isBestSeller && (
                  <span className="inline-flex items-center gap-1.5 w-fit px-3 py-1 rounded-full bg-[#5B3A2D] text-white text-[12px] font-semibold mb-2 shadow-sm">
                    <Crown size={13} className="text-[#F5B82E] fill-[#F5B82E]" />
                    Bestseller
                  </span>
                )}

                {/* Large Bold Product Title */}
                <h1 className="text-[28px] sm:text-[34px] xl:text-[38px] font-bold text-[#2B1B15] leading-[1.12] tracking-[-0.02em]">
                  {product.name}
                  {displaySizeSuffix}
                </h1>

                {/* Rating + Stock Badge Row */}
                <div className="flex items-center justify-between gap-3 mt-2 flex-wrap">
                  <div className="flex items-center gap-1.5 min-h-[22px]">
                    {hasRating && (
                      <>
                        <div className="flex items-center gap-0.5" aria-label={`${product.rating} out of 5 stars`}>
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              size={15}
                              className={
                                i < Math.round(product.rating)
                                  ? 'text-[#F5B82E] fill-[#F5B82E]'
                                  : 'text-[#E8D8C8] fill-[#E8D8C8]'
                              }
                            />
                          ))}
                        </div>
                        <span className="text-[14px] font-bold text-[#2B1B15] ml-1">
                          {Number(product.rating).toFixed(1)}
                        </span>
                        <span className="text-[13px] text-[#705B4F]">
                          ({product.reviewCount} {product.reviewCount === 1 ? 'Review' : 'Reviews'})
                        </span>
                      </>
                    )}
                  </div>

                  <span
                    className={`px-3 py-1 rounded-full text-[12px] font-bold shrink-0 ${
                      outOfStock
                        ? 'bg-[#B54735]/12 text-[#B54735]'
                        : lowStock
                          ? 'bg-[#F7D794]/60 text-[#8A5A10]'
                          : 'bg-[#DCEFD6] text-[#2F6A2E]'
                    }`}
                  >
                    {outOfStock ? 'Out of Stock' : lowStock ? `Low Stock (${stock} left)` : 'In Stock'}
                  </span>
                </div>

                {/* Short Description */}
                {(product.shortDescription || product.description) && (
                  <p className="mt-2.5 text-[14px] sm:text-[15px] text-[#2B1B15]/85 leading-[1.5] max-w-[54ch] line-clamp-2">
                    {product.shortDescription || product.description}
                  </p>
                )}

                {/* Price Row */}
                <div className="flex items-center flex-wrap gap-3 mt-3.5">
                  <span className="text-[30px] sm:text-[34px] font-extrabold text-[#5B3A2D] leading-none">
                    {formatINR(unitPrice)}
                  </span>
                  {compareAt > unitPrice && (
                    <>
                      <span className="text-[18px] sm:text-[20px] text-[#705B4F]/85 line-through font-medium">
                        {formatINR(compareAt)}
                      </span>
                      <span className="px-3 py-1 rounded-full bg-[#F7D794] text-[#452A20] text-[12px] font-bold tracking-wide">
                        {discountPct}% OFF
                      </span>
                    </>
                  )}
                  {useDiscount && (
                    <span className="text-xs font-semibold text-[#477A45]">Offer Applied</span>
                  )}
                </div>

                {/* Multiple Variant Switcher */}
                {variants.length > 1 && (
                  <div className="mt-4">
                    <p className="text-[13px] font-bold text-[#2B1B15] mb-1.5">Option</p>
                    <div className="flex flex-wrap gap-2">
                      {variants.map((v, i) => (
                        <button
                          key={v._id || i}
                          type="button"
                          onClick={() => {
                            setSelectedVariantIdx(i);
                            setActiveImgIdx(0);
                            setSelectedSize(v.sizes?.[0]?.size || 'One Size');
                            setQty(1);
                          }}
                          className={`px-3.5 py-1.5 rounded-[8px] text-xs font-semibold border transition-colors ${
                            i === selectedVariantIdx
                              ? 'bg-[#5B3A2D] text-white border-[#5B3A2D]'
                              : 'bg-[#FFF9F2] text-[#2B1B15] border-[#D8B28C] hover:border-[#5B3A2D]'
                          }`}
                        >
                          {v.color || `Option ${i + 1}`}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* 4. Pack Size Selector */}
                {hasRealSizes && (
                  <div className="mt-4">
                    <p className="text-[13px] font-bold text-[#2B1B15] mb-2">
                      Pack Size:{' '}
                      <span className="text-[#5B3A2D]">{selectedSize}</span>
                    </p>

                    <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1 sm:grid sm:grid-cols-5 sm:overflow-visible">
                      {sizes.map((s) => {
                        const sStock = getSizeStock(activeVariant, s.size);
                        const sPrice = Number(s.price) > 0 ? Number(s.price) : Number(activeVariant?.price) || 0;
                        const finalPrice = useDiscount ? applyDiscount(sPrice, product.discount) : sPrice;
                        const selected = selectedSize === s.size;
                        const disabled = sStock <= 0;

                        return (
                          <motion.button
                            key={s.size}
                            type="button"
                            whileTap={disabled ? undefined : { scale: 0.96 }}
                            disabled={disabled}
                            onClick={() => handleSelectSize(s.size)}
                            className={`relative min-w-[78px] sm:min-w-0 py-2 px-2 rounded-[10px] border text-center transition-all shrink-0 ${
                              selected
                                ? 'bg-[#5B3A2D] border-[#5B3A2D] text-white shadow-sm'
                                : 'bg-[#FFF9F2] border-[#D8B28C] text-[#2B1B15] hover:border-[#5B3A2D]'
                            } ${disabled ? 'opacity-40 line-through cursor-not-allowed' : ''}`}
                          >
                            {selected && (
                              <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-[#FFFFFF] border border-[#5B3A2D] text-[#5B3A2D] flex items-center justify-center shadow-sm">
                                <Check size={10} strokeWidth={3} />
                              </span>
                            )}
                            <span className="block text-[13px] font-bold leading-tight">{s.size}</span>
                            <span
                              className={`block text-[11.5px] mt-0.5 font-medium ${
                                selected ? 'text-[#F6EFE6]' : 'text-[#5B3A2D]'
                              }`}
                            >
                              {formatINR(finalPrice)}
                            </span>
                          </motion.button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* 5. Quantity Selector (Estimated Delivery removed) */}
                <div className="mt-4">
                  <p className="text-[13px] font-bold text-[#2B1B15] mb-1.5">Quantity</p>
                  <div className="inline-flex items-center rounded-[10px] bg-white border border-[#D8B28C] overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setQty((q) => Math.max(1, q - 1))}
                      disabled={qty <= 1 || outOfStock}
                      aria-label="Decrease quantity"
                      className="w-10 h-9 flex items-center justify-center text-[#5B3A2D] hover:bg-[#F6EFE6] disabled:opacity-35 transition-colors"
                    >
                      <Minus size={15} strokeWidth={2} />
                    </button>
                    <span className="w-11 text-center text-[14.5px] font-bold text-[#2B1B15] select-none">
                      {qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQty((q) => Math.min(stock, q + 1))}
                      disabled={outOfStock || qty >= stock}
                      aria-label="Increase quantity"
                      className="w-10 h-9 flex items-center justify-center text-[#5B3A2D] hover:bg-[#F6EFE6] disabled:opacity-35 transition-colors"
                    >
                      <Plus size={15} strokeWidth={2} />
                    </button>
                  </div>
                </div>

                {/* 6. Purchase Buttons */}
                <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.98 }}
                    disabled={outOfStock || busyAction !== ''}
                    onClick={handleAddToCart}
                    className="w-full py-3 px-5 rounded-[10px] bg-[#5B3A2D] hover:bg-[#452A20] text-white text-[14.5px] font-bold inline-flex items-center justify-center gap-2 shadow-[0_10px_22px_-10px_rgba(91,58,45,0.5)] transition-colors disabled:opacity-45 disabled:cursor-not-allowed"
                  >
                    <ShoppingCart size={17} strokeWidth={2} />
                    {outOfStock ? 'Out of Stock' : busyAction === 'cart' ? 'Adding…' : 'Add to Cart'}
                  </motion.button>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.98 }}
                    disabled={outOfStock || busyAction !== ''}
                    onClick={handleBuyNow}
                    className="w-full py-3 px-5 rounded-[10px] bg-[#F8EBDD] hover:bg-[#F0E2D2] text-[#5B3A2D] border-[1.5px] border-[#5B3A2D] text-[14.5px] font-bold inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-45 disabled:cursor-not-allowed"
                  >
                    <Zap size={16} fill="#5B3A2D" className="text-[#5B3A2D]" />
                    {busyAction === 'buy' ? 'Processing…' : 'Buy Now'}
                  </motion.button>
                </div>
              </div>
            </div>
          </div>

          {/* 7. Product Trust Benefits — Deep Spice-Brown Editorial Ribbon */}
          {trustFeatures.length > 0 && (
            <section className="mt-6 lg:mt-4">
              <div
                className="rounded-[18px] overflow-hidden border border-[#5B3A2D] shadow-[0_14px_30px_-16px_rgba(43,27,21,0.45)]"
                style={{
                  background: 'linear-gradient(115deg, #452A20 0%, #5B3A2D 52%, #4A2E23 100%)',
                }}
              >
                <div className="grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-[#D8B28C]/20">
                  {trustFeatures.slice(0, 4).map((label, idx) => {
                    const Icon = pickTrustIcon(label, idx);
                    return (
                      <div
                        key={`${label}-${idx}`}
                        className="group flex items-center justify-center gap-3 px-4 py-4 sm:py-4.5 transition-colors hover:bg-white/[0.04]"
                      >
                        <Icon
                          size={22}
                          strokeWidth={1.7}
                          className="text-[#D8B28C] shrink-0 transition-transform duration-300 group-hover:scale-110"
                        />
                        <span className="text-[13px] sm:text-[14px] font-semibold tracking-wide text-[#F6EFE6] leading-snug">
                          {label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          )}
        </div>

        {/* 8 & 9. Clean Underline Tab Card (New distinct style) */}
        <section className="mt-10 sm:mt-12 bg-white border border-[#E8D8C8] rounded-[20px] shadow-[0_14px_36px_-20px_rgba(91,58,45,0.18)] overflow-hidden">
          {/* Underline Tab Header */}
          <div
            className="flex overflow-x-auto no-scrollbar border-b border-[#E8D8C8] px-4 sm:px-8 gap-2 sm:gap-8 bg-[#FFFDF9]"
            role="tablist"
            aria-label="Product information"
          >
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative shrink-0 py-4 px-2 text-[14px] sm:text-[15px] font-bold transition-colors whitespace-nowrap ${
                    active ? 'text-[#5B3A2D]' : 'text-[#806B5E] hover:text-[#2B1B15]'
                  }`}
                >
                  {tab.label}
                  {active && (
                    <motion.span
                      layoutId="pdp-underline-tab"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      className="absolute inset-x-0 -bottom-px h-[3px] rounded-t-full bg-[#5B3A2D]"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Tab Body */}
          <div className="p-6 sm:p-9">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22 }}
              >
                {activeTab === 'description' && (() => {
                  const highlights = (product.highlights || []).filter((h) => h?.title?.trim());
                  return (
                    <div
                      className={`grid grid-cols-1 gap-8 lg:gap-10 items-start ${
                        highlights.length > 0 ? 'lg:grid-cols-[minmax(0,58fr)_minmax(0,42fr)]' : ''
                      }`}
                    >
                      <div className="space-y-5">
                        <div>
                          <span className="inline-block h-1 w-10 rounded-full bg-[#A66A3F] mb-3" />
                          <h2 className="text-[22px] sm:text-[26px] font-bold text-[#2B1B15] tracking-tight">
                            About This Product
                          </h2>
                          <p className="mt-2.5 text-[15px] text-[#705B4F] leading-[1.7] whitespace-pre-line">
                            {product.description || product.shortDescription || ''}
                          </p>
                        </div>

                        {(product.origin || product.processingMethod || product.shelfLife || product.storageInstructions) && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                            {product.origin && (
                              <div className="rounded-[12px] bg-[#F6EFE6] border border-[#E8D8C8] px-4 py-3">
                                <p className="text-[11px] font-bold uppercase tracking-wider text-[#A66A3F]">Origin</p>
                                <p className="text-[13.5px] font-semibold text-[#2B1B15] mt-0.5">{product.origin}</p>
                              </div>
                            )}
                            {product.processingMethod && (
                              <div className="rounded-[12px] bg-[#F6EFE6] border border-[#E8D8C8] px-4 py-3">
                                <p className="text-[11px] font-bold uppercase tracking-wider text-[#A66A3F]">Processing</p>
                                <p className="text-[13.5px] font-semibold text-[#2B1B15] mt-0.5">{product.processingMethod}</p>
                              </div>
                            )}
                            {product.shelfLife && (
                              <div className="rounded-[12px] bg-[#F6EFE6] border border-[#E8D8C8] px-4 py-3">
                                <p className="text-[11px] font-bold uppercase tracking-wider text-[#A66A3F]">Shelf Life</p>
                                <p className="text-[13.5px] font-semibold text-[#2B1B15] mt-0.5">{product.shelfLife}</p>
                              </div>
                            )}
                            {product.storageInstructions && (
                              <div className="rounded-[12px] bg-[#F6EFE6] border border-[#E8D8C8] px-4 py-3">
                                <p className="text-[11px] font-bold uppercase tracking-wider text-[#A66A3F]">Storage</p>
                                <p className="text-[13px] font-medium text-[#2B1B15] mt-0.5 leading-snug">{product.storageInstructions}</p>
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Right 2×2 Feature Tiles — Strictly from MongoDB product.highlights */}
                      {highlights.length > 0 && (
                        <div className="grid grid-cols-2 gap-3.5">
                          {highlights.slice(0, 4).map((item, idx) => {
                            const Icon = pickHighlightIcon(item, idx);
                            return (
                              <div
                                key={`${item.title}-${idx}`}
                                className="rounded-[16px] bg-[#F6EFE6]/75 border border-[#E8D8C8] hover:border-[#D8B28C] p-5 flex flex-col items-start gap-3 transition-colors"
                              >
                                <span className="w-11 h-11 rounded-[12px] bg-[#5B3A2D] text-[#D8B28C] flex items-center justify-center">
                                  <Icon size={21} strokeWidth={1.7} />
                                </span>
                                <div className="leading-tight">
                                  <span className="block text-[14.5px] font-bold text-[#2B1B15]">{item.title}</span>
                                  {item.subtitle && (
                                    <span className="block text-[13px] font-medium text-[#705B4F] mt-0.5">{item.subtitle}</span>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })()}

                {activeTab === 'ingredients' && (
                  <div className="max-w-3xl space-y-2.5">
                    <span className="inline-block h-1 w-10 rounded-full bg-[#A66A3F]" />
                    <h2 className="text-[22px] font-bold text-[#2B1B15]">Ingredients</h2>
                    <p className="text-[15px] text-[#705B4F] leading-relaxed">
                      {product.ingredients || 'Ingredient details will be updated by Spiceyard shortly.'}
                    </p>
                  </div>
                )}

                {activeTab === 'nutrition' && (() => {
                  const n = product.nutrition || {};
                  const rows = [
                    ['Energy', n.energy, 'kcal'],
                    ['Protein', n.protein, 'g'],
                    ['Carbohydrates', n.carbohydrates, 'g'],
                    ['Total Fat', n.totalFat, 'g'],
                    ['Dietary Fibre', n.dietaryFibre, 'g'],
                    ['Sugar', n.sugar, 'g'],
                    ['Sodium', n.sodium, 'mg'],
                  ].filter(([, val]) => val !== null && val !== undefined && val !== '');

                  return (
                    <div className="max-w-2xl space-y-4">
                      <div>
                        <span className="inline-block h-1 w-10 rounded-full bg-[#A66A3F] mb-2" />
                        <h2 className="text-[22px] font-bold text-[#2B1B15]">Nutritional Information (per 100 g)</h2>
                      </div>

                      {rows.length > 0 && (
                        <div className="overflow-hidden rounded-[12px] border border-[#E8D8C8]">
                          <table className="w-full text-sm">
                            <tbody>
                              {rows.map(([label, val, unit], idx) => (
                                <tr key={label} className={idx % 2 === 0 ? 'bg-[#F6EFE6]/70' : 'bg-white'}>
                                  <td className="px-4 py-2.5 font-medium text-[#2B1B15]">{label}</td>
                                  <td className="px-4 py-2.5 text-right font-bold text-[#5B3A2D]">
                                    {val} {unit}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}

                      {product.nutritionInfo ? (
                        <p className="text-[14.5px] text-[#705B4F] leading-relaxed whitespace-pre-line">
                          {product.nutritionInfo}
                        </p>
                      ) : rows.length === 0 ? (
                        <p className="text-[14.5px] text-[#705B4F] leading-relaxed">
                          Nutritional facts per 100 g are printed directly on every Spiceyard pack. Contact us for batch-specific lab sheets.
                        </p>
                      ) : null}
                    </div>
                  );
                })()}

                {activeTab === 'reviews' && (() => {
                  const recentReviews = reviews.slice(0, 3);
                  return (
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span className="inline-block h-1 w-10 rounded-full bg-[#A66A3F]" />
                          <h2 className="text-[22px] font-bold text-[#2B1B15]">
                            Recent Reviews ({recentReviews.length} of {reviews.length})
                          </h2>
                        </div>
                        {reviews.length > 0 && (
                          <a
                            href="#all-reviews"
                            className="inline-flex items-center gap-1 text-sm font-semibold text-[#5B3A2D] hover:underline"
                          >
                            View all {reviews.length} reviews <ArrowRight size={14} />
                          </a>
                        )}
                      </div>
                      {recentReviews.length === 0 ? (
                        <p className="text-sm text-[#705B4F]">
                          No approved reviews yet for {product.name}. Reviews appear automatically once customers share feedback on delivered orders.
                        </p>
                      ) : (
                        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                          {recentReviews.map((r) => (
                            <div key={r._id} className="p-4 rounded-[14px] bg-[#F6EFE6] border border-[#E8D8C8]">
                              <div className="flex items-center justify-between gap-2 mb-1.5">
                                <span className="font-bold text-[#2B1B15] text-sm">{r.customerName}</span>
                                <div className="flex items-center gap-0.5">
                                  {Array.from({ length: 5 }).map((_, i) => (
                                    <Star
                                      key={i}
                                      size={12}
                                      className={
                                        i < Math.round(r.rating)
                                          ? 'text-[#F5B82E] fill-[#F5B82E]'
                                          : 'text-[#E8D8C8]'
                                      }
                                    />
                                  ))}
                                </div>
                              </div>
                              <p className="text-sm text-[#705B4F] leading-relaxed line-clamp-3">{r.comment}</p>
                              {r.isVerifiedPurchase && (
                                <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-[#477A45]">
                                  <CheckCircle2 size={12} /> Verified Buyer
                                </span>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })()}
              </motion.div>
            </AnimatePresence>
          </div>
        </section>

        {/* 10. Related Products (Max 5 cards + View All) */}
        {related.length > 0 && (
          <section className="mt-12 sm:mt-16">
            <div className="flex items-center justify-between gap-4 mb-6">
              <h2 className="text-[24px] sm:text-[28px] font-bold text-[#2B1B15]">
                Related Products
              </h2>
              <Link
                href={product.category?.slug ? `/category/${product.category.slug}` : '/products'}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5B3A2D] hover:underline"
              >
                View All <ArrowRight size={15} />
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
              {related.slice(0, 5).map((p) => (
                <SpiceProductCard key={p._id} product={p} variant="compact" />
              ))}
            </div>
          </section>
        )}

        {/* 11. All Customer Reviews Section (below Related Products) */}
        {/* <section id="all-reviews" className="mt-14 sm:mt-16 pt-10 border-t border-[#E8D8C8] scroll-mt-24">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-7">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A66A3F]">
                Verified Feedback
              </span>
              <h2 className="text-[24px] sm:text-[30px] font-bold text-[#2B1B15] mt-1">
                Customer Reviews ({reviews.length})
              </h2>
            </div>

            {hasRating && (
              <div className="flex items-center gap-3 bg-white border border-[#E8D8C8] rounded-[14px] px-4 py-2.5">
                <span className="text-2xl font-extrabold text-[#5B3A2D] leading-none">
                  {Number(product.rating).toFixed(1)}
                </span>
                <div>
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        size={13}
                        className={
                          i < Math.round(product.rating)
                            ? 'text-[#F5B82E] fill-[#F5B82E]'
                            : 'text-[#E8D8C8]'
                        }
                      />
                    ))}
                  </div>
                  <p className="text-[11px] text-[#705B4F] mt-0.5">
                    Based on {product.reviewCount} {product.reviewCount === 1 ? 'review' : 'reviews'}
                  </p>
                </div>
              </div>
            )}
          </div>

          {reviews.length === 0 ? (
            <div className="bg-white border border-[#E8D8C8] rounded-[16px] p-10 text-center">
              <Star size={28} className="mx-auto text-[#D8B28C] mb-2" />
              <p className="text-base font-bold text-[#2B1B15]">No customer reviews yet</p>
              <p className="text-sm text-[#705B4F] mt-1">
                Be the first to share your experience after your {product.name} order is delivered.
              </p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {reviews.map((r) => (
                <article
                  key={r._id}
                  className="bg-white border border-[#E8D8C8] rounded-[16px] p-5 flex flex-col gap-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-10 h-10 rounded-full bg-[#F0E2D2] border border-[#D8B28C] text-[#5B3A2D] font-bold text-sm flex items-center justify-center shrink-0">
                        {(r.customerName || 'C').charAt(0).toUpperCase()}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#2B1B15] truncate">{r.customerName}</p>
                        <div className="flex items-center gap-0.5 mt-0.5">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              size={12}
                              className={
                                i < Math.round(r.rating)
                                  ? 'text-[#F5B82E] fill-[#F5B82E]'
                                  : 'text-[#E8D8C8]'
                              }
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                    {r.createdAt && (
                      <span className="text-[11px] text-[#806B5E] shrink-0">
                        {new Date(r.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
                    )}
                  </div>

                  {r.comment && (
                    <p className="text-sm text-[#705B4F] leading-relaxed flex-1">
                      &ldquo;{r.comment}&rdquo;
                    </p>
                  )}

                  {Array.isArray(r.images) && r.images.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {r.images.map((img, i) => (
                        <div
                          key={i}
                          className="relative w-14 h-14 rounded-[8px] overflow-hidden border border-[#E8D8C8] bg-[#F6EFE6]"
                        >
                          <Image src={img} alt="Customer review photo" fill sizes="56px" className="object-cover" />
                        </div>
                      ))}
                    </div>
                  )}

                  {r.isVerifiedPurchase && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#477A45] pt-2 border-t border-[#E8D8C8]/60">
                      <CheckCircle2 size={12} /> Verified Buyer
                    </span>
                  )}
                </article>
              ))}
            </div>
          )}
        </section> */}
      </div>

      {/* Image Zoom Lightbox */}
      <AnimatePresence>
        {zoomOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[90] bg-[#2B1B15]/85 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setZoomOpen(false)}
          >
            <button
              type="button"
              onClick={() => setZoomOpen(false)}
              aria-label="Close zoom"
              className="absolute top-5 right-5 w-10 h-10 rounded-full bg-white text-[#2B1B15] flex items-center justify-center shadow-lg"
            >
              <X size={20} />
            </button>
            <div
              className="relative w-full max-w-2xl aspect-square bg-[#EAD5BC] rounded-[18px] overflow-hidden border border-[#E8D8C8]"
              onClick={(e) => e.stopPropagation()}
            >
              <Image
                src={mainImage}
                alt={product.name}
                fill
                sizes="90vw"
                className="object-contain p-4"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
