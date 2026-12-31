'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Heart, Star, ShoppingBag, Check } from 'lucide-react';
import { formatINR } from '@/lib/utils';
import { getVariantTotalStock } from '@/lib/stock';
import { useWishlist } from '@/components/WhishlistContext';
import { useCart } from '@/components/CartContext';

/**
 * SpiceProductCard — Creative Wave Premium Spice Pouch Card
 * Single source of truth across homepage, listings, categories, search,
 * recommendations and related products.
 */
export default function SpiceProductCard({
  product,
  variant = 'default', // 'default' | 'related' | 'featured' | 'compact'
  badge = null,
  showBadge = true,
  showWishlist = true,
  showRating = true,
  showQuickAdd = true,
  imagePriority = false,
  priority = false,
  onQuickAdd,
  onWishlist,
  className = '',
}) {
  const isRelated = variant === 'related';
  const isCompact = variant === 'compact';
  const isFeatured = variant === 'featured';
  const shouldPrioritize = imagePriority || priority;

  const activeVariant =
    product.variants?.find((v) => getVariantTotalStock(v) > 0) || product.variants?.[0];
  const image = activeVariant?.images?.[0] || '/images/products/turmeric-powder.jpg';
  const hoverImage = activeVariant?.images?.[1];

  const sizes = activeVariant?.sizes || [];
  const defaultSize =
    sizes.find((s) => (activeVariant?.stockMode === 'common' ? true : (s.stock || 0) > 0)) ||
    sizes[0] ||
    null;

  const regularPrice =
    Number(defaultSize?.price) > 0
      ? Number(defaultSize.price)
      : Number(product.basePrice) || Number(activeVariant?.price) || 0;
  const isDiscount = product.discountPrice != null && product.discountPrice < regularPrice;
  const price = isDiscount ? product.discountPrice : regularPrice;
  const compareAt = isDiscount
    ? regularPrice
    : Number(defaultSize?.compareAtPrice) > price
      ? Number(defaultSize.compareAtPrice)
      : Number(activeVariant?.compareAtPrice) > price
        ? Number(activeVariant.compareAtPrice)
        : 0;
  const hasOffer = compareAt > price;
  const discountPct = hasOffer ? Math.round(((compareAt - price) / compareAt) * 100) : 0;

  const productHref = product.href || `/products/${product.slug}`;
  const totalStock = getVariantTotalStock(activeVariant);
  const outOfStock = totalStock <= 0;

  const packLabel =
    product.packSize ||
    (defaultSize?.size && defaultSize.size !== 'One Size' ? defaultSize.size : '');

  const dynamicBadge =
    badge ||
    (product.isBestSeller
      ? 'Bestseller'
      : product.isNewArrival
        ? 'New'
        : isDiscount
          ? 'Limited Offer'
          : null);

  const hasRating =
    showRating && Number(product.reviewCount) > 0 && Number(product.rating) > 0;

  const wishId = product.id ?? product._id ?? product.slug;
  const { isWishlisted, addToWishlist, removeFromWishlist } = useWishlist();
  const wishlisted = isWishlisted(wishId);
  const { addItem } = useCart();
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    if (!justAdded) return;
    const t = setTimeout(() => setJustAdded(false), 1200);
    return () => clearTimeout(t);
  }, [justAdded]);

  function handleWishlistClick(e) {
    e.preventDefault();
    e.stopPropagation();
    if (onWishlist) {
      onWishlist(product);
      return;
    }
    if (wishlisted) removeFromWishlist(wishId);
    else addToWishlist(wishId);
  }

  function handleQuickAddClick(e) {
    e.preventDefault();
    e.stopPropagation();
    if (outOfStock || !activeVariant) return;

    if (onQuickAdd) {
      onQuickAdd(product, activeVariant, defaultSize);
      setJustAdded(true);
      return;
    }

    const ok = addItem({
      productId: product._id || product.id,
      variantId: activeVariant._id,
      comboId: null,
      name: product.name,
      image,
      color: activeVariant.color || 'Standard',
      size: defaultSize?.size || 'One Size',
      price,
      priceSource: isDiscount ? 'discount' : 'regular',
      weight: Number(defaultSize?.weightGrams) || Number(product.weight) || 0,
      qty: 1,
      stock: totalStock,
    });
    if (ok) setJustAdded(true);
  }

  const badgeTone =
    dynamicBadge === 'New'
      ? 'linear-gradient(135deg, #A3451A 0%, #6D2F18 100%)'
      : 'linear-gradient(135deg, #6E4433 0%, #452A20 100%)';

  const cardWidthClass = isRelated
    ? 'snap-start shrink-0 w-[180px] sm:w-[225px] lg:w-[250px]'
    : 'w-full';

  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className={`group relative flex flex-col h-full rounded-[20px] bg-[#FFF8EF] border border-[#D8B28C] shadow-[0_10px_28px_-14px_rgba(91,58,45,0.22)] hover:shadow-[0_18px_36px_-14px_rgba(91,58,45,0.3)] overflow-hidden transition-shadow duration-300 ${cardWidthClass} ${className}`}
    >
      {/* ── IMAGE AREA (~68–70% height) ── */}
      <div
        className={`relative w-full overflow-hidden ${
          isCompact ? 'aspect-[1/0.92]' : isFeatured ? 'aspect-[1/1.02]' : 'aspect-[1/0.98]'
        }`}
        style={{
          background:
            'radial-gradient(circle at 92% 18%, rgba(212,126,38,0.24) 0%, rgba(246,239,230,0.92) 48%, #FFF8EF 100%)',
        }}
      >
        {/* Subtle warm spice dust glow corner */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-6 -right-6 w-28 h-28 rounded-full opacity-35 blur-xl"
          style={{ background: 'radial-gradient(circle, #C86A1B 0%, transparent 72%)' }}
        />

        {/* Subtle spice dust corner bottom-left */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-3 -left-4 w-24 h-16 rounded-full opacity-25 blur-lg"
          style={{ background: 'radial-gradient(circle, #C57D2C 0%, transparent 75%)' }}
        />

        <Link
          href={productHref}
          className="absolute inset-0 block overflow-hidden"
          aria-label={`View ${product.name}`}
        >
          <div className="relative w-full h-full transition-transform duration-500 ease-out group-hover:scale-[1.05] motion-reduce:transform-none">
            <Image
              src={image}
              alt={product.name}
              fill
              priority={shouldPrioritize}
              sizes={
                isRelated
                  ? '(max-width: 640px) 180px, 250px'
                  : '(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw'
              }
              className={`object-cover object-center transition-opacity duration-500 ${
                outOfStock ? 'opacity-50 grayscale' : ''
              } ${hoverImage && !outOfStock ? 'md:group-hover:opacity-0' : ''}`}
            />
            {hoverImage && !outOfStock && (
              <Image
                src={hoverImage}
                alt=""
                aria-hidden="true"
                fill
                sizes="(max-width: 1024px) 33vw, 25vw"
                className="hidden md:block object-cover object-center opacity-0 transition-opacity duration-500 group-hover:opacity-100"
              />
            )}
          </div>
        </Link>

        {/* Top-left Folded Ribbon Badge */}
        {showBadge && dynamicBadge && !outOfStock && (
          <motion.div
            initial={{ opacity: 0, x: -6 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.25 }}
            className="absolute top-3 left-0 z-20 pointer-events-none"
          >
            <div
              className="relative pl-3 pr-4 py-1 text-[10.5px] sm:text-[11.5px] font-bold tracking-wide text-white shadow-[0_4px_10px_rgba(43,27,21,0.28)]"
              style={{
                background: badgeTone,
                clipPath: 'polygon(0 0, 100% 0, 88% 50%, 100% 100%, 0 100%)',
                borderTopLeftRadius: '4px',
              }}
            >
              {dynamicBadge}
            </div>
            {/* Small folded dark tab under ribbon left edge */}
            <span
              aria-hidden="true"
              className="block w-2 h-1.5"
              style={{
                background: '#3B1E13',
                clipPath: 'polygon(0 0, 100% 0, 100% 100%)',
              }}
            />
          </motion.div>
        )}

        {/* Top-right Circular Wishlist Button */}
        {showWishlist && (
          <motion.button
            type="button"
            whileTap={{ scale: 0.85 }}
            onClick={handleWishlistClick}
            aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            aria-pressed={wishlisted}
            className="absolute top-2.5 right-2.5 sm:top-3 sm:right-3 z-20 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white hover:bg-[#FFF9F2] border border-[#E8D8C8] shadow-[0_4px_12px_rgba(43,27,21,0.12)] flex items-center justify-center transition-colors"
          >
            <Heart
              size={16}
              strokeWidth={1.9}
              className={wishlisted ? 'text-[#B54735]' : 'text-[#5B3A2D]'}
              fill={wishlisted ? '#B54735' : 'none'}
            />
          </motion.button>
        )}

        {/* Out of stock pill */}
        {outOfStock && (
          <div className="absolute inset-x-0 bottom-8 z-20 flex justify-center pointer-events-none">
            <span className="px-3 py-1 rounded-full bg-[#2B1B15]/85 text-white text-[10.5px] font-semibold tracking-wide">
              Out of Stock
            </span>
          </div>
        )}

        {/* Organic Curved Wave Divider separating image & content */}
        <svg
          viewBox="0 0 400 72"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-px inset-x-0 w-full h-[38px] sm:h-[46px] z-10"
        >
          {/* Thin warm cinnamon accent curve sweeping on the right */}
          <path
            d="M 185 52 Q 315 62 400 4 L 400 18 Q 318 70 180 56 Z"
            fill="#C7966B"
            opacity="0.72"
          />
          {/* Smooth cream card wave */}
          <path
            d="M 0 38 C 65 -6, 155 18, 225 42 C 295 66, 355 56, 400 14 L 400 72 L 0 72 Z"
            fill="#FFF8EF"
          />
        </svg>
      </div>

      {/* ── CONTENT AREA (~30% height, #FFF8EF) ── */}
      <div
        className={`relative z-10 bg-[#FFF8EF] flex flex-col flex-1 ${
          isCompact ? 'px-3 pt-1 pb-3' : 'px-3 sm:px-3.5 pt-0.5 pb-3 sm:pb-3.5'
        }`}
      >
        {/* Title & Pack Size (leaving space on right for floating bag button) */}
        <div className={showQuickAdd ? 'pr-11 sm:pr-12' : ''}>
          <Link href={productHref} className="block">
            <h3
              className={`font-bold text-[#2B1B15] leading-snug line-clamp-1 group-hover:text-[#5B3A2D] transition-colors ${
                isCompact ? 'text-[14px]' : 'text-[14.5px] sm:text-[17px]'
              }`}
            >
              {product.name}
            </h3>
          </Link>
          {packLabel && (
            <p className="text-[11.5px] sm:text-[12.5px] text-[#5B3A2D]/85 font-medium leading-tight mt-0.5">
              ({packLabel})
            </p>
          )}
        </div>

        {/* Rating row (hidden automatically when no real reviews exist) */}
        {/* {hasRating && (
          <div className="flex items-center gap-1 mt-1.5 text-[11px] sm:text-[12px]">
            <Star size={12} className="text-[#F5B82E] fill-[#F5B82E] shrink-0" />
            <span className="font-bold text-[#2B1B15]">{Number(product.rating).toFixed(1)}</span>
            <span className="text-[#705B4F] truncate">
              ({product.reviewCount} {product.reviewCount === 1 ? 'Review' : 'Reviews'})
            </span>
          </div>
        )} */}

        {/* Pricing row */}
        <div
          className={`flex items-center flex-wrap gap-x-1.5 gap-y-1 mt-auto pt-2 ${
            showQuickAdd ? 'pr-11 sm:pr-12' : ''
          }`}
        >
          <span
            className={`font-extrabold text-[#5B3A2D] leading-none ${
              isCompact ? 'text-[15.5px]' : 'text-[16px] sm:text-[20px]'
            }`}
          >
            {formatINR(price)}
          </span>
          {hasOffer && (
            <>
              <span className="text-[11px] sm:text-[13px] text-[#705B4F] line-through font-medium">
                {formatINR(compareAt)}
              </span>
              <span className="px-1.5 sm:px-2 py-0.5 rounded-full bg-[#FFC45C] text-[#2B1B15] text-[9.5px] sm:text-[10.5px] font-bold tracking-wide leading-tight">
                {discountPct}% OFF
              </span>
            </>
          )}
        </div>

        {/* Floating Circular Quick Add Shopping Bag Button */}
        {showQuickAdd && (
          <motion.button
            type="button"
            whileHover={{ scale: outOfStock ? 1 : 1.07 }}
            whileTap={{ scale: outOfStock ? 1 : 0.92 }}
            onClick={handleQuickAddClick}
            disabled={outOfStock}
            aria-label={outOfStock ? `${product.name} out of stock` : `Add ${product.name} to cart`}
            className={`absolute bottom-3 right-3 sm:bottom-3.5 sm:right-3.5 flex items-center justify-center rounded-full shadow-[0_8px_18px_-6px_rgba(43,27,21,0.45)] transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${
              isCompact ? 'w-9 h-9' : 'w-9 h-9 sm:w-[46px] sm:h-[46px]'
            } ${justAdded ? 'bg-[#477A45] text-white' : 'bg-[#5B3A2D] hover:bg-[#452A20] text-white'}`}
          >
            {justAdded ? (
              <Check size={isCompact ? 16 : 19} strokeWidth={2.4} />
            ) : (
              <ShoppingBag size={isCompact ? 16 : 19} strokeWidth={1.9} />
            )}
          </motion.button>
        )}
      </div>
    </motion.article>
  );
}
