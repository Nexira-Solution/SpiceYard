import { notFound } from 'next/navigation';
import { dbConnect } from '@/lib/mongodb';
import Category from '@/models/Category';
import Product from '@/models/Product';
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

export async function generateMetadata({ params }) {
  const { slug } = await params;
  await dbConnect();
  const cat = await Category.findOne({ slug, isActive: true }).select('name description seoTitle seoDescription').lean();
  if (!cat) return {};
  return {
    title: cat.seoTitle || cat.name,
    description: cat.seoDescription || cat.description || `Shop pure ${cat.name} from SpiceYard.`,
    alternates: { canonical: `/category/${slug}` },
  };
}

export default async function CategoryPage({ params, searchParams }) {
  const { slug } = await params;
  const sp = await searchParams;
  await dbConnect();

  const category = await Category.findOne({ slug, isActive: true }).lean();
  if (!category) notFound();

  const q = String(sp?.q || '').trim();
  const packSize = String(sp?.packSize || '').trim();
  const minPrice = sp?.minPrice ? Number(sp.minPrice) : null;
  const maxPrice = sp?.maxPrice ? Number(sp.maxPrice) : null;
  const inStock = sp?.inStock === '1';
  const sort = SORT_MAP[sp?.sort] ? sp.sort : 'newest';
  const page = Math.max(1, parseInt(sp?.page, 10) || 1);

  const query = { isActive: true, category: category._id };
  const andClauses = [];

  if (inStock) andClauses.push(inStockQuery());
  if (q) {
    const safe = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    andClauses.push({
      $or: [
        { name: { $regex: safe, $options: 'i' } },
        { tags: { $regex: safe, $options: 'i' } },
        { description: { $regex: safe, $options: 'i' } },
      ],
    });
  }
  if (andClauses.length) query.$and = andClauses;
  if (packSize) query['variants.sizes.size'] = packSize;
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

  const plainCat = JSON.parse(JSON.stringify(category));
  const plainProducts = JSON.parse(JSON.stringify(products));
  const plainCategories = JSON.parse(JSON.stringify(categories));

  return (
    <ProductsCatalogClient
      cards={plainProducts.map((p) => toCardProduct(p))}
      total={total}
      page={page}
      totalPages={Math.max(1, Math.ceil(total / PAGE_SIZE))}
      categories={plainCategories}
      lockedCategory={plainCat}
      heading={plainCat.name}
      subheading={plainCat.description || `Explore authentic ${plainCat.name.toLowerCase()} from SpiceYard.`}
      currentFilters={{
        q,
        category: slug,
        packSize,
        minPrice: sp?.minPrice || '',
        maxPrice: sp?.maxPrice || '',
        inStock: inStock ? '1' : '',
        sort,
      }}
    />
  );
}
