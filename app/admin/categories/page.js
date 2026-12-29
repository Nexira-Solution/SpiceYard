'use client';

import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import {
  Plus, Trash2, Pencil, X, Upload, Loader2, ArrowUp, ArrowDown,
  CornerDownRight, Eye, EyeOff,
} from 'lucide-react';
import { uploadFile } from '@/lib/uploadFile';

const emptyForm = {
  name: '',
  slug: '',
  image: '',
  description: '',
  parent: '',
  sortOrder: 0,
  isActive: true,
  seoTitle: '',
  seoDescription: '',
};

const inputCls =
  'w-full h-[44px] px-3.5 rounded-[9px] bg-white border border-[#E8D8C8] focus:border-[#A66A3F] outline-none text-sm text-[#2B1B15] placeholder:text-[#806B5E]/70 transition-colors';
const textareaCls =
  'w-full px-3.5 py-2.5 rounded-[9px] bg-white border border-[#E8D8C8] focus:border-[#A66A3F] outline-none text-sm text-[#2B1B15] placeholder:text-[#806B5E]/70 transition-colors';
const labelCls = 'block text-[13px] font-medium text-[#2B1B15] mb-1.5';

function parentIdOf(c) {
  if (!c.parent) return null;
  return typeof c.parent === 'object' ? c.parent._id : c.parent;
}

