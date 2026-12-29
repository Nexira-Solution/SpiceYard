'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from 'recharts';
import {
  IndianRupee, ShoppingCart, Package, AlertTriangle, Plus, ArrowRight, Mail,
} from 'lucide-react';
import { formatINR } from '@/lib/utils';

function StatCard({ icon: Icon, label, value, sub, tone = 'default' }) {
  const toneCls =
    tone === 'warn'
      ? 'bg-[#D99A32]/12 text-[#9A6A16]'
      : tone === 'success'
        ? 'bg-[#477A45]/12 text-[#477A45]'
        : 'bg-[#F0E2D2] text-[#5B3A2D]';

  return (
    <div className="bg-white rounded-[16px] border border-[#E8D8C8] p-5 flex items-start justify-between gap-3">
      <div>
        <p className="text-xs font-semibold text-[#705B4F] uppercase tracking-wider">{label}</p>
        <p className="text-2xl sm:text-[28px] font-bold text-[#2B1B15] mt-1.5 leading-none">{value}</p>
        {sub && <p className="text-xs text-[#705B4F] mt-2">{sub}</p>}
      </div>
      <span className={`w-10 h-10 rounded-[10px] flex items-center justify-center shrink-0 ${toneCls}`}>
        <Icon size={19} />
      </span>
    </div>
  );
}

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/dashboard')
      .then(async (r) => {
        if (!r.ok) {
          const b = await r.json().catch(() => ({}));
          throw new Error(b.error || `HTTP ${r.status}`);
        }
        return r.json();
      })
      .then(setData)
      .catch((e) => setError(e.message || 'Could not load dashboard'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[0, 1, 2, 3].map((i) => <div key={i} className="h-28 rounded-[16px] sy-skeleton" />)}
        </div>
        <div className="h-80 rounded-[16px] sy-skeleton" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-[16px] border border-[#B54735] p-6">
        <p className="font-bold text-[#B54735]">Could not load dashboard</p>
        <p className="text-sm text-[#705B4F] mt-1">{error}</p>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="space-y-6">
      {/* Header + Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-[28px] font-bold text-[#2B1B15]">SpiceYard Dashboard</h1>
          <p className="text-sm text-[#705B4F]">Live sales, stock alerts and store performance.</p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/admin/products/new"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-[10px] bg-[#5B3A2D] hover:bg-[#452A20] text-white text-xs sm:text-sm font-semibold transition-colors"
          >
            <Plus size={16} /> Add Product
          </Link>
          <Link
            href="/admin/enquiries"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-[10px] bg-white hover:bg-[#F0E2D2] text-[#2B1B15] border border-[#E8D8C8] text-xs sm:text-sm font-semibold transition-colors"
          >
            <Mail size={15} /> Bulk Enquiries
          </Link>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={IndianRupee}
          label="Today's Sales"
          value={formatINR(data.today?.sales ?? 0)}
          sub={`${data.today?.orders ?? 0} orders today`}
          tone="success"
        />
        <StatCard
          icon={IndianRupee}
          label="Weekly Revenue"
          value={formatINR(data.week?.sales ?? 0)}
          sub={`${data.week?.orders ?? 0} orders this week`}
        />
        <StatCard
          icon={IndianRupee}
          label="Monthly Revenue"
          value={formatINR(data.month?.sales ?? 0)}
          sub={`${data.month?.orders ?? 0} orders this month`}
        />
        <StatCard
          icon={ShoppingCart}
          label="Pending Orders"
          value={data.pendingOrders ?? 0}
          sub="Awaiting fulfilment"
          tone={data.pendingOrders > 0 ? 'warn' : 'default'}
        />
      </div>

      {/* 14-day revenue chart */}
      <section className="bg-white rounded-[16px] border border-[#E8D8C8] p-5 sm:p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-base font-bold text-[#2B1B15]">Revenue Trend (Last 14 Days)</h2>
          <Link href="/admin/reports" className="text-xs font-semibold text-[#5B3A2D] hover:underline inline-flex items-center gap-1">
            Full Reports <ArrowRight size={13} />
          </Link>
        </div>

        {data.trend?.length ? (
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={data.trend} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
              <defs>
                <linearGradient id="sySalesGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#5B3A2D" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#5B3A2D" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E8D8C8" vertical={false} />
              <XAxis dataKey="date" fontSize={12} tickLine={false} axisLine={{ stroke: '#E8D8C8' }} tick={{ fill: '#705B4F' }} />
              <YAxis fontSize={12} tickLine={false} axisLine={false} tick={{ fill: '#705B4F' }} />
              <Tooltip
                formatter={(v) => formatINR(v)}
                contentStyle={{
                  background: '#FFFFFF',
                  border: '1px solid #E8D8C8',
                  borderRadius: '10px',
                  fontSize: '12px',
                  color: '#2B1B15',
                }}
              />
              <Area
                type="monotone"
                dataKey="sales"
                stroke="#5B3A2D"
                strokeWidth={2.5}
                fill="url(#sySalesGrad)"
                activeDot={{ r: 5, fill: '#A66A3F', stroke: '#FFFFFF', strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-sm text-[#705B4F] py-12 text-center">No sales trend data yet.</p>
        )}
      </section>

      {/* Bottom panels */}
      <div className="grid lg:grid-cols-2 gap-5">
        <section className="bg-white rounded-[16px] border border-[#E8D8C8] p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="flex items-center gap-2 text-base font-bold text-[#2B1B15]">
              <Package size={17} className="text-[#A66A3F]" /> Top Selling Spices
            </h2>
            <Link href="/admin/products" className="text-xs font-semibold text-[#5B3A2D] hover:underline">Manage</Link>
          </div>
          {data.topProducts?.length ? (
            <ul className="divide-y divide-[#E8D8C8]/70">
              {data.topProducts.map((p) => (
                <li key={p._id} className="py-3 flex items-center justify-between text-sm">
                  <span className="font-medium text-[#2B1B15] truncate pr-3">{p.name}</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#F0E2D2] text-[#5B3A2D] text-xs font-bold shrink-0">
                    {p.soldCount} sold
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-[#705B4F]">No product sales recorded yet.</p>
          )}
        </section>

        <section className="bg-white rounded-[16px] border border-[#E8D8C8] p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="flex items-center gap-2 text-base font-bold text-[#2B1B15]">
              <AlertTriangle size={17} className={data.lowStock?.length ? 'text-[#B54735]' : 'text-[#477A45]'} /> Low Stock Alerts
            </h2>
            <Link href="/admin/inventory" className="text-xs font-semibold text-[#5B3A2D] hover:underline">Update Stock</Link>
          </div>
          {!data.lowStock?.length ? (
            <p className="text-sm text-[#477A45] font-medium">All spices are well stocked.</p>
          ) : (
            <ul className="divide-y divide-[#E8D8C8]/70">
              {data.lowStock.map((p) => (
                <li key={p._id} className="py-3 flex items-center justify-between text-sm">
                  <span className="font-medium text-[#2B1B15]">{p.name}</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#B54735]/10 text-[#B54735] text-xs font-bold">
                    Low Stock
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
