import { dbConnect } from '@/lib/mongodb';
import Product from '@/models/Product';
import Category from '@/models/Category';
import { toCardProduct } from '@/lib/cardProduct';
import { inStockQuery } from '@/lib/stock';
import ProductsCatalogClient from '@/components/ProductsCatalogClient';

export const dynamic = 'force-dynamic';

const PAGE_SIZE = 12;

const SORT_MAP = {
  newest: { createdAt: -1 },
  popular: { soldCount: -1, isBestSeller: -1 },
  priceLow: { basePrice: 1 },
  priceHigh: { basePrice: -1 },
};

export const metadata = {
  title: 'All Products',
  description: 'Browse pure Indian whole spices, powdered spices, masala blends, herbs and seasonings from SpiceYard.',
  alternates: { canonical: '/products' },
};

export default async function ProductsPage({ searchParams }) {
  const sp = await searchParams;
  await dbConnect();

  const q = String(sp?.q || '').trim();
  const categorySlug = String(sp?.category || '').trim();
  const packSize = String(sp?.packSize || '').trim();
  const minPrice = sp?.minPrice ? Number(sp.minPrice) : null;
  const maxPrice = sp?.maxPrice ? Number(sp.maxPrice) : null;
  const inStock = sp?.inStock === '1';
  const sort = SORT_MAP[sp?.sort] ? sp.sort : 'newest';
  const page = Math.max(1, parseInt(sp?.page, 10) || 1);

  const query = { isActive: true };
  const andClauses = [];

  if (inStock) andClauses.push(inStockQuery());
  if (q) {
    const safe = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    andClauses.push({
      $or: [
        { name: { $regex: safe, $options: 'i' } },
        { tags: { $regex: safe, $options: 'i' } },
        { description: { $regex: safe, $options: 'i' } },
        { ingredients: { $regex: safe, $options: 'i' } },
      ],
    });
  }
  if (andClauses.length) query.$and = andClauses;

  if (categorySlug) {
    const cat = await Category.findOne({ slug: categorySlug }).select('_id').lean();
    if (cat) query.category = cat._id;
    else query.category = null;
  }

  if (packSize) {
    query['variants.sizes.size'] = packSize;
  }

  if (minPrice !== null || maxPrice !== null) {
    query.basePrice = {};
    if (Number.isFinite(minPrice) && minPrice >= 0) query.basePrice.$gte = minPrice;
    if (Number.isFinite(maxPrice) && maxPrice >= 0) query.basePrice.$lte = maxPrice;
    if (!Object.keys(query.basePrice).length) delete query.basePrice;
  }

  const [products, total, categories] = await Promise.all([
    Product.find(query)
      .populate('category', 'name slug')
      .sort({ ...SORT_MAP[sort], _id: -1 })
      .skip((page - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE)
      .lean(),
    Product.countDocuments(query),
    Category.find({ isActive: true, parent: null }).sort({ sortOrder: 1, name: 1 }).select('name slug').lean(),
  ]);

  const plainProducts = JSON.parse(JSON.stringify(products));
  const plainCategories = JSON.parse(JSON.stringify(categories));
  const cards = plainProducts.map((p) => toCardProduct(p));
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <ProductsCatalogClient
      cards={cards}
      total={total}
      page={page}
      totalPages={totalPages}
      categories={plainCategories}
      heading={q ? `Search results for "${q}"` : 'All Spices & Masalas'}
      subheading="Handpicked, sun-dried and freshly ground spices delivered directly from farm to kitchen."
      currentFilters={{
        q,
        category: categorySlug,
        packSize,
        minPrice: sp?.minPrice || '',
        maxPrice: sp?.maxPrice || '',
        inStock: inStock ? '1' : '',
        sort,
      }}
    />
  );
}
