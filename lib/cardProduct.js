import { applyDiscount, isDiscountLive } from '@/lib/discount';
import { getVariantTotalStock } from '@/lib/stock';

// ProductCard is a client component, so every field passed to it is serialized
// into the page HTML. The card only needs one variant and its first image,
// so we send just that instead of the whole product document.
//
// The variant sent is the first one WITH STOCK. The first variant is used only
// when all are sold out, so "Sold out" then really means the whole product.
//
// Normal pages call toCardProduct(p)                      -> original price only.
// Discount pages call toCardProduct(p, { discount: true }) -> adds discountPrice
// and a link that carries ?src=discount so the product page prices correctly.
export function toCardProduct(p, { discount = false } = {}) {
  const v = p.variants?.find((x) => getVariantTotalStock(x) > 0) || p.variants?.[0];
  // Price of the variant being shown, so the card matches the product page
  const sizes = v?.sizes || [];
  const prices = sizes.map((s) => (Number(s.price) > 0 ? Number(s.price) : Number(v.price) || 0));
  const price = prices.length ? Math.min(...prices) : v?.price || p.basePrice;
  const packSize = sizes.find((s) => s.size && s.size !== 'One Size')?.size || '';
  const allPackSizes = [...new Set(sizes.map((s) => s.size).filter((s) => s && s !== 'One Size'))];
  const base = {
    _id: String(p._id),
    slug: p.slug,
    name: p.name,
    shortDescription: p.shortDescription || '',
    basePrice: price,
    rating: Number(p.rating) || 0,
    reviewCount: Number(p.reviewCount) || 0,
    isBestSeller: !!p.isBestSeller,
    isNewArrival: !!p.isNewArrival,
    isFeatured: !!p.isFeatured,
    weight: Number(p.weight) || 0,
    packSize,
    packSizes: allPackSizes,
    category: p.category && typeof p.category === 'object' ? { _id: String(p.category._id || ''), name: p.category.name || '', slug: p.category.slug || '' } : null,
    variants: v ? [{ ...v, images: v.images?.slice(0, 2) }] : [],
  };

  if (discount && isDiscountLive(p)) {
    base.discountPrice = applyDiscount(price, p.discount);
    base.href = `/product/${p.slug}?src=discount`;
  }
  return base;
}
