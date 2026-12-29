'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import toast from 'react-hot-toast';
import { Lock } from 'lucide-react';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        router.push('/admin');
        router.refresh();
      } else {
        toast.error(data.error || 'Login failed');
      }
    } catch {
      toast.error('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F6EFE6] flex items-center justify-center px-4 py-12">
      <form
        onSubmit={submit}
        className="w-full max-w-[400px] bg-white rounded-[20px] border border-[#E8D8C8] p-8 shadow-[0_20px_50px_-20px_rgba(91,58,45,0.22)]"
      >
        <div className="text-center mb-7">
          <div className="relative h-16 w-44 mx-auto mb-3">
            <Image src="/logo.png?v=spiceyard" alt="Spiceyard" fill sizes="176px" className="object-contain" priority />
          </div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A66A3F]">Admin Console</p>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#705B4F] mb-1">Admin Email</label>
            <input
              type="email"
              required
              autoComplete="username"
              placeholder="admin@spiceyard.in"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-[10px] bg-[#F6EFE6]/70 border border-[#E8D8C8] focus:border-[#5B3A2D] focus:bg-white outline-none text-sm text-[#2B1B15]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#705B4F] mb-1">Password</label>
            <input
              type="password"
              required
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-[10px] bg-[#F6EFE6]/70 border border-[#E8D8C8] focus:border-[#5B3A2D] focus:bg-white outline-none text-sm text-[#2B1B15]"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="mt-6 w-full py-3 rounded-[10px] bg-[#5B3A2D] hover:bg-[#452A20] text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
        >
          <Lock size={15} /> {loading ? 'Signing in…' : 'Sign In'}
        </button>
      </form>
    </div>
  );
}
