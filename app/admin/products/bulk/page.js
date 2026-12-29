'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Papa from 'papaparse';
import toast from 'react-hot-toast';
import {
  Plus, Trash2, Upload, Loader2, FileSpreadsheet, CheckCircle2, AlertCircle, X,
} from 'lucide-react';
import { uploadFile } from '@/lib/uploadFile';
import { INDIAN_STATES } from '@/lib/indianStates';

const inputCls =
  'w-full h-[42px] px-3 rounded-[9px] bg-white border border-[#E8D8C8] focus:border-[#A66A3F] outline-none text-sm text-[#2B1B15] placeholder:text-[#806B5E]/70';
const labelCls = 'block text-[12px] font-medium text-[#2B1B15] mb-1';
const cardCls = 'bg-white border border-[#E8D8C8] rounded-[14px] p-5 shadow-[0_6px_20px_-14px_rgba(91,58,45,0.18)]';

function emptyProductRow() {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    name: '',
    sku: '',
    images: [],
    imageUrlDraft: '',
    shortDescription: '',
    description: '',
    ingredients: '',
    origin: '',
    processingMethod: '',
    shelfLife: '',
    storageInstructions: '',
    weight: '',
    price: '',
    compareAtPrice: '',
    packSizesText: '100 g:149:100, 250 g:329:100',
    isBestSeller: false,
    isFeatured: false,
    isNewArrival: true,
    isActive: true,
  };
}

// Parses "100 g:149:100, 250 g:329:50" -> [{ size, price, stock }]
function parsePackSizes(text, fallbackPrice = 0) {
  return String(text || '')
    .split(',')
    .map((chunk) => chunk.trim())
    .filter(Boolean)
    .map((chunk) => {
      const [sz, pr, st] = chunk.split(':').map((x) => x.trim());
      return {
        size: sz,
        price: Number(pr) > 0 ? Number(pr) : Number(fallbackPrice) || 0,
        stock: st !== undefined && st !== '' ? Math.max(0, Number(st) || 0) : 100,
      };
    })
    .filter((s) => s.size);
}

