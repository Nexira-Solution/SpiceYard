'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';
import {
  Plus, Trash2, Upload, Loader2, X, ArrowUp, ArrowDown, Image as ImageIcon,
} from 'lucide-react';
import { INDIAN_STATES } from '@/lib/indianStates';
import { uploadFile } from '@/lib/uploadFile';
import { computeBasePrice } from '@/lib/pricing';
import { applyDiscount } from '@/lib/discount';
import { formatINR } from '@/lib/utils';
import { NO_SIZE } from '@/lib/noSize';

const PRODUCT_TYPES = [
  'Whole Spice',
  'Powdered Spice',
  'Masala Blend',
  'Herb',
  'Seasoning',
  'Spice Combo',
  'Other',
];

const SUGGESTED_PACKS = ['50 g', '100 g', '250 g', '500 g', '1 kg', '5 kg', '10 kg'];

function parsePackGrams(sizeStr) {
  const s = String(sizeStr || '').toLowerCase().trim();
  const num = parseFloat(s);
  if (!Number.isFinite(num) || num <= 0) return 100;
  return s.includes('kg') ? Math.round(num * 1000) : Math.round(num);
}

function emptyPackRow(size = '') {
  return { size, stock: '100', sku: '', price: '' };
}

function emptyVariant() {
  return {
    color: '',
    colorHex: '#5B3A2D',
    images: [],
    price: '',
    compareAtPrice: '',
    stockMode: 'size',
    commonStock: '',
    sizes: [
      emptyPackRow('50 g'),
      emptyPackRow('100 g'),
      emptyPackRow('250 g'),
      emptyPackRow('500 g'),
    ],
  };
}

function emptyNutrition() {
  return {
    energy: '',
    protein: '',
    carbohydrates: '',
    totalFat: '',
    dietaryFibre: '',
    sugar: '',
    sodium: '',
  };
}

