'use client';

import { useState } from 'react';
import { Mail, CheckCircle2, AlertCircle, ArrowRight } from 'lucide-react';

export default function NewsletterSection() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null); // { type: 'success' | 'error', text }

  async function onSubmit(e) {
    e.preventDefault();
    const clean = email.trim();
    if (!/^\S+@\S+\.\S+$/.test(clean)) {
      setStatus({ type: 'error', text: 'Please enter a valid email address.' });
      return;
    }

    setLoading(true);
    setStatus(null);
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: clean, source: 'homepage' }),
      });
      const data = await res.json();
      if (res.ok) {
        setStatus({ type: 'success', text: data.message || 'Subscribed! Welcome to SpiceYard.' });
        setEmail('');
      } else {
        setStatus({ type: 'error', text: data.error || 'Could not subscribe right now.' });
      }
    } catch {
      setStatus({ type: 'error', text: 'Network error. Please try again.' });
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="py-14 sm:py-20 bg-[#F6EFE6] border-t border-[#E8D8C8]">
      <div className="sy-container">
        <div className="max-w-2xl mx-auto text-center">
          <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#F0E2D2] border border-[#E8D8C8] text-[#5B3A2D] mb-4">
            <Mail size={20} />
          </span>
          <h2 className="text-[26px] sm:text-[34px] font-bold tracking-tight text-[#2B1B15]">
            A Pinch of Goodness in Your Inbox
          </h2>
          <p className="mt-2.5 text-sm sm:text-base text-[#705B4F]">
            Get seasonal harvest updates, authentic Indian recipes and exclusive SpiceYard offers.
          </p>

          <form onSubmit={onSubmit} className="mt-6 sm:mt-7 flex flex-row gap-2 sm:gap-3 max-w-lg mx-auto" noValidate>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              aria-label="Email address"
              className="flex-1 min-w-0 px-3.5 sm:px-4 py-3 sm:py-3.5 rounded-[10px] bg-white border border-[#E8D8C8] focus:border-[#5B3A2D] outline-none text-xs sm:text-sm text-[#2B1B15] placeholder:text-[#705B4F]"
            />
            <button
              type="submit"
              disabled={loading}
              className="px-4 sm:px-6 py-3 sm:py-3.5 rounded-[10px] bg-[#5B3A2D] hover:bg-[#452A20] text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 sm:gap-2 transition-colors disabled:opacity-60 shrink-0 whitespace-nowrap"
            >
              {loading ? 'Saving…' : (
                <>Subscribe <ArrowRight size={14} /></>
              )}
            </button>
          </form>

          {status && (
            <div
              role="status"
              className={`mt-4 inline-flex items-center gap-2 text-sm font-medium px-4 py-2 rounded-full ${
                status.type === 'success'
                  ? 'bg-[#477A45]/10 text-[#477A45]'
                  : 'bg-[#B54735]/10 text-[#B54735]'
              }`}
            >
              {status.type === 'success' ? <CheckCircle2 size={15} /> : <AlertCircle size={15} />}
              {status.text}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
