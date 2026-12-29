import { NextResponse } from 'next/server';
import { revalidateTag, revalidatePath } from 'next/cache';
import mongoose from 'mongoose';
import { dbConnect } from '@/lib/mongodb';
import Product from '@/models/Product';
import Category from '@/models/Category';
import slugify from 'slugify';
import { requireAdmin } from '@/lib/apiAuth';
import { computeBasePrice } from '@/lib/pricing';
import { sanitizeFreeShipping } from '@/lib/freeShipping';
import { sanitizeDiscount } from '@/lib/discount';

/**
 * POST /api/products/bulk
 * Supports the new Spiceyard multi-product array format:
 *   {
 *     category, skuPrefix, defaultWeight, defaultDescription, tags,
 *     freeShipping, freeShippingStates, isReadyToShip, discount,
 *     products: [
 *       { name, sku?, images: [url], shortDescription, description,
 *         ingredients, origin, processingMethod, shelfLife, storageInstructions,
 *         productType, weight, price, compareAtPrice, sizes: [{ size, price, stock, sku? }],
 *         isBestSeller, isFeatured, isNewArrival, isActive }
 *     ]
 *   }
 */
export const POST = requireAdmin(async (req) => {
  try {
    await dbConnect();
    const body = await req.json();

    const { category, skuPrefix = 'SY', tags = [], isReadyToShip = false } = body;
    if (!category) {
      return NextResponse.json({ error: 'Category is required' }, { status: 400 });
    }
    const cat = await Category.findById(category).lean();
    if (!cat) {
      return NextResponse.json({ error: 'Category not found' }, { status: 404 });
    }

    const { freeShipping, freeShippingStates } = sanitizeFreeShipping({
      freeShipping: body.freeShipping,
      freeShippingStates: body.freeShippingStates || [],
    });

    sanitizeDiscount(body);
    const discount = body.discount;

    const rows = Array.isArray(body.products) ? body.products : [];
    if (!rows.length) {
      return NextResponse.json(
        { error: 'Add at least one spice product row to import' },
        { status: 400 }
      );
    }

    const prefix = (skuPrefix || 'SY').trim().toUpperCase().replace(/[^A-Z0-9-]/g, '') || 'SY';
    const existingSkus = await Product.find({ sku: { $regex: `^${prefix}` } }).select('sku').lean();
    let maxNum = 0;
    const numRe = new RegExp(`(\\d+)$`);
    for (const p of existingSkus) {
      const m = p.sku?.match(numRe);
      if (m) maxNum = Math.max(maxNum, parseInt(m[1], 10));
    }

    const created = [];
    const errors = [];

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i] || {};
      const rowLabel = row.name?.trim() || `Row ${i + 1}`;
      try {
        const name = String(row.name || '').trim();
        if (!name) throw new Error('Product name is required');

        const images = (Array.isArray(row.images) ? row.images : [row.image])
          .map((u) => String(u || '').trim())
          .filter(Boolean);
        if (!images.length) throw new Error('At least one product image is required');

        const weight = Number(row.weight || body.defaultWeight || 0);
        if (!(weight > 0)) throw new Error('Packed weight (grams) must be greater than 0');

        const defaultPrice = Number(row.price || 0);
        const rawSizes = Array.isArray(row.sizes) && row.sizes.length
          ? row.sizes
          : [{ size: '100 g', price: defaultPrice, stock: Number(row.stock) || 0 }];

        const sizes = rawSizes
          .filter((s) => s && String(s.size || '').trim())
          .map((s) => ({
            _id: new mongoose.Types.ObjectId(),
            size: String(s.size).trim(),
            price: Number(s.price) > 0 ? Number(s.price) : (defaultPrice > 0 ? defaultPrice : null),
            stock: Math.max(0, Number(s.stock ?? 0)),
            sku: String(s.sku || '').trim(),
          }));

        if (!sizes.length) throw new Error('At least one valid pack size is required');
        const effectiveBase = defaultPrice > 0 ? defaultPrice : Math.min(...sizes.map((s) => s.price || Infinity));
        if (!(effectiveBase > 0) || !Number.isFinite(effectiveBase)) {
          throw new Error('Selling price must be greater than 0');
        }

        const slugBase = slugify(name, { lower: true, strict: true }) || `spice-${Date.now()}`;
        let slug = slugBase;
        if (await Product.exists({ slug })) {
          slug = `${slugBase}-${Date.now().toString().slice(-4)}`;
        }

        let sku = String(row.sku || '').trim().toUpperCase();
        if (!sku || (await Product.exists({ sku }))) {
          maxNum += 1;
          sku = `${prefix}-${String(maxNum).padStart(4, '0')}`;
        }

        const variant = {
          _id: new mongoose.Types.ObjectId(),
          color: 'Standard Pack',
          colorHex: '#5B3A2D',
          images,
          price: effectiveBase,
          compareAtPrice: Math.max(0, Number(row.compareAtPrice) || 0),
          stockMode: 'size',
          commonStock: 0,
          sizes,
        };

        const product = await Product.create({
          name,
          slug,
          sku,
          category: cat._id,
          shortDescription: String(row.shortDescription || '').trim(),
          description: String(row.description || body.defaultDescription || '').trim(),
          ingredients: String(row.ingredients || '').trim(),
          origin: String(row.origin || '').trim(),
          processingMethod: String(row.processingMethod || '').trim(),
          shelfLife: String(row.shelfLife || '').trim(),
          storageInstructions: String(row.storageInstructions || '').trim(),
          productType: String(row.productType || '').trim(),
          tags: Array.isArray(row.tags) ? row.tags : tags,
          weight,
          variants: [variant],
          basePrice: computeBasePrice([variant]),
          isBestSeller: !!row.isBestSeller,
          isFeatured: !!row.isFeatured,
          isNewArrival: !!row.isNewArrival,
          isActiveSeller: true,
          isReadyToShip: !!isReadyToShip,
          isActive: row.isActive !== false,
          freeShipping: !!freeShipping,
          freeShippingStates: freeShipping ? [] : freeShippingStates,
          ...(discount ? { discount } : {}),
        });

        created.push({ id: product._id, name: product.name, sku: product.sku });
      } catch (err) {
        errors.push({ name: rowLabel, error: err.message });
      }
    }

    if (created.length) {
      revalidateTag('products');
      revalidatePath('/');
      revalidatePath('/products');
      revalidatePath('/discounts');
    }

    return NextResponse.json(
      { createdCount: created.length, created, errors },
      { status: created.length ? 201 : 400 }
    );
  } catch (err) {
    console.error('POST /api/products/bulk error:', err);
    return NextResponse.json({ error: err.message || 'Bulk creation failed' }, { status: 500 });
  }
});
