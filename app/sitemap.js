import { dbConnect } from '@/lib/mongodb';
import Product from '@/models/Product';
import Category from '@/models/Category';

export const revalidate = 3600;

const FALLBACK_SITE_URL = 'https://spiceyard.in';

export default async function sitemap() {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || FALLBACK_SITE_URL).replace(/\/+$/, '');
  let products = [];
  let categories = [];

  try {
    await dbConnect();
    [products, categories] = await Promise.all([
      Product.find({ isActive: true }).select('slug updatedAt').sort({ updatedAt: -1 }).limit(49000).lean(),
      Category.find({ isActive: true }).select('slug updatedAt').lean(),
    ]);
  } catch (err) {
    console.error('[sitemap] DB error:', err?.message);
  }

  const staticRoutes = ['', '/products', '/about', '/bulk-enquiry', '/contact'].map((path) => ({
    url: `${siteUrl}${path}`,
    lastModified: new Date(),
    changeFrequency: path === '' || path === '/products' ? 'daily' : 'monthly',
    priority: path === '' ? 1 : 0.8,
  }));

  const categoryRoutes = categories
    .filter((c) => c.slug)
    .map((c) => ({
      url: `${siteUrl}/category/${c.slug}`,
      lastModified: c.updatedAt || undefined,
      changeFrequency: 'daily',
      priority: 0.8,
    }));

  const productRoutes = products
    .filter((p) => p.slug)
    .map((p) => ({
      url: `${siteUrl}/products/${p.slug}`,
      lastModified: p.updatedAt || undefined,
      changeFrequency: 'weekly',
      priority: 0.7,
    }));

  return [...staticRoutes, ...categoryRoutes, ...productRoutes];
}
