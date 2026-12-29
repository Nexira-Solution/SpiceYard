'use client';

import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import {
  Plus, Trash2, X, Upload, Loader2, Pencil, Search, Package,
} from 'lucide-react';
import { uploadFile } from '@/lib/uploadFile';
import { INDIAN_STATES } from '@/lib/indianStates';
import { formatINR } from '@/lib/utils';

const inputCls =
  'w-full h-[42px] px-3 rounded-[9px] bg-white border border-[#E8D8C8] focus:border-[#A66A3F] outline-none text-sm text-[#2B1B15] placeholder:text-[#806B5E]/70';
const labelCls = 'block text-[12.5px] font-medium text-[#2B1B15] mb-1';
const cardCls = 'bg-white border border-[#E8D8C8] rounded-[14px] p-5 shadow-[0_6px_20px_-14px_rgba(91,58,45,0.18)]';

const emptyForm = {
  type: 'multi-product', // 'multi-product' | 'spice-pack'
  name: '',
  images: [],
  description: '',
  comboPrice: '',
  originalPrice: '',
  weight: '',
  // multi-product selections: [{ productId, size, qty }]
  selectedProducts: [],
  // spice-pack selections
  baseProduct: '',
  packSize: '',
  bundleQty: 2,
  stock: '',
  freeShipping: false,
  freeShippingStates: [],
  isActive: true,
};

function getPackOptions(product) {
  const sizes = (product?.variants || []).flatMap((v) =>
    (v.sizes || []).map((s) => ({
      size: s.size,
      price: Number(s.price) > 0 ? Number(s.price) : Number(v.price) || 0,
      variantId: v._id,
    }))
  );
  return sizes;
}

