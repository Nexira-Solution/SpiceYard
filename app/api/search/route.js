export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { dbConnect } from '@/lib/mongodb';
import Product from '@/models/Product';
import Category from '@/models/Category';

function escapeRegex(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function GET(req) {
  await dbConnect();
  const { searchParams } = new URL(req.url);
  const raw = (searchParams.get('q') || '').trim();
  if (!raw) return NextResponse.json({ products: [] });

  const safe = escapeRegex(raw);
  const regex = new RegExp(safe, 'i');

  const matchingCategories = await Category.find({ name: regex }).select('_id').lean();
  const catIds = matchingCategories.map((c) => c._id);

  const orConditions = [
    { name: regex },
    { shortDescription: regex },
    { description: regex },
    { ingredients: regex },
    { origin: regex },
    { productType: regex },
    { tags: regex },
    { sku: regex },
  ];
  if (catIds.length) {
    orConditions.push({ category: { $in: catIds } });
  }

  const products = await Product.find({
    isActive: true,
    $or: orConditions,
  })
    .populate('category', 'name slug')
    .limit(20)
    .select('name slug basePrice variants category shortDescription')
    .lean();

  // Prioritize name matches (startsWith > includes > other fields)
  const lower = raw.toLowerCase();
  products.sort((a, b) => {
    const an = (a.name || '').toLowerCase();
    const bn = (b.name || '').toLowerCase();
    const aScore = an.startsWith(lower) ? 0 : an.includes(lower) ? 1 : 2;
    const bScore = bn.startsWith(lower) ? 0 : bn.includes(lower) ? 1 : 2;
    return aScore - bScore;
  });

  return NextResponse.json({ products });
}
