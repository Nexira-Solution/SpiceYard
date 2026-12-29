import { unstable_cache } from 'next/cache';
import mongoose from 'mongoose';
import { dbConnect } from '@/lib/mongodb';
import Product from '@/models/Product';
import Review from '@/models/Review';
import { inStockQuery } from '@/lib/stock';
import '@/models/Category'; // makes sure the model is registered for populate()

export function getFilter(id) {
  return mongoose.isValidObjectId(id) ? { _id: id } : { slug: id };
}

// Single source of truth for the product page AND GET /api/products/[id].
// Cached for 60s, and tagged so admin writes can bust it instantly with
// revalidateTag('products').
export const getProductPageData = unstable_cache(
  async (idOrSlug) => {
    await dbConnect();

    const product = await Product.findOne({ ...getFilter(idOrSlug), isActive: true })
      .populate('category', 'name slug sizes hasSizes type sizeChart')
      .lean();
    if (!product) return null;

    // Reviews and related products don't depend on each other: run in parallel
    const [reviews, sameCategory] = await Promise.all([
      Review.find({ product: product._id, isApproved: true })
        .sort({ createdAt: -1 })
        .limit(50)
        .lean(),
      product.category?._id
        ? Product.find({
            category: product.category._id,
            _id: { $ne: product._id },
            isActive: true,
            ...inStockQuery(),
          })
            .select({ name: 1, slug: 1, basePrice: 1, rating: 1, reviewCount: 1, isBestSeller: 1, isNewArrival: 1, weight: 1, variants: 1 })
            .limit(8)
            .lean()
        : [],
    ]);

    let related = sameCategory;
    if (related.length < 5) {
      const excludeIds = [product._id, ...related.map((r) => r._id)];
      const extra = await Product.find({
        _id: { $nin: excludeIds },
        isActive: true,
        ...inStockQuery(),
      })
        .select({ name: 1, slug: 1, basePrice: 1, rating: 1, reviewCount: 1, isBestSeller: 1, isNewArrival: 1, weight: 1, variants: 1 })
        .sort({ isBestSeller: -1, createdAt: -1 })
        .limit(5 - related.length)
        .lean();
      related = [...related, ...extra];
    }

    // Strip ObjectIds/Dates so it can cross the server -> client boundary
    return JSON.parse(JSON.stringify({ product, reviews, related }));
  },
  ['product-page', 'in-stock'], // new key, so old cached data is not reused
  { revalidate: 60, tags: ['products'] }
);