export default function BulkAddSpiceProductsPage() {
  const [mode, setMode] = useState('manual'); // 'manual' | 'csv'
  const [categories, setCategories] = useState([]);
  const [category, setCategory] = useState('');
  const [skuPrefix, setSkuPrefix] = useState('SY');
  const [defaultWeight, setDefaultWeight] = useState('100');
  const [defaultDescription, setDefaultDescription] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [shipMode, setShipMode] = useState('off');
  const [freeStates, setFreeStates] = useState([]);
  const [isReadyToShip, setIsReadyToShip] = useState(false);

  const [rows, setRows] = useState([emptyProductRow()]);
  const [uploadingRowId, setUploadingRowId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const csvRef = useRef();

  useEffect(() => {
    fetch('/api/categories?all=1')
      .then((r) => r.json())
      .then((d) => setCategories((d.categories || []).filter((c) => c.isActive !== false)))
      .catch(() => toast.error('Could not load categories'));
  }, []);

  function updateRow(id, field, value) {
    setRows((list) => list.map((r) => (r.id === id ? { ...r, [field]: value } : r)));
  }

  function addRow() {
    setRows((list) => [...list, emptyProductRow()]);
  }

  function removeRow(id) {
    setRows((list) => (list.length > 1 ? list.filter((r) => r.id !== id) : list));
  }

  async function handleRowImageUpload(rowId, filesList) {
    const files = Array.from(filesList || []);
    if (!files.length) return;
    setUploadingRowId(rowId);
    try {
      const urls = [];
      for (const f of files) {
        urls.push(await uploadFile(f, 'products'));
      }
      setRows((list) =>
        list.map((r) => (r.id === rowId ? { ...r, images: [...r.images, ...urls] } : r))
      );
      toast.success(`${urls.length} image${urls.length > 1 ? 's' : ''} uploaded`);
    } catch (err) {
      toast.error(err.message || 'Upload failed');
    } finally {
      setUploadingRowId('');
    }
  }

  function handleCsvFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (res) => {
        const parsed = (res.data || []).map((r) => ({
          ...emptyProductRow(),
          name: r.name || r['Product Name'] || '',
          sku: r.sku || r.SKU || '',
          images: String(r.images || r.image || '').split('|').map((u) => u.trim()).filter(Boolean),
          shortDescription: r.shortDescription || r['Short Description'] || '',
          description: r.description || r.Description || '',
          ingredients: r.ingredients || r.Ingredients || '',
          origin: r.origin || r.Origin || '',
          shelfLife: r.shelfLife || r['Shelf Life'] || '',
          weight: r.weight || r['Packed Weight'] || defaultWeight,
          price: r.price || r.Price || '',
          compareAtPrice: r.compareAtPrice || r['Compare At Price'] || '',
          packSizesText: r.packSizes || r['Pack Sizes'] || `100 g:${r.price || 149}:100`,
          isBestSeller: String(r.isBestSeller || '').toLowerCase() === 'true',
          isFeatured: String(r.isFeatured || '').toLowerCase() === 'true',
          isNewArrival: String(r.isNewArrival || '').toLowerCase() === 'true',
        }));
        if (!parsed.length) {
          toast.error('CSV contained no rows');
          return;
        }
        setRows(parsed);
        setMode('manual');
        toast.success(`Loaded ${parsed.length} products from CSV — review and submit`);
      },
      error: () => toast.error('Could not parse CSV file'),
    });
    e.target.value = '';
  }

  function downloadTemplate() {
    const headers = 'name,sku,images,shortDescription,description,ingredients,origin,shelfLife,weight,price,compareAtPrice,packSizes,isBestSeller,isFeatured,isNewArrival';
    const sample = 'Kashmiri Chilli Powder,SY-POW-010,/images/products/turmeric-powder.jpg,Vibrant low-heat red chilli,Pure sun-dried Kashmiri chillies,100% Kashmiri red chilli,Kashmir,12 months,120,199,249,"100 g:199:100, 250 g:449:100",true,false,true';
    const blob = new Blob([`${headers}\n${sample}\n`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'spiceyard-bulk-template.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  function toggleFreeState(st) {
    setFreeStates((prev) => (prev.includes(st) ? prev.filter((s) => s !== st) : [...prev, st]));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setResult(null);
    if (!category) { toast.error('Please select a category'); return; }

    const products = rows.map((r) => {
      const price = Number(r.price) || 0;
      const sizes = parsePackSizes(r.packSizesText, price);
      return {
        name: r.name.trim(),
        sku: r.sku.trim(),
        images: r.images.filter(Boolean),
        shortDescription: r.shortDescription.trim(),
        description: r.description.trim(),
        ingredients: r.ingredients.trim(),
        origin: r.origin.trim(),
        processingMethod: r.processingMethod.trim(),
        shelfLife: r.shelfLife.trim(),
        storageInstructions: r.storageInstructions.trim(),
        weight: Number(r.weight || defaultWeight || 0),
        price,
        compareAtPrice: Number(r.compareAtPrice) || 0,
        sizes,
        isBestSeller: !!r.isBestSeller,
        isFeatured: !!r.isFeatured,
        isNewArrival: !!r.isNewArrival,
        isActive: r.isActive !== false,
      };
    });

    setSubmitting(true);
    try {
      const res = await fetch('/api/products/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category,
          skuPrefix,
          defaultWeight: Number(defaultWeight) || 0,
          defaultDescription,
          tags: tagsInput.split(',').map((t) => t.trim()).filter(Boolean),
          freeShipping: shipMode === 'all',
          freeShippingStates: shipMode === 'states' ? freeStates : [],
          isReadyToShip,
          products,
        }),
      });
      const data = await res.json();
      setResult(data);
      if (data.createdCount > 0) {
        toast.success(`Created ${data.createdCount} spice product${data.createdCount > 1 ? 's' : ''}`);
      }
      if (data.errors?.length) {
        toast.error(`${data.errors.length} row(s) had errors — see summary below`);
      }
    } catch {
      toast.error('Network error while importing');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-[28px] font-bold text-[#2B1B15]">Bulk Add Spice Products</h1>
          <p className="text-sm text-[#806B5E]">
            Add multiple independent named spice products with their own image galleries, pack sizes, pricing and stock.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={downloadTemplate}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[9px] bg-white hover:bg-[#F0E2D2] border border-[#E8D8C8] text-xs font-bold text-[#5B3A2D]"
          >
            <FileSpreadsheet size={15} /> Download CSV Template
          </button>
          <button
            type="button"
            onClick={() => csvRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[9px] bg-[#F0E2D2] hover:bg-[#D8B28C] border border-[#D8B28C] text-xs font-bold text-[#5B3A2D]"
          >
            <Upload size={15} /> Import CSV
          </button>
          <input ref={csvRef} type="file" accept=".csv,text/csv" className="hidden" onChange={handleCsvFile} />
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Shared Batch Setup */}
        <section className={cardCls}>
          <h2 className="text-[16px] font-bold text-[#5B3A2D] pb-3 mb-4 border-b border-[#E8D8C8]">
            Batch Defaults
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className={labelCls}>Category *</label>
              <select
                required
                className={inputCls}
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="">Select category…</option>
                {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls}>SKU Prefix</label>
              <input className={inputCls} value={skuPrefix} onChange={(e) => setSkuPrefix(e.target.value)} placeholder="e.g. SY-MAS" />
            </div>
            <div>
              <label className={labelCls}>Default Packed Weight (g)</label>
              <input type="number" min="1" className={inputCls} value={defaultWeight} onChange={(e) => setDefaultWeight(e.target.value)} />
            </div>
            <div>
              <label className={labelCls}>Shared Tags</label>
              <input className={inputCls} value={tagsInput} onChange={(e) => setTagsInput(e.target.value)} placeholder="spice, pure, kitchen" />
            </div>
          </div>

          <div className="mt-4">
            <label className={labelCls}>Default Description (used when a row leaves description blank)</label>
            <input className={inputCls} value={defaultDescription} onChange={(e) => setDefaultDescription(e.target.value)} placeholder="Pure, naturally processed spice from Spiceyard." />
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-6">
            <div className="flex flex-wrap gap-4 text-sm text-[#2B1B15]">
              {[
                ['off', 'Normal Shipping'],
                ['all', 'Free All States'],
                ['states', 'Free Selected States'],
              ].map(([val, lbl]) => (
                <label key={val} className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input type="radio" name="bulkShip" checked={shipMode === val} onChange={() => setShipMode(val)} className="accent-[#5B3A2D]" />
                  {lbl}
                </label>
              ))}
            </div>
            <label className="inline-flex items-center gap-2 text-sm text-[#2B1B15] cursor-pointer">
              <input type="checkbox" checked={isReadyToShip} onChange={(e) => setIsReadyToShip(e.target.checked)} className="accent-[#5B3A2D]" />
              Ready to Ship
            </label>
          </div>

          {shipMode === 'states' && (
            <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-1.5 max-h-40 overflow-y-auto p-3 rounded-[10px] border border-[#E8D8C8] bg-[#F6EFE6]">
              {INDIAN_STATES.map((st) => (
                <label key={st} className="flex items-center gap-1.5 text-xs cursor-pointer">
                  <input type="checkbox" checked={freeStates.includes(st)} onChange={() => toggleFreeState(st)} className="accent-[#5B3A2D]" />
                  {st}
                </label>
              ))}
            </div>
          )}
        </section>

        {/* Product Rows */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#5B3A2D]">
              Products to Create ({rows.length})
            </h2>
            <button
              type="button"
              onClick={addRow}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[9px] bg-white hover:bg-[#F0E2D2] border border-[#5B3A2D] text-[#5B3A2D] text-xs font-bold"
            >
              <Plus size={15} /> Add Another Product
            </button>
          </div>

          {rows.map((row, idx) => (
            <div key={row.id} className={cardCls}>
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#E8D8C8]">
                <span className="text-sm font-bold text-[#5B3A2D]">
                  Product #{idx + 1} {row.name ? `— ${row.name}` : ''}
                </span>
                {rows.length > 1 && (
                  <button type="button" onClick={() => removeRow(row.id)} className="text-[#B54735] text-xs font-semibold inline-flex items-center gap-1 hover:underline">
                    <Trash2 size={14} /> Remove
                  </button>
                )}
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                <div>
                  <label className={labelCls}>Product Name *</label>
                  <input required className={inputCls} placeholder="e.g. Turmeric Powder" value={row.name} onChange={(e) => updateRow(row.id, 'name', e.target.value)} />
                </div>
                <div>
                  <label className={labelCls}>SKU (auto if blank)</label>
                  <input className={inputCls} placeholder="e.g. SY-TUR-001" value={row.sku} onChange={(e) => updateRow(row.id, 'sku', e.target.value)} />
                </div>
                <div>
                  <label className={labelCls}>Default Price (₹) *</label>
                  <input required type="number" min="1" className={inputCls} placeholder="149" value={row.price} onChange={(e) => updateRow(row.id, 'price', e.target.value)} />
                </div>
                <div>
                  <label className={labelCls}>Compare-at Price (₹)</label>
                  <input type="number" min="0" className={inputCls} placeholder="199" value={row.compareAtPrice} onChange={(e) => updateRow(row.id, 'compareAtPrice', e.target.value)} />
                </div>

                <div>
                  <label className={labelCls}>Packed Weight (g) *</label>
                  <input type="number" min="1" className={inputCls} placeholder={defaultWeight} value={row.weight} onChange={(e) => updateRow(row.id, 'weight', e.target.value)} />
                </div>
                <div className="sm:col-span-2 lg:col-span-3">
                  <label className={labelCls}>Pack Sizes (`size:price:stock`, comma separated)</label>
                  <input
                    className={inputCls}
                    placeholder="100 g:149:100, 250 g:329:100, 500 g:599:50"
                    value={row.packSizesText}
                    onChange={(e) => updateRow(row.id, 'packSizesText', e.target.value)}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className={labelCls}>Short Description</label>
                  <input className={inputCls} placeholder="One-line summary" value={row.shortDescription} onChange={(e) => updateRow(row.id, 'shortDescription', e.target.value)} />
                </div>
                <div>
                  <label className={labelCls}>Origin</label>
                  <input className={inputCls} placeholder="e.g. Kerala" value={row.origin} onChange={(e) => updateRow(row.id, 'origin', e.target.value)} />
                </div>
                <div>
                  <label className={labelCls}>Shelf Life</label>
                  <input className={inputCls} placeholder="e.g. 12 months" value={row.shelfLife} onChange={(e) => updateRow(row.id, 'shelfLife', e.target.value)} />
                </div>
                <div className="sm:col-span-2 lg:col-span-4">
                  <label className={labelCls}>Ingredients</label>
                  <input className={inputCls} placeholder="e.g. 100% pure black pepper." value={row.ingredients} onChange={(e) => updateRow(row.id, 'ingredients', e.target.value)} />
                </div>
              </div>

              {/* Independent Image Gallery per product */}
              <div className="mt-4 pt-4 border-t border-[#E8D8C8] space-y-2">
                <label className={labelCls}>Product Images * (at least 1)</label>
                <div className="flex flex-wrap items-center gap-2.5">
                  {row.images.map((url, imgIdx) => (
                    <div key={`${url}-${imgIdx}`} className="relative w-16 h-16 rounded-[10px] overflow-hidden border border-[#E8D8C8] bg-[#F6EFE6]">
                      <img src={url} alt="" className="w-full h-full object-contain p-0.5" />
                      <button
                        type="button"
                        onClick={() => updateRow(row.id, 'images', row.images.filter((_, i) => i !== imgIdx))}
                        className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-[#B54735] text-white flex items-center justify-center"
                      >
                        <X size={10} />
                      </button>
                    </div>
                  ))}

                  <label className="w-16 h-16 rounded-[10px] border-2 border-dashed border-[#D8B28C] hover:border-[#5B3A2D] bg-[#F6EFE6] flex flex-col items-center justify-center text-[#5B3A2D] cursor-pointer">
                    {uploadingRowId === row.id ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
                    <span className="text-[9px] font-bold mt-0.5">Upload</span>
                    <input
                      type="file"
                      accept="image/webp,image/jpeg,image/png,image/avif"
                      multiple
                      className="hidden"
                      onChange={(e) => handleRowImageUpload(row.id, e.target.files)}
                    />
                  </label>

                  <div className="flex-1 min-w-[200px] flex gap-2">
                    <input
                      className={inputCls}
                      placeholder="Or paste image URL"
                      value={row.imageUrlDraft}
                      onChange={(e) => updateRow(row.id, 'imageUrlDraft', e.target.value)}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const url = row.imageUrlDraft.trim();
                        if (!url) return;
                        updateRow(row.id, 'images', [...row.images, url]);
                        updateRow(row.id, 'imageUrlDraft', '');
                      }}
                      className="px-3 h-[42px] rounded-[9px] bg-[#F6EFE6] border border-[#D8B28C] text-xs font-bold text-[#5B3A2D]"
                    >
                      Add
                    </button>
                  </div>
                </div>
              </div>

              {/* Row flags */}
              <div className="mt-3 flex flex-wrap gap-4 text-xs font-medium text-[#2B1B15]">
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input type="checkbox" checked={row.isBestSeller} onChange={(e) => updateRow(row.id, 'isBestSeller', e.target.checked)} className="accent-[#5B3A2D]" /> Bestseller
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input type="checkbox" checked={row.isFeatured} onChange={(e) => updateRow(row.id, 'isFeatured', e.target.checked)} className="accent-[#5B3A2D]" /> Featured
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input type="checkbox" checked={row.isNewArrival} onChange={(e) => updateRow(row.id, 'isNewArrival', e.target.checked)} className="accent-[#5B3A2D]" /> New Arrival
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input type="checkbox" checked={row.isActive} onChange={(e) => updateRow(row.id, 'isActive', e.target.checked)} className="accent-[#5B3A2D]" /> Active
                </label>
              </div>
            </div>
          ))}
        </section>

        {/* Submit */}
        <div className="flex items-center justify-end gap-3">
          <Link href="/admin/products" className="px-5 py-3 rounded-[10px] bg-white border border-[#E8D8C8] text-sm font-semibold text-[#2B1B15]">
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting || uploadingRowId !== ''}
            className="px-7 py-3 rounded-[10px] bg-[#5B3A2D] hover:bg-[#452A20] text-white text-sm font-bold disabled:opacity-50"
          >
            {submitting ? 'Creating Products…' : `Create ${rows.length} Spice Product${rows.length > 1 ? 's' : ''}`}
          </button>
        </div>
      </form>

      {/* Results Summary */}
      {result && (
        <div className={cardCls}>
          <h3 className="text-sm font-bold text-[#2B1B15] mb-3">Import Summary</h3>
          {result.created?.length > 0 && (
            <div className="mb-3 space-y-1">
              {result.created.map((c) => (
                <p key={c.id} className="text-xs text-[#477A45] flex items-center gap-1.5 font-medium">
                  <CheckCircle2 size={14} /> Created: {c.name} ({c.sku})
                </p>
              ))}
            </div>
          )}
          {result.errors?.length > 0 && (
            <div className="space-y-1">
              {result.errors.map((err, i) => (
                <p key={i} className="text-xs text-[#B54735] flex items-center gap-1.5 font-medium">
                  <AlertCircle size={14} /> {err.name}: {err.error}
                </p>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
