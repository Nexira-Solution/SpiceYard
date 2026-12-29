'use client';

import { useEffect, useState } from 'react';
import { Mail, Trash2, Building2, Phone } from 'lucide-react';
import toast from 'react-hot-toast';

const STATUS_OPTS = ['new', 'contacted', 'quoted', 'closed'];

export default function AdminEnquiriesPage() {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState('');

  async function load() {
    setLoading(true);
    try {
      const qs = filterType ? `?type=${filterType}` : '';
      const res = await fetch(`/api/enquiries${qs}`);
      const data = await res.json();
      setEnquiries(data.enquiries || []);
    } catch {
      toast.error('Could not load enquiries');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, [filterType]);

  async function updateStatus(id, status) {
    try {
      const res = await fetch(`/api/enquiries/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        setEnquiries((list) => list.map((e) => (e._id === id ? { ...e, status } : e)));
        toast.success('Status updated');
      }
    } catch {
      toast.error('Failed to update');
    }
  }

  async function remove(id) {
    if (!confirm('Delete this enquiry?')) return;
    try {
      const res = await fetch(`/api/enquiries/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setEnquiries((list) => list.filter((e) => e._id !== id));
        toast.success('Enquiry deleted');
      }
    } catch {
      toast.error('Failed to delete');
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#2B1B15]">Bulk &amp; Contact Enquiries</h1>
          <p className="text-sm text-[#705B4F]">{enquiries.length} enquiries found</p>
        </div>
        <div className="flex gap-2">
          {['', 'bulk', 'contact'].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setFilterType(t)}
              className={`px-3.5 py-2 rounded-[9px] text-xs font-semibold border transition-colors ${
                filterType === t
                  ? 'bg-[#5B3A2D] text-white border-[#5B3A2D]'
                  : 'bg-white text-[#2B1B15] border-[#E8D8C8] hover:bg-[#F0E2D2]'
              }`}
            >
              {t === '' ? 'All' : t === 'bulk' ? 'Bulk' : 'Contact'}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => <div key={i} className="h-28 rounded-[14px] sy-skeleton" />)}
        </div>
      ) : enquiries.length === 0 ? (
        <div className="bg-white rounded-[16px] border border-[#E8D8C8] p-12 text-center">
          <Mail size={28} className="mx-auto text-[#D8B28C] mb-2" />
          <p className="font-semibold text-[#2B1B15]">No enquiries yet</p>
          <p className="text-xs text-[#705B4F] mt-1">Wholesale &amp; contact form submissions will appear here.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {enquiries.map((e) => (
            <div key={e._id} className="bg-white rounded-[16px] border border-[#E8D8C8] p-5 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded-[5px] text-[10px] font-bold uppercase ${
                      e.type === 'bulk' ? 'bg-[#5B3A2D] text-white' : 'bg-[#F0E2D2] text-[#5B3A2D]'
                    }`}>
                      {e.type}
                    </span>
                    <h2 className="text-base font-bold text-[#2B1B15]">{e.contactPerson}</h2>
                    {e.businessName && (
                      <span className="inline-flex items-center gap-1 text-xs text-[#705B4F]">
                        <Building2 size={12} /> {e.businessName}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1 text-xs text-[#705B4F]">
                    <span className="inline-flex items-center gap-1"><Phone size={12} /> {e.phone}</span>
                    <span>{e.email}</span>
                    {e.businessType && <span>· {e.businessType}</span>}
                    <span>· {new Date(e.createdAt).toLocaleDateString('en-IN')}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={e.status}
                    onChange={(ev) => updateStatus(e._id, ev.target.value)}
                    className="px-2.5 py-1.5 rounded-[8px] bg-[#F6EFE6] border border-[#E8D8C8] text-xs font-semibold capitalize outline-none"
                  >
                    {STATUS_OPTS.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                  <button
                    type="button"
                    onClick={() => remove(e._id)}
                    aria-label="Delete enquiry"
                    className="p-2 rounded-[8px] text-[#705B4F] hover:text-[#B54735] hover:bg-[#B54735]/10"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>

              {(e.productRequirements || e.estimatedQuantity) && (
                <div className="grid sm:grid-cols-2 gap-3 text-xs bg-[#F6EFE6] p-3 rounded-[10px] border border-[#E8D8C8]">
                  {e.productRequirements && (
                    <div><strong className="text-[#5B3A2D]">Products:</strong> {e.productRequirements}</div>
                  )}
                  {e.estimatedQuantity && (
                    <div><strong className="text-[#5B3A2D]">Est. Quantity:</strong> {e.estimatedQuantity}</div>
                  )}
                </div>
              )}

              {e.message && <p className="text-sm text-[#2B1B15] leading-relaxed">{e.message}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
