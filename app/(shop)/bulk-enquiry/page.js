'use client';

import { useState, useEffect } from 'react';
import { CheckCircle2, MessageCircle, Send, Building2, Package, Truck } from 'lucide-react';
import toast from 'react-hot-toast';

export default function BulkEnquiryPage() {
  const [form, setForm] = useState({
    businessName: '',
    contactPerson: '',
    phone: '',
    email: '',
    businessType: 'Restaurant / Hotel',
    productRequirements: '',
    estimatedQuantity: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [whatsapp, setWhatsapp] = useState('');

  useEffect(() => {
    fetch('/api/admin/settings')
      .then((r) => r.json())
      .then((d) => {
        if (d.settings?.whatsapp) setWhatsapp(String(d.settings.whatsapp).replace(/\D/g, ''));
      })
      .catch(() => {});
  }, []);

  function update(k, v) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function onSubmit(e) {
    e.preventDefault();
    if (!form.contactPerson.trim() || !form.phone.trim() || !form.email.trim()) {
      toast.error('Please fill name, phone and email.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, type: 'bulk' }),
      });
      const data = await res.json();
      if (res.ok) {
        setSubmitted(true);
        toast.success('Bulk enquiry submitted!');
      } else {
        toast.error(data.error || 'Could not submit enquiry.');
      }
    } catch {
      toast.error('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  const inputCls = 'w-full px-3.5 py-2.5 rounded-[10px] bg-[#F6EFE6]/70 border border-[#E8D8C8] focus:border-[#5B3A2D] focus:bg-white outline-none text-sm text-[#2B1B15] transition-colors';

  const waHref = whatsapp
    ? `https://wa.me/${whatsapp}?text=${encodeURIComponent(
        `Hi SpiceYard Bulk Team,\nBusiness: ${form.businessName || '-'}\nName: ${form.contactPerson || '-'}\nProducts: ${form.productRequirements || '-'}\nQty: ${form.estimatedQuantity || '-'}`
      )}`
    : '';

  return (
    <div className="bg-[#F6EFE6] min-h-screen py-10 sm:py-16">
      <div className="sy-container max-w-5xl">
        <div className="grid lg:grid-cols-12 gap-10 items-start">
          {/* Left copy */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#A66A3F]">
                Wholesale &amp; B2B
              </span>
              <h1 className="mt-2 text-[32px] sm:text-[42px] font-bold text-[#2B1B15] leading-tight">
                Need Spices in Bulk?
              </h1>
              <p className="mt-3 text-sm sm:text-base text-[#705B4F] leading-relaxed">
                Special wholesale pricing, custom pack sizes and consistent harvest quality for hotels, restaurants, caterers, cloud kitchens and retailers.
              </p>
            </div>

            <div className="space-y-3">
              {[
                { icon: Building2, title: 'HoReCa & Retail Supply', desc: 'Tailored quotes for kitchens, cafes and stores.' },
                { icon: Package, title: 'Custom Pack Sizes', desc: 'Available in 500 g, 1 kg, 5 kg and bulk sacks.' },
                { icon: Truck, title: 'Reliable Pan-India Dispatch', desc: 'Prompt scheduling and freshness-sealed packaging.' },
              ].map(({ icon: Icon, title, desc }) => (
                <div key={title} className="flex items-start gap-3.5 p-4 rounded-[14px] bg-white border border-[#E8D8C8]">
                  <span className="w-10 h-10 rounded-[10px] bg-[#F0E2D2] text-[#5B3A2D] flex items-center justify-center shrink-0">
                    <Icon size={18} />
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-[#2B1B15]">{title}</h3>
                    <p className="text-xs text-[#705B4F] mt-0.5">{desc}</p>
                  </div>
                </div>
              ))}
            </div>

            {waHref && (
              <a
                href={waHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-[10px] bg-[#477A45] hover:bg-[#3A6638] text-white text-sm font-semibold transition-colors"
              >
                <MessageCircle size={17} /> Chat on WhatsApp
              </a>
            )}
          </div>

          {/* Right Form */}
          <div className="lg:col-span-7 bg-white rounded-[20px] border border-[#E8D8C8] p-6 sm:p-9 shadow-card">
            {submitted ? (
              <div className="py-12 text-center space-y-3">
                <div className="w-14 h-14 mx-auto rounded-full bg-[#477A45]/12 text-[#477A45] flex items-center justify-center">
                  <CheckCircle2 size={28} />
                </div>
                <h2 className="text-2xl font-bold text-[#2B1B15]">Enquiry Received!</h2>
                <p className="text-sm text-[#705B4F] max-w-sm mx-auto">
                  Thank you, {form.contactPerson}. Our wholesale team will review your requirements and get back to you shortly.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setForm({
                      businessName: '', contactPerson: '', phone: '', email: '',
                      businessType: 'Restaurant / Hotel', productRequirements: '', estimatedQuantity: '', message: '',
                    });
                  }}
                  className="mt-4 btn-outline text-sm"
                >
                  Submit Another Enquiry
                </button>
              </div>
            ) : (
              <form onSubmit={onSubmit} className="space-y-4">
                <h2 className="text-xl font-bold text-[#2B1B15] mb-1">Request a Wholesale Quote</h2>
                <div className="grid sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-[#705B4F] mb-1">Business Name</label>
                    <input value={form.businessName} onChange={(e) => update('businessName', e.target.value)} placeholder="e.g. Spice Route Kitchen" className={inputCls} />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#705B4F] mb-1">Contact Person *</label>
                    <input required value={form.contactPerson} onChange={(e) => update('contactPerson', e.target.value)} placeholder="Your full name" className={inputCls} />
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-[#705B4F] mb-1">Phone Number *</label>
                    <input required type="tel" value={form.phone} onChange={(e) => update('phone', e.target.value)} placeholder="10-digit mobile number" className={inputCls} />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#705B4F] mb-1">Email *</label>
                    <input required type="email" value={form.email} onChange={(e) => update('email', e.target.value)} placeholder="business@example.com" className={inputCls} />
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-[#705B4F] mb-1">Business Type</label>
                    <select value={form.businessType} onChange={(e) => update('businessType', e.target.value)} className={inputCls}>
                      <option>Restaurant / Hotel</option>
                      <option>Retail Store / Supermarket</option>
                      <option>Catering / Cloud Kitchen</option>
                      <option>Distributor / Wholesaler</option>
                      <option>Event / Corporate Gifting</option>
                      <option>Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#705B4F] mb-1">Estimated Quantity</label>
                    <input value={form.estimatedQuantity} onChange={(e) => update('estimatedQuantity', e.target.value)} placeholder="e.g. 25 kg / month" className={inputCls} />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#705B4F] mb-1">Product Requirements</label>
                  <input value={form.productRequirements} onChange={(e) => update('productRequirements', e.target.value)} placeholder="e.g. Turmeric Powder, Red Chilli, Garam Masala" className={inputCls} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#705B4F] mb-1">Message / Packaging Notes</label>
                  <textarea rows={4} value={form.message} onChange={(e) => update('message', e.target.value)} placeholder="Tell us about your preferred pack sizes, delivery city, or schedule..." className={inputCls} />
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full btn-primary inline-flex items-center justify-center gap-2 py-3.5 text-sm disabled:opacity-50"
                >
                  <Send size={15} /> {submitting ? 'Submitting…' : 'Submit Bulk Enquiry'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
