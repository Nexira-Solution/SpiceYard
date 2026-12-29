'use client';

import { useEffect, useState } from 'react';
import { Phone, Mail, MapPin, MessageCircle, Send, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';

const FAQS = [
  { q: 'Are SpiceYard spices 100% pure?', a: 'Yes, our spices are sourced carefully, naturally dried, and packed without added artificial colours or synthetic preservatives.' },
  { q: 'Do you offer Cash on Delivery?', a: 'Yes, Cash on Delivery and secure online payments (UPI, Cards, Net Banking via Razorpay) are supported across eligible pincodes.' },
  { q: 'How long does shipping take?', a: 'Orders are usually dispatched within 24–48 business hours and delivered in 3–7 business days depending on your location.' },
  { q: 'Do you supply in bulk for hotels and retailers?', a: 'Yes! Visit our Bulk Enquiry page or message us on WhatsApp for wholesale pricing and custom pack sizes.' },
];

export default function ContactPage() {
  const [settings, setSettings] = useState(null);
  const [form, setForm] = useState({ contactPerson: '', email: '', phone: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    fetch('/api/admin/settings')
      .then((r) => r.json())
      .then((d) => setSettings(d.settings || null))
      .catch(() => {});
  }, []);

  async function onSubmit(e) {
    e.preventDefault();
    if (!form.contactPerson.trim() || !form.email.trim() || !form.phone.trim()) {
      toast.error('Please fill name, phone and email.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, type: 'contact' }),
      });
      const data = await res.json();
      if (res.ok) {
        setSubmitted(true);
        toast.success('Message sent!');
      } else {
        toast.error(data.error || 'Could not send message.');
      }
    } catch {
      toast.error('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  const inputCls = 'w-full px-3.5 py-2.5 rounded-[10px] bg-[#F6EFE6]/70 border border-[#E8D8C8] focus:border-[#5B3A2D] focus:bg-white outline-none text-sm text-[#2B1B15]';
  const wa = String(settings?.whatsapp || '').replace(/\D/g, '');

  return (
    <div className="bg-[#F6EFE6] min-h-screen py-10 sm:py-16">
      <div className="sy-container max-w-5xl space-y-14">
        <div className="text-center max-w-2xl mx-auto">
          <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#A66A3F]">We&rsquo;re Here to Help</span>
          <h1 className="mt-2 text-[32px] sm:text-[42px] font-bold text-[#2B1B15]">Contact SpiceYard</h1>
          <p className="mt-2 text-sm sm:text-base text-[#705B4F]">Questions about an order, our spices or wholesale partnerships? Drop us a message.</p>
        </div>

        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Contact details */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white rounded-[18px] border border-[#E8D8C8] p-6 space-y-4">
              <div className="flex items-start gap-3">
                <span className="w-10 h-10 rounded-[10px] bg-[#F0E2D2] text-[#5B3A2D] flex items-center justify-center shrink-0"><Phone size={17} /></span>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#A66A3F]">Phone</p>
                  <a href={`tel:${settings?.phone || '9941984000'}`} className="text-sm font-semibold text-[#2B1B15] hover:text-[#5B3A2D]">
                    {settings?.phone || '9941984000'}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="w-10 h-10 rounded-[10px] bg-[#F0E2D2] text-[#5B3A2D] flex items-center justify-center shrink-0"><Mail size={17} /></span>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#A66A3F]">Email</p>
                  <a href={`mailto:${settings?.email || 'pepper.spicetree@gmail.com'}`} className="text-sm font-semibold text-[#2B1B15] hover:text-[#5B3A2D] break-all">
                    {settings?.email || 'pepper.spicetree@gmail.com'}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="w-10 h-10 rounded-[10px] bg-[#F0E2D2] text-[#5B3A2D] flex items-center justify-center shrink-0"><MapPin size={17} /></span>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#A66A3F]">Address</p>
                  <p className="text-sm text-[#705B4F]">{settings?.address || '25 3rd cross street extension Vijaynagar velachery chennai 42'}</p>
                </div>
              </div>
              {wa && (
                <a
                  href={`https://wa.me/${wa}`}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 w-full inline-flex items-center justify-center gap-2 py-3 rounded-[10px] bg-[#477A45] hover:bg-[#3A6638] text-white text-sm font-semibold transition-colors"
                >
                  <MessageCircle size={16} /> Message on WhatsApp
                </a>
              )}
            </div>
          </div>

          {/* Form */}
          <div className="lg:col-span-7 bg-white rounded-[18px] border border-[#E8D8C8] p-6 sm:p-8 shadow-card">
            {submitted ? (
              <div className="py-10 text-center space-y-2">
                <CheckCircle2 size={32} className="mx-auto text-[#477A45]" />
                <h2 className="text-xl font-bold text-[#2B1B15]">Thanks for reaching out!</h2>
                <p className="text-sm text-[#705B4F]">Our team will respond to your message soon.</p>
              </div>
            ) : (
              <form onSubmit={onSubmit} className="space-y-4">
                <h2 className="text-lg font-bold text-[#2B1B15]">Send a Message</h2>
                <div className="grid sm:grid-cols-2 gap-3.5">
                  <input required placeholder="Your Name *" value={form.contactPerson} onChange={(e) => setForm({ ...form, contactPerson: e.target.value })} className={inputCls} />
                  <input required type="tel" placeholder="Phone Number *" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={inputCls} />
                </div>
                <input required type="email" placeholder="Email Address *" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={inputCls} />
                <textarea required rows={5} placeholder="How can we help you?" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className={inputCls} />
                <button type="submit" disabled={submitting} className="w-full btn-primary inline-flex items-center justify-center gap-2 py-3 text-sm disabled:opacity-50">
                  <Send size={15} /> {submitting ? 'Sending…' : 'Send Message'}
                </button>
              </form>
            )}
          </div>
        </div>

        {/* FAQs */}
        <section id="faqs" className="pt-4">
          <h2 className="text-2xl font-bold text-[#2B1B15] text-center mb-6">Frequently Asked Questions</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {FAQS.map((f) => (
              <div key={f.q} className="bg-white rounded-[14px] border border-[#E8D8C8] p-5">
                <h3 className="text-sm font-bold text-[#2B1B15]">{f.q}</h3>
                <p className="text-sm text-[#705B4F] mt-1.5 leading-relaxed">{f.a}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