function toLocalInput(d) {
  if (!d) return '';
  const dt = new Date(d);
  if (isNaN(dt.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}T${pad(dt.getHours())}:${pad(dt.getMinutes())}`;
}

function normalizeVariants(variants) {
  if (!variants?.length) return [emptyVariant()];
  return variants.map((v) => ({
    ...v,
    color: v.color === 'Standard Pack' ? '' : (v.color || ''),
    colorHex: v.colorHex || '#5B3A2D',
    images: Array.isArray(v.images) ? v.images.filter(Boolean) : [],
    stockMode: v.stockMode === 'common' ? 'common' : 'size',
    commonStock: v.commonStock ?? '',
    sizes: (v.sizes || []).map((s) => ({
      ...s,
      stock: s.stock ?? '',
      price: s.price ?? '',
    })),
  }));
}

function normalizeDiscount(d) {
  return {
    isActive: !!d?.isActive,
    type: d?.type === 'flat' ? 'flat' : 'percent',
    value: Number(d?.value) > 0 ? d.value : '',
    startsAt: toLocalInput(d?.startsAt),
    endsAt: toLocalInput(d?.endsAt),
  };
}

function normalizeNutrition(n) {
  const base = emptyNutrition();
  if (!n || typeof n !== 'object') return base;
  for (const k of Object.keys(base)) {
    base[k] = n[k] != null && n[k] !== '' ? String(n[k]) : '';
  }
  return base;
}

const isBlank = (x) => x === '' || x == null || Number.isNaN(Number(x));

const inputCls =
  'w-full h-[44px] px-3.5 rounded-[9px] bg-white border border-[#E8D8C8] focus:border-[#A66A3F] outline-none text-sm text-[#2B1B15] placeholder:text-[#806B5E]/70 transition-colors';
const textareaCls =
  'w-full px-3.5 py-2.5 rounded-[9px] bg-white border border-[#E8D8C8] focus:border-[#A66A3F] outline-none text-sm text-[#2B1B15] placeholder:text-[#806B5E]/70 transition-colors resize-y';
const labelCls = 'block text-[13px] font-medium text-[#2B1B15] mb-1.5';
const hintCls = 'text-[11.5px] text-[#806B5E] mt-1';
const cardCls = 'bg-white border border-[#E8D8C8] rounded-[14px] p-5 sm:p-6 shadow-[0_6px_22px_-16px_rgba(91,58,45,0.18)]';
const headingCls = 'text-[16px] font-bold text-[#5B3A2D] pb-3 mb-5 border-b border-[#E8D8C8]';

// Exported minimal stub so any legacy import of AddonOptionsEditor doesn't break
export function AddonOptionsEditor() {
  return null;
}

function VariantImageGallery({ images, onChange }) {
  const [uploading, setUploading] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const fileRef = useRef();

  async function handleFiles(e) {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploading(true);
    try {
      const uploaded = [];
      for (const file of files) {
        uploaded.push(await uploadFile(file, 'products'));
      }
      onChange([...images, ...uploaded]);
      toast.success(`${uploaded.length} image${uploaded.length > 1 ? 's' : ''} uploaded`);
    } catch (err) {
      toast.error(err.message || 'Image upload failed');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  function addUrl() {
    const clean = urlInput.trim();
    if (!clean) return;
    onChange([...images, clean]);
    setUrlInput('');
  }

  function moveImg(idx, dir) {
    const target = idx + dir;
    if (target < 0 || target >= images.length) return;
    const copy = [...images];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    onChange(copy);
  }

  function removeImg(idx) {
    onChange(images.filter((_, i) => i !== idx));
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-3">
        {images.map((url, idx) => (
          <div
            key={`${url}-${idx}`}
            className="relative w-24 h-24 rounded-[12px] overflow-hidden border border-[#E8D8C8] bg-[#F6EFE6] group"
          >
            <img src={url} alt={`Product image ${idx + 1}`} className="w-full h-full object-contain p-1" />
            {idx === 0 && (
              <span className="absolute bottom-0 inset-x-0 bg-[#5B3A2D]/90 text-white text-[10px] font-bold text-center py-0.5">
                Main
              </span>
            )}
            <button
              type="button"
              onClick={() => removeImg(idx)}
              aria-label="Remove image"
              className="absolute top-1 right-1 w-5 h-5 rounded-full bg-[#B54735] text-white flex items-center justify-center shadow"
            >
              <X size={12} />
            </button>
            {images.length > 1 && (
              <div className="absolute top-1 left-1 flex gap-0.5">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => moveImg(idx, -1)}
                  aria-label="Move image earlier"
                  className="w-5 h-5 rounded bg-white/90 text-[#5B3A2D] flex items-center justify-center disabled:opacity-30"
                >
                  <ArrowUp size={11} className="-rotate-90" />
                </button>
                <button
                  type="button"
                  disabled={idx === images.length - 1}
                  onClick={() => moveImg(idx, 1)}
                  aria-label="Move image later"
                  className="w-5 h-5 rounded bg-white/90 text-[#5B3A2D] flex items-center justify-center disabled:opacity-30"
                >
                  <ArrowDown size={11} className="-rotate-90" />
                </button>
              </div>
            )}
          </div>
        ))}

        <button
          type="button"
          disabled={uploading}
          onClick={() => fileRef.current?.click()}
          className="w-24 h-24 rounded-[12px] border-2 border-dashed border-[#D8B28C] hover:border-[#5B3A2D] bg-[#F6EFE6] flex flex-col items-center justify-center gap-1 text-[#5B3A2D] transition-colors disabled:opacity-50"
        >
          {uploading ? <Loader2 size={20} className="animate-spin" /> : <Upload size={20} />}
          <span className="text-[11px] font-semibold">{uploading ? 'Uploading…' : 'Upload'}</span>
        </button>
      </div>

      <input
        ref={fileRef}
        type="file"
        accept="image/webp,image/jpeg,image/png,image/avif"
        multiple
        className="hidden"
        onChange={handleFiles}
      />

      <div className="flex gap-2">
        <input
          value={urlInput}
          onChange={(e) => setUrlInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addUrl(); } }}
          placeholder="Or paste image URL (https://... or /images/...)"
          className={inputCls}
        />
        <button
          type="button"
          onClick={addUrl}
          className="shrink-0 px-4 h-[44px] rounded-[9px] bg-[#F6EFE6] hover:bg-[#F0E2D2] border border-[#D8B28C] text-[#5B3A2D] text-xs font-bold transition-colors"
        >
          Add URL
        </button>
      </div>
      <p className={hintCls}>
        The first image is used as the main product image on cards and product details. Use arrows to reorder.
      </p>
    </div>
  );
}

export default function ProductForm({ initial = null, productId = null }) {
  const router = useRouter();
  const [categories, setCategories] = useState([]);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState(() => {
    const base = initial || {
      name: '',
      slug: '',
      sku: '',
      category: '',
      shortDescription: '',
      description: '',
      tags: [],
      ingredients: '',
      origin: '',
      processingMethod: '',
      shelfLife: '',
      storageInstructions: '',
      productType: '',
      highlights: [],
      nutritionInfo: '',
      nutrition: emptyNutrition(),
      weight: '',
      variants: [emptyVariant()],
      freeShipping: false,
      freeShippingStates: [],
      isBestSeller: false,
      isTopSeller: false,
      isActiveSeller: true,
      isFeatured: false,
      isNewArrival: false,
      isActive: true,
      isReadyToShip: false,
      seoTitle: '',
      seoDescription: '',
    };
    return {
      ...base,
      weight: base.weight > 0 ? base.weight : '',
      variants: normalizeVariants(base.variants),
      nutrition: normalizeNutrition(base.nutrition),
      freeShipping: !!base.freeShipping,
      freeShippingStates: base.freeShippingStates || [],
      discount: normalizeDiscount(base.discount),
      tags: Array.isArray(base.tags) ? base.tags : [],
    };
  });

  const [tagsInput, setTagsInput] = useState(() => (initial?.tags || []).join(', '));
  const [shipMode, setShipMode] = useState(() =>
    initial?.freeShipping ? 'all' : initial?.freeShippingStates?.length ? 'states' : 'off'
  );

  useEffect(() => {
    fetch('/api/categories?all=1')
      .then((r) => r.json())
      .then((d) => setCategories((d.categories || []).filter((c) => c.isActive !== false || c._id === (initial?.category?._id || initial?.category))))
      .catch(() => toast.error('Could not load categories'));
  }, [initial?.category]);

  const update = (field, value) => setForm((f) => ({ ...f, [field]: value }));
  const updateNutrition = (key, value) =>
    setForm((f) => ({ ...f, nutrition: { ...f.nutrition, [key]: value } }));
  const updateDiscount = (key, value) =>
    setForm((f) => ({ ...f, discount: { ...f.discount, [key]: value } }));

  const updateVariant = (vIdx, field, value) => {
    setForm((f) => {
      const variants = [...f.variants];
      variants[vIdx] = { ...variants[vIdx], [field]: value };
      return { ...f, variants };
    });
  };

  const addVariant = () => {
    setForm((f) => ({
      ...f,
      variants: [...f.variants, { ...emptyVariant(), color: `Pack Option ${f.variants.length + 1}` }],
    }));
  };

  const removeVariant = (vIdx) => {
    setForm((f) => ({ ...f, variants: f.variants.filter((_, i) => i !== vIdx) }));
  };

  const updatePackRow = (vIdx, sIdx, key, value) => {
    setForm((f) => {
      const variants = [...f.variants];
      const sizes = [...variants[vIdx].sizes];
      sizes[sIdx] = { ...sizes[sIdx], [key]: value };
      variants[vIdx] = { ...variants[vIdx], sizes };
      return { ...f, variants };
    });
  };

  const addPackRow = (vIdx, presetSize = '') => {
    setForm((f) => {
      const variants = [...f.variants];
      const existing = variants[vIdx].sizes || [];
      if (presetSize && existing.some((s) => s.size.toLowerCase() === presetSize.toLowerCase())) {
        toast('That pack size is already added');
        return f;
      }
      variants[vIdx] = {
        ...variants[vIdx],
        sizes: [...existing, emptyPackRow(presetSize)],
      };
      return { ...f, variants };
    });
  };

  const removePackRow = (vIdx, sIdx) => {
    setForm((f) => {
      const variants = [...f.variants];
      variants[vIdx] = {
        ...variants[vIdx],
        sizes: variants[vIdx].sizes.filter((_, i) => i !== sIdx),
      };
      return { ...f, variants };
    });
  };

  const toggleFreeState = (st) => {
    setForm((f) => ({
      ...f,
      freeShippingStates: f.freeShippingStates.includes(st)
        ? f.freeShippingStates.filter((s) => s !== st)
        : [...f.freeShippingStates, st],
    }));
  };

  // Live discount preview
  const previewBasePrice = (() => {
    const cleanVariants = form.variants.map((v) => ({
      price: Number(v.price) || 0,
      sizes: (v.sizes || []).map((s) => ({ price: Number(s.price) || null })),
    }));
    const lowest = computeBasePrice(cleanVariants);
    return Number.isFinite(lowest) && lowest > 0 ? lowest : null;
  })();

  const discountPreview =
    form.discount?.isActive && previewBasePrice && Number(form.discount.value) > 0
      ? applyDiscount(previewBasePrice, {
          type: form.discount.type,
          value: Number(form.discount.value),
        })
      : null;

  async function saveProduct(forceActive = null) {
    if (!form.name.trim()) { toast.error('Product name is required'); return; }
    if (!form.category) { toast.error('Please select a category'); return; }

    for (let i = 0; i < form.variants.length; i++) {
      const v = form.variants[i];
      const label = `Variant ${i + 1}`;
      if (!(v.images || []).filter(Boolean).length) {
        toast.error(`${label}: add at least one product image`);
        return;
      }
      if (isBlank(v.price) || Number(v.price) <= 0) {
        toast.error(`${label}: default selling price must be greater than 0`);
        return;
      }
      const validSizes = (v.sizes || []).filter((s) => (s.size || '').trim());
      if (!validSizes.length) {
        toast.error(`${label}: add at least one pack size`);
        return;
      }
      if (v.stockMode === 'common') {
        if (isBlank(v.commonStock) || Number(v.commonStock) < 0) {
          toast.error(`${label}: enter common shared stock`);
          return;
        }
      } else {
        const badStock = validSizes.find((s) => isBlank(s.stock) || Number(s.stock) < 0);
        if (badStock) {
          toast.error(`${label}: enter valid stock for pack size "${badStock.size}"`);
          return;
        }
      }
    }

    if (shipMode === 'states' && !form.freeShippingStates.length) {
      toast.error('Select at least one state for free shipping');
      return;
    }

    const d = form.discount || {};
    if (d.isActive) {
      if (!(Number(d.value) > 0)) { toast.error('Enter a valid discount value'); return; }
      if (d.type === 'percent' && Number(d.value) > 95) { toast.error('Percent discount max is 95%'); return; }
      if (d.startsAt && d.endsAt && new Date(d.endsAt) <= new Date(d.startsAt)) {
        toast.error('Discount end date must be after start date');
        return;
      }
    }

    // Build structured nutrition object safely (only non-negative entered values)
    const nutritionPayload = {};
    for (const [k, raw] of Object.entries(form.nutrition || {})) {
      if (raw === '' || raw == null) {
        nutritionPayload[k] = null;
      } else {
        const num = Number(raw);
        if (Number.isNaN(num) || num < 0) {
          toast.error(`Nutrition "${k}" must be a non-negative number`);
          return;
        }
        nutritionPayload[k] = num;
      }
    }

    const selectedCategoryId = form.category?._id || form.category;

    const firstPackSize = form.variants[0]?.sizes?.find((s) => (s.size || '').trim())?.size || '100 g';
    const derivedWeight =
      Number(form.weight) > 0 ? Math.round(Number(form.weight)) : parsePackGrams(firstPackSize);

    const payload = {
      name: form.name.trim(),
      slug: form.slug ? form.slug.trim() : undefined,
      category: selectedCategoryId,
      shortDescription: form.shortDescription || '',
      description: form.description || '',
      tags: tagsInput.split(',').map((t) => t.trim()).filter(Boolean),
      ingredients: form.ingredients || '',
      origin: form.origin || '',
      processingMethod: form.processingMethod || '',
      shelfLife: form.shelfLife || '',
      storageInstructions: form.storageInstructions || '',
      productType: form.productType || '',
      highlights: (form.highlights || [])
        .map((h) => ({ title: String(h?.title || '').trim(), subtitle: String(h?.subtitle || '').trim() }))
        .filter((h) => h.title),
      nutritionInfo: form.nutritionInfo || '',
      nutrition: nutritionPayload,
      weight: derivedWeight,
      freeShipping: false,
      freeShippingStates: [],
      discount: {
        isActive: !!d.isActive,
        type: d.type === 'flat' ? 'flat' : 'percent',
        value: Number(d.value) || 0,
        startsAt: d.startsAt ? new Date(d.startsAt).toISOString() : null,
        endsAt: d.endsAt ? new Date(d.endsAt).toISOString() : null,
      },
      isBestSeller: !!form.isBestSeller,
      isTopSeller: !!form.isTopSeller,
      isActiveSeller: !!form.isActiveSeller,
      isFeatured: !!form.isFeatured,
      isNewArrival: !!form.isNewArrival,
      isReadyToShip: !!form.isReadyToShip,
      isActive: forceActive !== null ? forceActive : !!form.isActive,
      seoTitle: form.seoTitle || '',
      seoDescription: form.seoDescription || '',
      variants: form.variants.map((v) => {
        const isCommon = v.stockMode === 'common';
        return {
          ...(v._id ? { _id: v._id } : {}),
          color: (v.color || '').trim(),
          colorHex: v.colorHex || '#5B3A2D',
          images: (v.images || []).filter(Boolean),
          price: Number(v.price),
          compareAtPrice: Number(v.compareAtPrice) || 0,
          stockMode: isCommon ? 'common' : 'size',
          commonStock: isCommon ? Math.max(0, Number(v.commonStock) || 0) : 0,
          sizes: (v.sizes || [])
            .filter((s) => (s.size || '').trim() && s.size !== NO_SIZE)
            .map((s) => ({
              ...(s._id ? { _id: s._id } : {}),
              size: s.size.trim(),
              stock: isCommon ? 0 : Math.max(0, Number(s.stock) || 0),
              sku: (s.sku || '').trim(),
              price: s.price === '' || s.price == null || Number(s.price) <= 0 ? null : Number(s.price),
            })),
        };
      }),
    };

    setSaving(true);
    try {
      const url = productId ? `/api/products/${productId}` : '/api/products';
      const method = productId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success(
          forceActive === false
            ? 'Saved as draft (hidden)'
            : productId
              ? 'Spice product updated'
              : 'Spice product created'
        );
        router.push('/admin/products');
      } else {
        toast.error(data.error || 'Could not save product');
      }
    } catch (err) {
      toast.error(err.message || 'Network error');
    } finally {
      setSaving(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    saveProduct(null);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl">
      {/* 1. Basic Product Information */}
      <section className={cardCls}>
        <h2 className={headingCls}>1. Basic Product Information</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Product Name *</label>
            <input
              required
              className={inputCls}
              placeholder="e.g. Turmeric Powder"
              value={form.name}
              onChange={(e) => update('name', e.target.value)}
            />
          </div>
          <div>
            <label className={labelCls}>SKU</label>
            <input
              readOnly
              disabled
              className={`${inputCls} bg-[#F6EFE6] text-[#806B5E] cursor-not-allowed`}
              value={form.sku || 'Auto-generated from category on save'}
            />
          </div>
          <div>
            <label className={labelCls}>Category *</label>
            <select
              required
              className={inputCls}
              value={form.category?._id || form.category}
              onChange={(e) => update('category', e.target.value)}
            >
              <option value="">Select category…</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>Tags (comma separated)</label>
            <input
              className={inputCls}
              placeholder="turmeric, haldi, pure spice, cooking"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Short Description</label>
            <input
              className={inputCls}
              placeholder="One-line summary displayed below the product title."
              value={form.shortDescription || ''}
              onChange={(e) => update('shortDescription', e.target.value)}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Full Description *</label>
            <textarea
              required
              rows={4}
              className={textareaCls}
              placeholder="Describe the aroma, flavour profile and culinary uses of this spice."
              value={form.description || ''}
              onChange={(e) => update('description', e.target.value)}
            />
          </div>
        </div>
      </section>

      {/* 2 & 4. Variants, Product Images & Pack Sizes */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#5B3A2D]">2. Product Images &amp; Pack Sizes</h2>
            <p className="text-xs text-[#806B5E]">
              Upload product &amp; packaging photos and configure gram/kilogram pack sizes with independent pricing and stock.
            </p>
          </div>
          <button
            type="button"
            onClick={addVariant}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[9px] bg-white hover:bg-[#F0E2D2] border border-[#5B3A2D] text-[#5B3A2D] text-xs font-bold transition-colors"
          >
            <Plus size={15} /> Add Packaging Variant
          </button>
        </div>

        {form.variants.map((v, vIdx) => {
          const isCommon = v.stockMode === 'common';
          return (
            <div key={vIdx} className={cardCls}>
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#E8D8C8]">
                <span className="text-sm font-bold text-[#5B3A2D] inline-flex items-center gap-2">
                  <ImageIcon size={16} className="text-[#A66A3F]" />
                  Product Images &amp; Pack Pricing {form.variants.length > 1 ? `(${vIdx + 1})` : ''}
                </span>
                {form.variants.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeVariant(vIdx)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#B54735] hover:underline"
                  >
                    <Trash2 size={14} /> Remove
                  </button>
                )}
              </div>

              {/* Images */}
              <div className="mb-5">
                <label className={labelCls}>Product Images *</label>
                <VariantImageGallery
                  images={v.images || []}
                  onChange={(imgs) => updateVariant(vIdx, 'images', imgs)}
                />
              </div>

              {/* Default Selling & Compare-at Price (Packaging Label removed) */}
              <div className="grid sm:grid-cols-2 gap-4 mb-5">
                <div>
                  <label className={labelCls}>Default Selling Price (₹) *</label>
                  <input
                    required
                    type="number"
                    min="1"
                    className={inputCls}
                    placeholder="e.g. 149"
                    value={v.price}
                    onChange={(e) => updateVariant(vIdx, 'price', e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelCls}>Compare-at Price (₹)</label>
                  <input
                    type="number"
                    min="0"
                    className={inputCls}
                    placeholder="e.g. 199"
                    value={v.compareAtPrice}
                    onChange={(e) => updateVariant(vIdx, 'compareAtPrice', e.target.value)}
                  />
                </div>
              </div>

              {/* Stock mode */}
              <div className="bg-[#F6EFE6] rounded-[12px] border border-[#E8D8C8] p-4 mb-4">
                <p className="text-xs font-bold uppercase tracking-wider text-[#A66A3F] mb-2">
                  Stock Tracking Mode
                </p>
                <div className="flex flex-wrap gap-5">
                  <label className="inline-flex items-center gap-2 text-sm text-[#2B1B15] cursor-pointer">
                    <input
                      type="radio"
                      name={`stockMode-${vIdx}`}
                      checked={!isCommon}
                      onChange={() => updateVariant(vIdx, 'stockMode', 'size')}
                      className="accent-[#5B3A2D] w-4 h-4"
                    />
                    Individual Stock Per Pack Size
                  </label>
                  <label className="inline-flex items-center gap-2 text-sm text-[#2B1B15] cursor-pointer">
                    <input
                      type="radio"
                      name={`stockMode-${vIdx}`}
                      checked={isCommon}
                      onChange={() => updateVariant(vIdx, 'stockMode', 'common')}
                      className="accent-[#5B3A2D] w-4 h-4"
                    />
                    Common Shared Stock
                  </label>
                </div>

                {isCommon && (
                  <div className="mt-3 max-w-[220px]">
                    <label className={labelCls}>Common Shared Stock *</label>
                    <input
                      required
                      type="number"
                      min="0"
                      className={inputCls}
                      placeholder="e.g. 200"
                      value={v.commonStock}
                      onChange={(e) => updateVariant(vIdx, 'commonStock', e.target.value)}
                    />
                  </div>
                )}
              </div>

              {/* Quick pack size suggestions */}
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="text-xs font-semibold text-[#806B5E]">Quick add pack:</span>
                {SUGGESTED_PACKS.map((pk) => (
                  <button
                    key={pk}
                    type="button"
                    onClick={() => addPackRow(vIdx, pk)}
                    className="px-2.5 py-1 rounded-[7px] bg-[#F6EFE6] hover:bg-[#5B3A2D] hover:text-white border border-[#D8B28C] text-[11.5px] font-semibold text-[#5B3A2D] transition-colors"
                  >
                    + {pk}
                  </button>
                ))}
              </div>

              {/* Pack Size rows */}
              <div className="space-y-2.5">
                {v.sizes.map((s, sIdx) => (
                  <div
                    key={sIdx}
                    className="grid grid-cols-2 sm:grid-cols-12 gap-2.5 items-end p-3 rounded-[10px] border border-[#E8D8C8] bg-[#FFFDF9]"
                  >
                    <div className="col-span-1 sm:col-span-3">
                      <label className="text-[11px] font-semibold text-[#806B5E]">Pack Size *</label>
                      <input
                        className={`${inputCls} h-[40px] mt-1`}
                        placeholder="e.g. 250 g"
                        value={s.size}
                        onChange={(e) => updatePackRow(vIdx, sIdx, 'size', e.target.value)}
                      />
                    </div>
                    <div className="col-span-1 sm:col-span-3">
                      <label className="text-[11px] font-semibold text-[#806B5E]">Pack Price (₹)</label>
                      <input
                        type="number"
                        min="0"
                        className={`${inputCls} h-[40px] mt-1`}
                        placeholder="Default"
                        value={s.price}
                        onChange={(e) => updatePackRow(vIdx, sIdx, 'price', e.target.value)}
                      />
                    </div>
                    {!isCommon && (
                      <div className="col-span-1 sm:col-span-2">
                        <label className="text-[11px] font-semibold text-[#806B5E]">Stock *</label>
                        <input
                          type="number"
                          min="0"
                          className={`${inputCls} h-[40px] mt-1`}
                          placeholder="0"
                          value={s.stock}
                          onChange={(e) => updatePackRow(vIdx, sIdx, 'stock', e.target.value)}
                        />
                      </div>
                    )}
                    <div className={`col-span-1 ${isCommon ? 'sm:col-span-5' : 'sm:col-span-3'}`}>
                      <label className="text-[11px] font-semibold text-[#806B5E]">Pack SKU</label>
                      <input
                        className={`${inputCls} h-[40px] mt-1`}
                        placeholder="Optional"
                        value={s.sku || ''}
                        onChange={(e) => updatePackRow(vIdx, sIdx, 'sku', e.target.value)}
                      />
                    </div>
                    <div className="col-span-2 sm:col-span-1 flex justify-end pb-1.5">
                      {v.sizes.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removePackRow(vIdx, sIdx)}
                          aria-label="Remove pack size"
                          className="p-2 text-[#B54735] hover:bg-[#B54735]/10 rounded-[8px]"
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => addPackRow(vIdx)}
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-[#5B3A2D] hover:underline"
              >
                <Plus size={14} /> Add Custom Pack Size
              </button>
            </div>
          );
        })}
      </section>

      {/* 3. Spice Information */}
      <section className={cardCls}>
        <h2 className={headingCls}>3. Spice Information</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className={labelCls}>Ingredients</label>
            <textarea
              rows={2}
              className={textareaCls}
              placeholder="e.g. 100% pure turmeric."
              value={form.ingredients || ''}
              onChange={(e) => update('ingredients', e.target.value)}
            />
          </div>
          <div>
            <label className={labelCls}>Origin</label>
            <input
              className={inputCls}
              placeholder="e.g. Erode, Tamil Nadu"
              value={form.origin || ''}
              onChange={(e) => update('origin', e.target.value)}
            />
          </div>
          <div>
            <label className={labelCls}>Processing Method</label>
            <input
              className={inputCls}
              placeholder="e.g. Sun-dried and finely ground"
              value={form.processingMethod || ''}
              onChange={(e) => update('processingMethod', e.target.value)}
            />
          </div>
          <div>
            <label className={labelCls}>Shelf Life</label>
            <input
              className={inputCls}
              placeholder="e.g. 12 months from packing"
              value={form.shelfLife || ''}
              onChange={(e) => update('shelfLife', e.target.value)}
            />
          </div>
          <div>
            <label className={labelCls}>Product Type</label>
            <select
              className={inputCls}
              value={form.productType || ''}
              onChange={(e) => update('productType', e.target.value)}
            >
              <option value="">Select type…</option>
              {PRODUCT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Storage Instructions</label>
            <textarea
              rows={2}
              className={textareaCls}
              placeholder="Store in a cool, dry airtight container away from direct sunlight."
              value={form.storageInstructions || ''}
              onChange={(e) => update('storageInstructions', e.target.value)}
            />
          </div>
          <div className="sm:col-span-2 pt-3 border-t border-[#E8D8C8] space-y-2.5">
            <div className="flex items-center justify-between">
              <div>
                <label className={labelCls} style={{ marginBottom: 0 }}>
                  Product Highlights (optional)
                </label>
                <p className={hintCls} style={{ marginTop: '2px' }}>
                  Shown as feature tiles beside the description on the product details page (up to 4).
                </p>
              </div>
              <button
                type="button"
                disabled={(form.highlights || []).length >= 4}
                onClick={() =>
                  update('highlights', [...(form.highlights || []), { title: '', subtitle: '' }])
                }
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-[8px] bg-[#F6EFE6] hover:bg-[#F0E2D2] border border-[#D8B28C] text-xs font-bold text-[#5B3A2D] disabled:opacity-45"
              >
                <Plus size={13} /> Add Highlight
              </button>
            </div>

            {(form.highlights || []).map((h, idx) => (
              <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center">
                <input
                  className={`${inputCls} sm:col-span-5`}
                  placeholder="Title (e.g. Traditional)"
                  value={h.title || ''}
                  onChange={(e) => {
                    const next = [...(form.highlights || [])];
                    next[idx] = { ...next[idx], title: e.target.value };
                    update('highlights', next);
                  }}
                />
                <input
                  className={`${inputCls} sm:col-span-6`}
                  placeholder="Subtitle (e.g. Blend)"
                  value={h.subtitle || ''}
                  onChange={(e) => {
                    const next = [...(form.highlights || [])];
                    next[idx] = { ...next[idx], subtitle: e.target.value };
                    update('highlights', next);
                  }}
                />
                <button
                  type="button"
                  onClick={() => update('highlights', (form.highlights || []).filter((_, i) => i !== idx))}
                  aria-label="Remove highlight"
                  className="sm:col-span-1 p-2.5 rounded-[8px] text-[#B54735] hover:bg-[#B54735]/10 justify-self-end"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Nutritional Information (Shipping controlled globally in Store Settings) */}
      <section className={cardCls}>
        <h2 className={headingCls}>4. Nutritional Information (per 100 g, optional)</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          {[
            ['energy', 'Energy (kcal)'],
            ['protein', 'Protein (g)'],
            ['carbohydrates', 'Carbohydrates (g)'],
            ['totalFat', 'Total Fat (g)'],
            ['dietaryFibre', 'Dietary Fibre (g)'],
            ['sugar', 'Sugar (g)'],
            ['sodium', 'Sodium (mg)'],
          ].map(([key, label]) => (
            <div key={key}>
              <label className={labelCls}>{label}</label>
              <input
                type="number"
                min="0"
                step="0.01"
                className={inputCls}
                placeholder="—"
                value={form.nutrition[key]}
                onChange={(e) => updateNutrition(key, e.target.value)}
              />
            </div>
          ))}
        </div>
        <div className="mt-4">
          <label className={labelCls}>Additional Nutrition Notes (optional)</label>
          <input
            className={inputCls}
            placeholder="e.g. Naturally rich in curcumin, tested per batch."
            value={form.nutritionInfo || ''}
            onChange={(e) => update('nutritionInfo', e.target.value)}
          />
        </div>
      </section>

      {/* 7. Visibility & Marketing */}
      <section className={cardCls}>
        <h2 className={headingCls}>5. Product Visibility &amp; Marketing</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
          {[
            ['isBestSeller', 'Bestseller'],
            ['isTopSeller', 'Top Seller'],
            ['isActiveSeller', 'Active Seller'],
            ['isFeatured', 'Featured Product'],
            ['isNewArrival', 'New Arrival'],
            ['isActive', 'Active (Visible on site)'],
            ['isReadyToShip', 'Ready to Ship'],
          ].map(([key, label]) => (
            <label
              key={key}
              className="flex items-center gap-2.5 p-3 rounded-[10px] border border-[#E8D8C8] bg-[#F6EFE6]/45 text-sm font-medium text-[#2B1B15] cursor-pointer hover:border-[#D8B28C]"
            >
              <input
                type="checkbox"
                checked={!!form[key]}
                onChange={(e) => update(key, e.target.checked)}
                className="accent-[#5B3A2D] w-4 h-4"
              />
              {label}
            </label>
          ))}
        </div>
      </section>

      {/* 8. Promotional Discount */}
      <section className={cardCls}>
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#E8D8C8]">
          <h2 className="text-[16px] font-bold text-[#5B3A2D]">6. Promotional Discount</h2>
          <label className="inline-flex items-center gap-2 text-sm font-semibold text-[#5B3A2D] cursor-pointer">
            <input
              type="checkbox"
              checked={!!form.discount?.isActive}
              onChange={(e) => updateDiscount('isActive', e.target.checked)}
              className="accent-[#5B3A2D] w-4 h-4"
            />
            Enable Discount
          </label>
        </div>

        {form.discount?.isActive && (
          <div className="space-y-4">
            <div className="grid sm:grid-cols-4 gap-3.5">
              <div>
                <label className={labelCls}>Discount Type</label>
                <select
                  className={inputCls}
                  value={form.discount.type}
                  onChange={(e) => updateDiscount('type', e.target.value)}
                >
                  <option value="percent">Percentage (%)</option>
                  <option value="flat">Fixed Amount (₹)</option>
                </select>
              </div>
              <div>
                <label className={labelCls}>Value</label>
                <input
                  type="number"
                  min="0"
                  className={inputCls}
                  placeholder={form.discount.type === 'percent' ? 'e.g. 20' : 'e.g. 50'}
                  value={form.discount.value}
                  onChange={(e) => updateDiscount('value', e.target.value)}
                />
              </div>
              <div>
                <label className={labelCls}>Start Date (optional)</label>
                <input
                  type="datetime-local"
                  className={inputCls}
                  value={form.discount.startsAt}
                  onChange={(e) => updateDiscount('startsAt', e.target.value)}
                />
              </div>
              <div>
                <label className={labelCls}>End Date (optional)</label>
                <input
                  type="datetime-local"
                  className={inputCls}
                  value={form.discount.endsAt}
                  onChange={(e) => updateDiscount('endsAt', e.target.value)}
                />
              </div>
            </div>
            {discountPreview != null && (
              <p className="text-sm text-[#2B1B15] bg-[#F6EFE6] border border-[#E8D8C8] px-4 py-2.5 rounded-[10px]">
                Preview lowest pack price: <strong>{formatINR(previewBasePrice)}</strong> →{' '}
                <strong className="text-[#477A45]">{formatINR(discountPreview)}</strong>
              </p>
            )}
          </div>
        )}
      </section>

      {/* 9. SEO Information */}
      <section className={cardCls}>
        <h2 className={headingCls}>7. SEO Information</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>SEO Title</label>
            <input
              className={inputCls}
              placeholder="e.g. Pure Turmeric Powder | Spiceyard"
              value={form.seoTitle || ''}
              onChange={(e) => update('seoTitle', e.target.value)}
            />
          </div>
          <div>
            <label className={labelCls}>Product Slug</label>
            <input
              className={inputCls}
              placeholder="Auto-generated from product name"
              value={form.slug || ''}
              onChange={(e) => update('slug', e.target.value)}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>SEO Description</label>
            <textarea
              rows={2}
              className={textareaCls}
              placeholder="Search-engine snippet describing this spice."
              value={form.seoDescription || ''}
              onChange={(e) => update('seoDescription', e.target.value)}
            />
          </div>
        </div>
      </section>

      {/* Footer Actions */}
      <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
        <Link
          href="/admin/products"
          className="px-5 py-3 rounded-[10px] bg-white hover:bg-[#F0E2D2] border border-[#E8D8C8] text-sm font-semibold text-[#2B1B15] transition-colors"
        >
          Cancel
        </Link>
        <button
          type="button"
          disabled={saving}
          onClick={() => saveProduct(false)}
          className="px-5 py-3 rounded-[10px] bg-[#F0E2D2] hover:bg-[#D8B28C] border border-[#D8B28C] text-sm font-bold text-[#5B3A2D] transition-colors disabled:opacity-50"
        >
          Save as Draft
        </button>
        <button
          type="submit"
          disabled={saving}
          className="px-7 py-3 rounded-[10px] bg-[#5B3A2D] hover:bg-[#452A20] text-white text-sm font-bold shadow-[0_8px_18px_-8px_rgba(91,58,45,0.5)] transition-colors disabled:opacity-50"
        >
          {saving ? 'Saving…' : productId ? 'Update Product' : 'Create Product'}
        </button>
      </div>
    </form>
  );
}