function CategoryRow({
  category,
  indent,
  onMoveUp,
  onMoveDown,
  disableUp,
  disableDown,
  onEdit,
  onDelete,
  onToggleActive,
  onAddSub,
}) {
  return (
    <div
      className={`bg-white border border-[#E8D8C8] hover:border-[#D8B28C] rounded-[14px] p-4 flex items-center gap-3.5 transition-colors ${
        indent ? 'ml-8 sm:ml-12 bg-[#FFFDF9]' : ''
      } ${category.isActive === false ? 'opacity-65' : ''}`}
    >
      {/* Reorder */}
      <div className="flex flex-col shrink-0">
        <button
          type="button"
          onClick={onMoveUp}
          disabled={disableUp}
          aria-label="Move up"
          className="p-0.5 text-[#806B5E] hover:text-[#5B3A2D] disabled:opacity-25"
        >
          <ArrowUp size={14} />
        </button>
        <button
          type="button"
          onClick={onMoveDown}
          disabled={disableDown}
          aria-label="Move down"
          className="p-0.5 text-[#806B5E] hover:text-[#5B3A2D] disabled:opacity-25"
        >
          <ArrowDown size={14} />
        </button>
      </div>

      {indent && <CornerDownRight size={16} className="text-[#D8B28C] shrink-0" />}

      {/* Image */}
      <div className="w-12 h-12 rounded-[10px] bg-[#F6EFE6] border border-[#E8D8C8] overflow-hidden shrink-0">
        {category.image && (
          <img src={category.image} alt={category.name} className="w-full h-full object-contain p-0.5" />
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center flex-wrap gap-2">
          <p className="font-bold text-[15px] text-[#2B1B15] truncate">{category.name}</p>
          <span
            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
              category.isActive !== false
                ? 'bg-[#477A45]/12 text-[#477A45]'
                : 'bg-[#806B5E]/15 text-[#806B5E]'
            }`}
          >
            {category.isActive !== false ? 'Active' : 'Hidden'}
          </span>
        </div>
        <p className="text-xs text-[#806B5E] truncate mt-0.5">
          /{category.slug} · {category.productCount ?? 0} product{(category.productCount ?? 0) === 1 ? '' : 's'} · Order {category.sortOrder ?? 0}
        </p>
        {category.description && (
          <p className="text-xs text-[#705B4F] line-clamp-1 mt-0.5">{category.description}</p>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1.5 shrink-0">
        {onAddSub && (
          <button
            type="button"
            onClick={onAddSub}
            title="Add subcategory"
            className="p-2 rounded-[8px] text-[#5B3A2D] hover:bg-[#F6EFE6] transition-colors"
          >
            <Plus size={16} />
          </button>
        )}
        <button
          type="button"
          onClick={onToggleActive}
          title={category.isActive !== false ? 'Hide category' : 'Activate category'}
          className="p-2 rounded-[8px] text-[#5B3A2D] hover:bg-[#F6EFE6] transition-colors"
        >
          {category.isActive !== false ? <Eye size={16} /> : <EyeOff size={16} />}
        </button>
        <button
          type="button"
          onClick={onEdit}
          title="Edit category"
          className="p-2 rounded-[8px] text-[#5B3A2D] hover:bg-[#F6EFE6] transition-colors"
        >
          <Pencil size={16} />
        </button>
        <button
          type="button"
          onClick={onDelete}
          title="Delete category"
          className="p-2 rounded-[8px] text-[#B54735] hover:bg-[#B54735]/10 transition-colors"
        >
          <Trash2 size={16} />
        </button>
      </div>
    </div>
  );
}

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [reordering, setReordering] = useState(false);
  const [saving, setSaving] = useState(false);
  const fileRef = useRef();

  async function load() {
    setLoading(true);
    try {
      const res = await fetch('/api/categories?all=1', { cache: 'no-store' });
      const data = await res.json();
      setCategories(data.categories || []);
    } catch {
      toast.error('Failed to load categories');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  const topLevel = categories.filter((c) => !parentIdOf(c));
  const childrenOf = (id) => categories.filter((c) => parentIdOf(c) === id);

  function startNew() {
    setEditingId(null);
    const maxOrder = topLevel.reduce((m, c) => Math.max(m, c.sortOrder ?? 0), 0);
    setForm({ ...emptyForm, sortOrder: maxOrder + 1 });
    setShowForm(true);
  }

  function startNewSub(parentId) {
    setEditingId(null);
    const siblings = childrenOf(parentId);
    const maxOrder = siblings.reduce((m, c) => Math.max(m, c.sortOrder ?? 0), 0);
    setForm({ ...emptyForm, parent: parentId, sortOrder: maxOrder + 1 });
    setShowForm(true);
  }

  function startEdit(c) {
    setEditingId(c._id);
    setForm({
      name: c.name || '',
      slug: c.slug || '',
      image: c.image || '',
      description: c.description || '',
      parent: parentIdOf(c) || '',
      sortOrder: c.sortOrder ?? 0,
      isActive: c.isActive !== false,
      seoTitle: c.seoTitle || '',
      seoDescription: c.seoDescription || '',
    });
    setShowForm(true);
  }

  async function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadFile(file, 'categories');
      setForm((f) => ({ ...f, image: url }));
      toast.success('Category image uploaded');
    } catch (err) {
      toast.error(err.message || 'Upload failed');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  async function submit(e) {
    e.preventDefault();
    if (!form.name.trim()) { toast.error('Category name is required'); return; }
    if (form.parent && form.parent === editingId) {
      toast.error('A category cannot be its own parent');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        slug: form.slug.trim() || undefined,
        image: form.image || '',
        description: form.description || '',
        parent: form.parent || null,
        sortOrder: Number(form.sortOrder) || 0,
        isActive: !!form.isActive,
        seoTitle: form.seoTitle || '',
        seoDescription: form.seoDescription || '',
        // Keep compatibility defaults for existing validation
        hasSizes: true,
        sizes: ['50 g', '100 g', '250 g', '500 g', '1 kg'],
      };
      const url = editingId ? `/api/categories/${editingId}` : '/api/categories';
      const method = editingId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success(editingId ? 'Category updated' : 'Category created');
        setShowForm(false);
        setEditingId(null);
        load();
      } else {
        toast.error(data.error || 'Could not save category');
      }
    } catch {
      toast.error('Network error');
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(c) {
    const res = await fetch(`/api/categories/${c._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive: c.isActive === false }),
    });
    if (res.ok) {
      toast.success(c.isActive === false ? 'Category activated' : 'Category hidden');
      load();
    } else toast.error('Could not update status');
  }

  async function remove(id) {
    if (childrenOf(id).length > 0) {
      toast.error('Delete or reassign subcategories first');
      return;
    }
    if (!confirm('Delete this category? Products inside it will keep their existing record.')) return;
    const res = await fetch(`/api/categories/${id}`, { method: 'DELETE' });
    if (res.ok) {
      toast.success('Category deleted');
      load();
    } else toast.error('Failed to delete category');
  }

  async function move(list, index, direction) {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= list.length) return;
    const reordered = [...list];
    [reordered[index], reordered[targetIndex]] = [reordered[targetIndex], reordered[index]];

    setReordering(true);
    try {
      await Promise.all(
        reordered.map((c, i) =>
          c.sortOrder === i + 1
            ? Promise.resolve()
            : fetch(`/api/categories/${c._id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ sortOrder: i + 1 }),
              })
        )
      );
      await load();
    } catch {
      toast.error('Failed to reorder');
    } finally {
      setReordering(false);
    }
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-[28px] font-bold text-[#2B1B15]">Product Categories</h1>
          <p className="text-sm text-[#806B5E]">
            Organize spice collections, subcategories, imagery and storefront display order.
          </p>
        </div>
        <button
          type="button"
          onClick={startNew}
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-[10px] bg-[#5B3A2D] hover:bg-[#452A20] text-white text-sm font-bold transition-colors"
        >
          <Plus size={16} /> Add Category
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={submit}
          className="bg-white border border-[#E8D8C8] rounded-[14px] p-5 sm:p-6 shadow-[0_10px_28px_-16px_rgba(91,58,45,0.2)] space-y-4"
        >
          <div className="flex items-center justify-between pb-3 border-b border-[#E8D8C8]">
            <h2 className="text-[16px] font-bold text-[#5B3A2D]">
              {editingId ? 'Edit Category' : 'Add New Category'}
            </h2>
            <button type="button" onClick={() => setShowForm(false)} className="text-[#806B5E] hover:text-[#2B1B15]">
              <X size={18} />
            </button>
          </div>

          {/* Image Upload */}
          <div className="flex flex-wrap items-center gap-4">
            <div className="w-20 h-20 rounded-[12px] bg-[#F6EFE6] border-2 border-dashed border-[#D8B28C] overflow-hidden shrink-0 flex items-center justify-center">
              {form.image ? (
                <img src={form.image} alt="Category preview" className="w-full h-full object-contain p-1" />
              ) : (
                <Upload size={20} className="text-[#A66A3F]" />
              )}
            </div>
            <div className="flex-1 min-w-[220px] space-y-2">
              <div className="flex gap-2">
                <input
                  className={inputCls}
                  placeholder="Paste image URL or click Upload"
                  value={form.image}
                  onChange={(e) => setForm({ ...form, image: e.target.value })}
                />
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => fileRef.current?.click()}
                  className="shrink-0 inline-flex items-center gap-1.5 px-4 h-[44px] rounded-[9px] bg-[#F6EFE6] hover:bg-[#F0E2D2] border border-[#D8B28C] text-[#5B3A2D] text-xs font-bold disabled:opacity-50"
                >
                  {uploading ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
                  {uploading ? 'Uploading…' : 'Upload'}
                </button>
              </div>
              <p className="text-[11.5px] text-[#806B5E]">Displayed on homepage category cards and category headers.</p>
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="image/webp,image/jpeg,image/png,image/avif"
              className="hidden"
              onChange={handleFileChange}
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Category Name *</label>
              <input
                required
                className={inputCls}
                placeholder="e.g. Whole Spices"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>Category Slug</label>
              <input
                className={inputCls}
                placeholder="Auto-generated if left blank"
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>Parent Category (optional)</label>
              <select
                className={inputCls}
                value={form.parent}
                onChange={(e) => setForm({ ...form, parent: e.target.value })}
              >
                <option value="">— Main Category (Top Level) —</option>
                {topLevel
                  .filter((c) => c._id !== editingId)
                  .map((c) => (
                    <option key={c._id} value={c._id}>{c.name}</option>
                  ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Display Order</label>
              <input
                type="number"
                className={inputCls}
                value={form.sortOrder}
                onChange={(e) => setForm({ ...form, sortOrder: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className={labelCls}>Category Description</label>
            <textarea
              rows={2}
              className={textareaCls}
              placeholder="Short introduction shown on this category page."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>SEO Title (optional)</label>
              <input
                className={inputCls}
                placeholder="e.g. Whole Spices | Spiceyard"
                value={form.seoTitle}
                onChange={(e) => setForm({ ...form, seoTitle: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>SEO Description (optional)</label>
              <input
                className={inputCls}
                placeholder="Search snippet for this category."
                value={form.seoDescription}
                onChange={(e) => setForm({ ...form, seoDescription: e.target.value })}
              />
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-sm font-medium text-[#2B1B15] cursor-pointer">
            <input
              type="checkbox"
              checked={!!form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              className="accent-[#5B3A2D] w-4 h-4"
            />
            Active (visible on storefront)
          </label>

          <div className="flex justify-end gap-3 pt-2 border-t border-[#E8D8C8]">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2.5 rounded-[9px] bg-white border border-[#E8D8C8] text-sm font-semibold text-[#2B1B15]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || uploading}
              className="px-6 py-2.5 rounded-[9px] bg-[#5B3A2D] hover:bg-[#452A20] text-white text-sm font-bold disabled:opacity-50"
            >
              {saving ? 'Saving…' : editingId ? 'Update Category' : 'Create Category'}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="space-y-3">
          {[0, 1, 2, 3].map((i) => <div key={i} className="h-20 rounded-[14px] sy-skeleton" />)}
        </div>
      ) : (
        <div className="space-y-2.5">
          {topLevel.map((c, cIdx) => {
            const children = childrenOf(c._id);
            return (
              <div key={c._id} className="space-y-2">
                <CategoryRow
                  category={c}
                  onMoveUp={() => move(topLevel, cIdx, 'up')}
                  onMoveDown={() => move(topLevel, cIdx, 'down')}
                  disableUp={cIdx === 0 || reordering}
                  disableDown={cIdx === topLevel.length - 1 || reordering}
                  onEdit={() => startEdit(c)}
                  onDelete={() => remove(c._id)}
                  onToggleActive={() => toggleActive(c)}
                  onAddSub={() => startNewSub(c._id)}
                />
                {children.map((child, i) => (
                  <CategoryRow
                    key={child._id}
                    category={child}
                    indent
                    onMoveUp={() => move(children, i, 'up')}
                    onMoveDown={() => move(children, i, 'down')}
                    disableUp={i === 0 || reordering}
                    disableDown={i === children.length - 1 || reordering}
                    onEdit={() => startEdit(child)}
                    onDelete={() => remove(child._id)}
                    onToggleActive={() => toggleActive(child)}
                  />
                ))}
              </div>
            );
          })}
          {categories.length === 0 && (
            <div className="bg-white border border-[#E8D8C8] rounded-[14px] p-12 text-center text-sm text-[#806B5E]">
              No categories yet. Click &ldquo;Add Category&rdquo; to create your first spice category.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