export default function AdminCombosPage() {
  const [combos, setCombos] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [productSearch, setProductSearch] = useState('');
  const [saving, setSaving] = useState(false);
  const fileRef = useRef();

  async function load() {
    setLoading(true);
    try {
      const [r1, r2] = await Promise.all([
        fetch('/api/combos?all=true', { cache: 'no-store' }),
        fetch('/api/admin/products', { cache: 'no-store' }),
      ]);
      const d1 = await r1.json();
      const d2 = await r2.json();
      setCombos(d1.combos || []);
      setProducts(d2.products || []);
    } catch {
      toast.error('Failed to load combos');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  function openCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setProductSearch('');
    setShowForm(true);
  }

  function openEdit(c) {
    if (c.type === 'color-pack') {
      toast('Legacy colour-pack combo preserved. Edit price/status carefully.');
    }
    setEditingId(c._id);
    setForm({
      type: c.type === 'spice-pack' ? 'spice-pack' : 'multi-product',
      name: c.name || '',
      images: Array.isArray(c.images) ? c.images : [],
      description: c.description || '',
      comboPrice: c.comboPrice ?? '',
      originalPrice: c.originalPrice ?? '',
      weight: c.weight > 0 ? c.weight : '',
      selectedProducts: (c.products || []).map((item) => ({
        productId: typeof item.product === 'object' ? item.product?._id : item.product,
        variantId: item.variantId || '',
        size: item.size || '',
        qty: item.qty || 1,
      })),
      baseProduct: (typeof c.baseProduct === 'object' ? c.baseProduct?._id : c.baseProduct) || '',
      packSize: c.packSize || '',
      bundleQty: c.bundleQty || 2,
      stock: c.stock ?? '',
      freeShipping: c.freeShipping === true,
      freeShippingStates: c.freeShippingStates || [],
      isActive: c.isActive !== false,
    });
    setShowForm(true);
  }

  async function handleFiles(e) {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploading(true);
    try {
      const urls = [];
      for (const f of files) urls.push(await uploadFile(f, 'combos'));
      setForm((prev) => ({ ...prev, images: [...prev.images, ...urls] }));
      toast.success('Bundle image uploaded');
    } catch (err) {
      toast.error(err.message || 'Upload failed');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  function toggleProductInBundle(p) {
    setForm((f) => {
      const exists = f.selectedProducts.some((x) => x.productId === p._id);
      if (exists) {
        return { ...f, selectedProducts: f.selectedProducts.filter((x) => x.productId !== p._id) };
      }
      const packs = getPackOptions(p);
      return {
        ...f,
        selectedProducts: [
          ...f.selectedProducts,
          { productId: p._id, variantId: packs[0]?.variantId || '', size: packs[0]?.size || '', qty: 1 },
        ],
      };
    });
  }

  function updateBundleItem(productId, key, val) {
    setForm((f) => ({
      ...f,
      selectedProducts: f.selectedProducts.map((x) =>
        x.productId === productId ? { ...x, [key]: val } : x
      ),
    }));
  }

  function toggleFreeState(st) {
    setForm((f) => ({
      ...f,
      freeShippingStates: f.freeShippingStates.includes(st)
        ? f.freeShippingStates.filter((s) => s !== st)
        : [...f.freeShippingStates, st],
    }));
  }

  // Auto combined original price & weight
  const autoMultiOriginal = form.selectedProducts.reduce((sum, item) => {
    const p = products.find((x) => x._id === item.productId);
    const pack = getPackOptions(p).find((pk) => pk.size === item.size);
    return sum + (pack?.price || p?.basePrice || 0) * (Number(item.qty) || 1);
  }, 0);

  const autoMultiWeight = form.selectedProducts.reduce((sum, item) => {
    const p = products.find((x) => x._id === item.productId);
    return sum + (Number(p?.weight) || 0) * (Number(item.qty) || 1);
  }, 0);

  const baseProdObj = products.find((p) => p._id === form.baseProduct);
  const basePackOptions = getPackOptions(baseProdObj);
  const selectedBasePack = basePackOptions.find((pk) => pk.size === form.packSize);
  const autoSpicePackOriginal = (selectedBasePack?.price || baseProdObj?.basePrice || 0) * (Number(form.bundleQty) || 1);
  const autoSpicePackWeight = (Number(baseProdObj?.weight) || 0) * (Number(form.bundleQty) || 1);

  async function submit(e) {
    e.preventDefault();
    if (!form.name.trim()) { toast.error('Combo name is required'); return; }
    if (!(Number(form.comboPrice) > 0)) { toast.error('Bundle price must be greater than 0'); return; }

    const shippingPayload = {
      freeShipping: !!form.freeShipping,
      freeShippingStates: form.freeShipping ? [] : form.freeShippingStates,
    };

    let payload;
    if (form.type === 'spice-pack') {
      if (!form.baseProduct) { toast.error('Select a base spice product'); return; }
      if (!form.packSize) { toast.error('Select a pack size'); return; }
      payload = {
        type: 'spice-pack',
        name: form.name.trim(),
        images: form.images,
        description: form.description,
        baseProduct: form.baseProduct,
        packSize: form.packSize,
        bundleQty: Math.max(1, Number(form.bundleQty) || 1),
        stock: form.stock === '' ? null : Math.max(0, Number(form.stock)),
        originalPrice: Number(form.originalPrice) || autoSpicePackOriginal,
        comboPrice: Number(form.comboPrice),
        weight: Number(form.weight) || autoSpicePackWeight,
        piecesPerCombo: Math.max(1, Number(form.bundleQty) || 1),
        isActive: !!form.isActive,
        ...shippingPayload,
      };
    } else {
      if (!form.selectedProducts.length) { toast.error('Select at least one spice product'); return; }
      payload = {
        type: 'multi-product',
        name: form.name.trim(),
        images: form.images,
        description: form.description,
        products: form.selectedProducts.map((x) => ({
          product: x.productId,
          variantId: x.variantId || undefined,
          size: x.size || undefined,
          qty: Math.max(1, Number(x.qty) || 1),
        })),
        originalPrice: Number(form.originalPrice) || autoMultiOriginal,
        comboPrice: Number(form.comboPrice),
        piecesPerCombo: form.selectedProducts.reduce((s, x) => s + (Number(x.qty) || 1), 0),
        weight: Number(form.weight) || autoMultiWeight,
        isActive: !!form.isActive,
        ...shippingPayload,
      };
    }

    setSaving(true);
    try {
      const url = editingId ? `/api/combos/${editingId}` : '/api/combos';
      const method = editingId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success(editingId ? 'Bundle updated' : 'Spice bundle created');
        setShowForm(false);
        setEditingId(null);
        load();
      } else {
        toast.error(data.error || 'Failed to save bundle');
      }
    } catch {
      toast.error('Network error');
    } finally {
      setSaving(false);
    }
  }

  async function remove(id) {
    if (!confirm('Delete this combo offer?')) return;
    const res = await fetch(`/api/combos/${id}`, { method: 'DELETE' });
    if (res.ok) {
      toast.success('Deleted');
      load();
    } else toast.error('Failed to delete');
  }

  const filteredProducts = products.filter((p) =>
    (p.name || '').toLowerCase().includes(productSearch.toLowerCase())
  );

  const liveOriginal = form.type === 'spice-pack'
    ? (Number(form.originalPrice) || autoSpicePackOriginal)
    : (Number(form.originalPrice) || autoMultiOriginal);
  const liveSavings = liveOriginal > Number(form.comboPrice || 0)
    ? liveOriginal - Number(form.comboPrice || 0)
    : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-[28px] font-bold text-[#2B1B15]">Spice Combos &amp; Bundles</h1>
          <p className="text-sm text-[#806B5E]">
            Create multi-spice kitchen combos and single-spice family multi-packs with automatic savings.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-[10px] bg-[#5B3A2D] hover:bg-[#452A20] text-white text-sm font-bold"
        >
          <Plus size={16} /> Add Spice Combo
        </button>
      </div>

      {showForm && (
        <form onSubmit={submit} className={`${cardCls} space-y-5 max-w-4xl`}>
          <div className="flex items-center justify-between pb-3 border-b border-[#E8D8C8]">
            <h2 className="text-[16px] font-bold text-[#5B3A2D]">
              {editingId ? 'Edit Spice Combo' : 'New Spice Combo'}
            </h2>
            <button type="button" onClick={() => setShowForm(false)} className="text-[#806B5E]">
              <X size={18} />
            </button>
          </div>

          {/* Bundle Type Switch */}
          <div className="grid grid-cols-2 gap-3">
            {[
              ['multi-product', 'Multi-Product Spice Bundle'],
              ['spice-pack', 'Single Spice Multi-Pack'],
            ].map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setForm((f) => ({ ...f, type: val }))}
                className={`py-2.5 px-4 rounded-[10px] text-sm font-bold border transition-colors ${
                  form.type === val
                    ? 'bg-[#5B3A2D] text-white border-[#5B3A2D]'
                    : 'bg-[#F6EFE6] text-[#2B1B15] border-[#E8D8C8] hover:border-[#A66A3F]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Images */}
          <div>
            <label className={labelCls}>Bundle Images</label>
            <div className="flex flex-wrap gap-2.5">
              {form.images.map((url, idx) => (
                <div key={idx} className="relative w-20 h-20 rounded-[10px] overflow-hidden border border-[#E8D8C8] bg-[#F6EFE6]">
                  <img src={url} alt="" className="w-full h-full object-contain p-1" />
                  <button
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, images: f.images.filter((_, i) => i !== idx) }))}
                    className="absolute top-1 right-1 w-5 h-5 rounded-full bg-[#B54735] text-white flex items-center justify-center"
                  >
                    <X size={11} />
                  </button>
                </div>
              ))}
              <button
                type="button"
                disabled={uploading}
                onClick={() => fileRef.current?.click()}
                className="w-20 h-20 rounded-[10px] border-2 border-dashed border-[#D8B28C] bg-[#F6EFE6] flex flex-col items-center justify-center gap-0.5 text-[#5B3A2D]"
              >
                {uploading ? <Loader2 size={18} className="animate-spin" /> : <Upload size={18} />}
                <span className="text-[10px] font-bold">Upload</span>
              </button>
            </div>
            <input ref={fileRef} type="file" accept="image/webp,image/jpeg,image/png,image/avif" multiple className="hidden" onChange={handleFiles} />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Combo Name *</label>
              <input
                required
                className={inputCls}
                placeholder={form.type === 'spice-pack' ? 'e.g. Turmeric Family Pack (3 × 250 g)' : 'e.g. Everyday Kitchen Spice Combo'}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>Total Bundle Weight (g)</label>
              <input
                type="number"
                min="0"
                className={inputCls}
                placeholder={`Auto: ${form.type === 'spice-pack' ? autoSpicePackWeight : autoMultiWeight} g`}
                value={form.weight}
                onChange={(e) => setForm({ ...form, weight: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Description</label>
              <textarea
                rows={2}
                className="w-full px-3 py-2 rounded-[9px] border border-[#E8D8C8] focus:border-[#A66A3F] outline-none text-sm"
                placeholder="Describe what's inside this spice bundle and why customers love it."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>
          </div>

          {form.type === 'multi-product' ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <label className={labelCls}>Select Spices in This Bundle</label>
                <div className="relative w-56">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#806B5E]" />
                  <input
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    placeholder="Search spices…"
                    className="w-full pl-8 pr-3 h-9 rounded-[8px] bg-[#F6EFE6] border border-[#E8D8C8] text-xs outline-none"
                  />
                </div>
              </div>

              <div className="max-h-56 overflow-y-auto border border-[#E8D8C8] rounded-[12px] p-2.5 space-y-2 bg-[#F6EFE6]/40">
                {filteredProducts.map((p) => {
                  const chosen = form.selectedProducts.find((x) => x.productId === p._id);
                  const packs = getPackOptions(p);
                  return (
                    <div
                      key={p._id}
                      className={`flex flex-wrap items-center gap-3 p-2.5 rounded-[10px] border transition-colors ${
                        chosen ? 'bg-white border-[#5B3A2D]' : 'bg-white/70 border-[#E8D8C8]'
                      }`}
                    >
                      <label className="flex items-center gap-2 text-sm font-semibold text-[#2B1B15] flex-1 min-w-[160px] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={!!chosen}
                          onChange={() => toggleProductInBundle(p)}
                          className="accent-[#5B3A2D] w-4 h-4"
                        />
                        {p.name}
                      </label>

                      {chosen && (
                        <div className="flex items-center gap-2">
                          <select
                            value={chosen.size}
                            onChange={(e) => updateBundleItem(p._id, 'size', e.target.value)}
                            className="h-8 px-2 rounded-[7px] border border-[#D8B28C] text-xs bg-[#F6EFE6]"
                          >
                            {packs.map((pk) => (
                              <option key={pk.size} value={pk.size}>{pk.size} ({formatINR(pk.price)})</option>
                            ))}
                          </select>
                          <input
                            type="number"
                            min="1"
                            value={chosen.qty}
                            onChange={(e) => updateBundleItem(p._id, 'qty', Number(e.target.value) || 1)}
                            className="w-14 h-8 px-2 rounded-[7px] border border-[#D8B28C] text-xs text-center"
                            title="Quantity"
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="grid sm:grid-cols-4 gap-3.5 bg-[#F6EFE6]/60 p-4 rounded-[12px] border border-[#E8D8C8]">
              <div className="sm:col-span-2">
                <label className={labelCls}>Base Spice Product *</label>
                <select
                  required
                  className={inputCls}
                  value={form.baseProduct}
                  onChange={(e) => {
                    const p = products.find((x) => x._id === e.target.value);
                    const firstSize = getPackOptions(p)[0]?.size || '';
                    setForm((f) => ({ ...f, baseProduct: e.target.value, packSize: firstSize }));
                  }}
                >
                  <option value="">Select spice…</option>
                  {products.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
                </select>
              </div>
              <div>
                <label className={labelCls}>Pack Size *</label>
                <select
                  required
                  className={inputCls}
                  value={form.packSize}
                  onChange={(e) => setForm((f) => ({ ...f, packSize: e.target.value }))}
                >
                  <option value="">Select…</option>
                  {basePackOptions.map((pk) => (
                    <option key={pk.size} value={pk.size}>{pk.size} ({formatINR(pk.price)})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelCls}>Number of Packs *</label>
                <input
                  type="number"
                  min="1"
                  className={inputCls}
                  value={form.bundleQty}
                  onChange={(e) => setForm((f) => ({ ...f, bundleQty: e.target.value }))}
                />
              </div>
              <div>
                <label className={labelCls}>Bundle Stock (optional)</label>
                <input
                  type="number"
                  min="0"
                  placeholder="Unlimited"
                  className={inputCls}
                  value={form.stock}
                  onChange={(e) => setForm((f) => ({ ...f, stock: e.target.value }))}
                />
              </div>
            </div>
          )}

          {/* Pricing Row */}
          <div className="grid sm:grid-cols-3 gap-4 items-end">
            <div>
              <label className={labelCls}>Original Combined Price (₹)</label>
              <input
                type="number"
                min="0"
                className={inputCls}
                placeholder={`Auto: ${liveOriginal}`}
                value={form.originalPrice}
                onChange={(e) => setForm({ ...form, originalPrice: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>Combo Selling Price (₹) *</label>
              <input
                required
                type="number"
                min="1"
                className={inputCls}
                placeholder="e.g. 549"
                value={form.comboPrice}
                onChange={(e) => setForm({ ...form, comboPrice: e.target.value })}
              />
            </div>
            <div className="h-[42px] px-4 rounded-[9px] bg-[#477A45]/10 border border-[#477A45]/25 flex items-center justify-between text-sm">
              <span className="text-[#477A45] font-semibold">Savings</span>
              <span className="font-bold text-[#477A45]">{formatINR(liveSavings)}</span>
            </div>
          </div>

          {/* Shipping */}
          <div className="border border-[#E8D8C8] rounded-[12px] p-4 space-y-2">
            <label className="inline-flex items-center gap-2 text-sm font-medium text-[#2B1B15] cursor-pointer">
              <input type="checkbox" checked={form.freeShipping} onChange={(e) => setForm({ ...form, freeShipping: e.target.checked })} className="accent-[#5B3A2D]" />
              Free shipping in all states
            </label>
            {!form.freeShipping && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 max-h-36 overflow-y-auto pt-2">
                {INDIAN_STATES.map((s) => (
                  <label key={s} className="flex items-center gap-1.5 text-xs text-[#2B1B15] cursor-pointer">
                    <input type="checkbox" checked={form.freeShippingStates.includes(s)} onChange={() => toggleFreeState(s)} className="accent-[#5B3A2D]" />
                    {s}
                  </label>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-[#E8D8C8]">
            <label className="inline-flex items-center gap-2 text-sm font-medium text-[#2B1B15] cursor-pointer">
              <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} className="accent-[#5B3A2D]" />
              Active (visible on storefront)
            </label>
            <div className="flex gap-2.5">
              <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2.5 rounded-[9px] bg-white border border-[#E8D8C8] text-sm font-semibold">
                Cancel
              </button>
              <button type="submit" disabled={saving || uploading} className="px-6 py-2.5 rounded-[9px] bg-[#5B3A2D] hover:bg-[#452A20] text-white text-sm font-bold disabled:opacity-50">
                {saving ? 'Saving…' : editingId ? 'Save Changes' : 'Create Bundle'}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Combo List */}
      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[0, 1, 2].map((i) => <div key={i} className="h-56 rounded-[14px] sy-skeleton" />)}
        </div>
      ) : combos.length === 0 ? (
        <div className={`${cardCls} p-12 text-center`}>
          <Package size={28} className="mx-auto text-[#D8B28C] mb-2" />
          <p className="font-bold text-[#2B1B15]">No spice combos yet</p>
          <p className="text-xs text-[#806B5E] mt-1">Create your first kitchen spice bundle or family multi-pack.</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {combos.map((c) => {
            const cover = c.images?.[0] || c.image || '/images/products/turmeric-powder.jpg';
            const savings = c.originalPrice > c.comboPrice ? c.originalPrice - c.comboPrice : 0;
            const typeLabel =
              c.type === 'spice-pack'
                ? 'Multi-Pack'
                : c.type === 'color-pack'
                  ? 'Legacy Pack'
                  : 'Spice Bundle';

            return (
              <div key={c._id} className="bg-white border border-[#E8D8C8] rounded-[16px] overflow-hidden flex flex-col">
                <div className="relative h-40 bg-[#F6EFE6]">
                  <img src={cover} alt={c.name} className="w-full h-full object-contain p-2" />
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-[#5B3A2D] text-white text-[10px] font-bold">
                    {typeLabel}
                  </span>
                  {savings > 0 && (
                    <span className="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-[#477A45] text-white text-[10px] font-bold">
                      Save {formatINR(savings)}
                    </span>
                  )}
                </div>
                <div className="p-4 flex-1 flex flex-col">
                  <h3 className="font-bold text-[#2B1B15] text-[15px]">{c.name}</h3>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-lg font-extrabold text-[#5B3A2D]">{formatINR(c.comboPrice)}</span>
                    {c.originalPrice > c.comboPrice && (
                      <span className="text-xs text-[#806B5E] line-through">{formatINR(c.originalPrice)}</span>
                    )}
                  </div>
                  <div className="flex items-center justify-between mt-auto pt-3 border-t border-[#E8D8C8]/70">
                    <span className={`text-[11px] font-bold ${c.isActive !== false ? 'text-[#477A45]' : 'text-[#806B5E]'}`}>
                      {c.isActive !== false ? 'Active' : 'Hidden'}
                    </span>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => openEdit(c)} className="p-1.5 text-[#5B3A2D] hover:bg-[#F6EFE6] rounded-[8px]">
                        <Pencil size={15} />
                      </button>
                      <button type="button" onClick={() => remove(c._id)} className="p-1.5 text-[#B54735] hover:bg-[#B54735]/10 rounded-[8px]">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
