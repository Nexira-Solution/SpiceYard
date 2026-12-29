'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Trash2, Plus, Truck, ShieldCheck, Store, Search, Megaphone, LayoutList } from 'lucide-react';
import { INDIAN_STATES } from '@/lib/indianStates';
import { calculateShipping } from '@/lib/shipping';

const OTHER_RATES = [80, 150, 190, 230, 260, 300, 340, 370, 410, 440];
const EXTRA_PER_KG = 40;
const DEFAULT_TRUST = ['100% Natural', 'No Added Preservatives', 'Farm to Kitchen', 'Premium Quality'];
const DEFAULT_FOOTER = {
  description: 'Handpicked, sun-dried and naturally processed spices and masalas crafted for richer, fresher, more authentic meals every day.',
  bottomText: 'Crafted with care for pure Indian spices',
  paymentBadges: ['UPI', 'Cards', 'Net Banking'],
  aboutTitle: 'About Spiceyard',
  aboutLinks: [
    { label: 'Our Story', href: '/about' },
    { label: 'Contact', href: '/contact' },
    { label: 'Bulk Enquiry', href: '/bulk-enquiry' },
    { label: 'Track Order', href: '/track-order' },
  ],
  shopTitle: 'Shop',
  supportTitle: 'Customer Support',
  supportLinks: [
    { label: 'Shipping Policy', href: '/shipping-policy' },
    { label: 'Returns Policy', href: '/returns-policy' },
    { label: 'Privacy Policy', href: '/privacy-policy' },
    { label: 'Terms & Conditions', href: '/terms-and-conditions' },
    { label: 'FAQs', href: '/contact#faqs' },
  ],
  contactTitle: 'Get In Touch',
};

const inputCls =
  'w-full h-[42px] px-3.5 rounded-[9px] bg-white border border-[#E8D8C8] focus:border-[#A66A3F] outline-none text-sm text-[#2B1B15] placeholder:text-[#806B5E]/70 mt-1';
const cardCls =
  'bg-white border border-[#E8D8C8] rounded-[14px] p-5 sm:p-6 shadow-[0_6px_20px_-14px_rgba(91,58,45,0.18)] space-y-4';

const numOrNull = (v) => (v === '' || v == null ? null : Number(v));
const isIncomplete = (slabs) => (slabs || []).some((v) => v === null || v === undefined || v < 0);

function withStartingRates(s) {
  const stateShipping = (s.stateShipping || []).map((r) => ({ ...r, enabled: r.enabled !== false }));
  if (s.weightSlabs?.length) {
    return { ...s, stateShipping, prefilled: false };
  }
  return {
    ...s,
    weightSlabs: OTHER_RATES,
    extraPerKg: EXTRA_PER_KG,
    stateShipping,
    prefilled: true,
  };
}

function Section({ icon: Icon, title, hint, children }) {
  return (
    <section className={cardCls}>
      <div className="pb-3 border-b border-[#E8D8C8]">
        <h2 className="text-[16px] font-bold text-[#5B3A2D] flex items-center gap-2">
          {Icon && <Icon size={17} className="text-[#A66A3F]" />}
          {title}
        </h2>
        {hint && <p className="text-xs text-[#806B5E] mt-1">{hint}</p>}
      </div>
      {children}
    </section>
  );
}

function Field({ label, hint, children }) {
  return (
    <label className="block">
      <span className="text-[13px] font-medium text-[#2B1B15]">{label}</span>
      {children}
      {hint && <span className="block text-[11.5px] text-[#806B5E] mt-1">{hint}</span>}
    </label>
  );
}

function RateChart({ slabs, extraPerKg, onSlabs, onExtra }) {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5">
        {slabs.map((price, i) => (
          <label key={i} className="flex items-center justify-between gap-3 text-sm text-[#2B1B15] bg-[#F6EFE6]/60 px-3 py-2 rounded-[9px] border border-[#E8D8C8]">
            <span className="whitespace-nowrap font-medium">{i} to {i + 1} kg</span>
            <span className="flex items-center gap-1.5 font-bold text-[#5B3A2D]">
              ₹
              <input
                type="number"
                min="0"
                inputMode="numeric"
                className="w-24 h-9 bg-white border border-[#D8B28C] rounded-[7px] px-2.5 text-sm text-[#2B1B15] outline-none focus:border-[#5B3A2D]"
                value={price ?? ''}
                onChange={(e) => onSlabs(slabs.map((p, j) => (j === i ? numOrNull(e.target.value) : p)))}
              />
            </span>
          </label>
        ))}
      </div>

      <div className="flex flex-wrap gap-4 text-xs font-bold">
        <button
          type="button"
          className="text-[#5B3A2D] hover:underline inline-flex items-center gap-1"
          onClick={() => onSlabs([...slabs, null])}
        >
          <Plus size={14} /> Add {slabs.length} to {slabs.length + 1} kg slab
        </button>
        {slabs.length > 1 && (
          <button
            type="button"
            className="text-[#B54735] hover:underline"
            onClick={() => onSlabs(slabs.slice(0, -1))}
          >
            Remove last slab
          </button>
        )}
      </div>

      <label className="flex flex-wrap items-center gap-2 text-sm text-[#2B1B15] border-t border-[#E8D8C8] pt-3">
        Above {slabs.length} kg, add ₹
        <input
          type="number"
          min="0"
          inputMode="numeric"
          className="w-20 h-9 border border-[#D8B28C] rounded-[7px] px-2.5 text-sm outline-none focus:border-[#5B3A2D]"
          value={extraPerKg ?? ''}
          onChange={(e) => onExtra(numOrNull(e.target.value))}
        />
        per extra kg
      </label>
    </div>
  );
}

export default function AdminSettingsPage() {
  const [form, setForm] = useState(null);
  const [stateToAdd, setStateToAdd] = useState('');
  const [testState, setTestState] = useState('Tamil Nadu');
  const [testKg, setTestKg] = useState('1');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch('/api/admin/settings', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) =>
        setForm(
          withStartingRates({
            ...d.settings,
            codEnabled: d.settings.codEnabled === true,
            trustFeatures:
              Array.isArray(d.settings.trustFeatures) && d.settings.trustFeatures.length
                ? d.settings.trustFeatures
                : DEFAULT_TRUST,
            marquee: {
              enabled: d.settings.marquee?.enabled !== false,
              messages: d.settings.marquee?.messages || [],
            },
            footer: {
              description: d.settings.footer?.description ?? DEFAULT_FOOTER.description,
              bottomText: d.settings.footer?.bottomText ?? DEFAULT_FOOTER.bottomText,
              paymentBadges:
                Array.isArray(d.settings.footer?.paymentBadges)
                  ? d.settings.footer.paymentBadges
                  : DEFAULT_FOOTER.paymentBadges,
              aboutTitle: d.settings.footer?.aboutTitle ?? DEFAULT_FOOTER.aboutTitle,
              aboutLinks:
                Array.isArray(d.settings.footer?.aboutLinks)
                  ? d.settings.footer.aboutLinks
                  : DEFAULT_FOOTER.aboutLinks,
              shopTitle: d.settings.footer?.shopTitle ?? DEFAULT_FOOTER.shopTitle,
              supportTitle: d.settings.footer?.supportTitle ?? DEFAULT_FOOTER.supportTitle,
              supportLinks:
                Array.isArray(d.settings.footer?.supportLinks)
                  ? d.settings.footer.supportLinks
                  : DEFAULT_FOOTER.supportLinks,
              contactTitle: d.settings.footer?.contactTitle ?? DEFAULT_FOOTER.contactTitle,
            },
          })
        )
      )
      .catch(() => toast.error('Could not load settings. Please refresh.'));
  }, []);

  async function submit(e) {
    e.preventDefault();
    if (isIncomplete(form.weightSlabs)) {
      toast.error('Fill every price in the default kg-wise shipping chart');
      return;
    }
    const badRule = form.stateShipping.find((r) => r.enabled !== false && r.weightSlabs?.length > 0 && isIncomplete(r.weightSlabs));
    if (badRule) {
      toast.error(`Fill every price in the ${badRule.state} custom chart`);
      return;
    }

    const { prefilled, ...body } = form;
    setSaving(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error();
      setForm((f) => ({ ...f, prefilled: false }));
      toast.success('Settings saved & applied live!');
    } catch {
      toast.error('Could not save settings');
    } finally {
      setSaving(false);
    }
  }

  const set = (patch) => setForm((f) => ({ ...f, ...patch }));
  const updateMarquee = (patch) => setForm((f) => ({ ...f, marquee: { ...f.marquee, ...patch } }));
  const updateFooter = (patch) => setForm((f) => ({ ...f, footer: { ...f.footer, ...patch } }));

  function updateFooterLink(listKey, idx, field, value) {
    setForm((f) => ({
      ...f,
      footer: {
        ...f.footer,
        [listKey]: (f.footer[listKey] || []).map((item, i) =>
          i === idx ? { ...item, [field]: value } : item
        ),
      },
    }));
  }

  function addFooterLink(listKey) {
    setForm((f) => ({
      ...f,
      footer: {
        ...f.footer,
        [listKey]: [...(f.footer[listKey] || []), { label: '', href: '' }],
      },
    }));
  }

  function removeFooterLink(listKey, idx) {
    setForm((f) => ({
      ...f,
      footer: {
        ...f.footer,
        [listKey]: (f.footer[listKey] || []).filter((_, i) => i !== idx),
      },
    }));
  }

  function addStateRule() {
    if (!stateToAdd) return;
    setForm((f) => ({
      ...f,
      stateShipping: [
        ...f.stateShipping,
        {
          state: stateToAdd,
          enabled: true,
          weightSlabs: [...f.weightSlabs],
          extraPerKg: f.extraPerKg,
          defaultShippingCharge: null,
          freeShippingAbove: null,
        },
      ],
    }));
    setStateToAdd('');
  }

  function updateRule(idx, patch) {
    setForm((f) => ({
      ...f,
      stateShipping: f.stateShipping.map((r, i) => (i === idx ? { ...r, ...patch } : r)),
    }));
  }

  function removeRule(idx) {
    setForm((f) => ({ ...f, stateShipping: f.stateShipping.filter((_, i) => i !== idx) }));
  }

  if (!form) {
    return (
      <div className="space-y-4 max-w-3xl">
        <div className="h-10 w-56 rounded-[10px] sy-skeleton" />
        <div className="h-48 rounded-[14px] sy-skeleton" />
      </div>
    );
  }

  const availableStates = INDIAN_STATES.filter((s) => !form.stateShipping.some((r) => r.state === s));
  const test = calculateShipping(form, {
    subtotal: 0,
    totalQty: 1,
    totalWeightGrams: Math.round((Number(testKg) || 0) * 1000),
    state: testState,
  });

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl sm:text-[28px] font-bold text-[#2B1B15]">Store Settings</h1>
        <p className="text-sm text-[#806B5E]">
          Manage Spiceyard contact details, all-India default &amp; state-wise kg shipping charges, trust highlights and SEO.
        </p>
      </div>

      <form onSubmit={submit} className="space-y-6">
        {/* Store Details */}
        <Section icon={Store} title="Store Details">
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Business / Store Name">
              <input className={inputCls} value={form.storeName || ''} onChange={(e) => set({ storeName: e.target.value })} />
            </Field>
            <Field label="Tagline">
              <input className={inputCls} value={form.tagline || ''} onChange={(e) => set({ tagline: e.target.value })} />
            </Field>
            <Field label="Phone Number">
              <input className={inputCls} value={form.phone || ''} onChange={(e) => set({ phone: e.target.value })} />
            </Field>
            <Field label="Email Address">
              <input type="email" className={inputCls} value={form.email || ''} onChange={(e) => set({ email: e.target.value })} />
            </Field>
            <Field label="WhatsApp Number (with country code)">
              <input className={inputCls} value={form.whatsapp || ''} onChange={(e) => set({ whatsapp: e.target.value })} />
            </Field>
            <Field label="Instagram Handle / URL">
              <input className={inputCls} value={form.instagram || ''} onChange={(e) => set({ instagram: e.target.value })} />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Shop Address">
                <input className={inputCls} value={form.address || ''} onChange={(e) => set({ address: e.target.value })} />
              </Field>
            </div>
          </div>
          <label className="inline-flex items-center gap-2 text-sm font-medium text-[#2B1B15] pt-2 cursor-pointer">
            <input
              type="checkbox"
              checked={!!form.codEnabled}
              onChange={(e) => set({ codEnabled: e.target.checked })}
              className="accent-[#5B3A2D] w-4 h-4"
            />
            Enable Cash on Delivery (COD) at checkout
          </label>
        </Section>

        {/* Product & Storefront Trust Highlights */}
        <Section
          icon={ShieldCheck}
          title="Product & Storefront Trust Benefits"
          hint="These badges load dynamically from the backend on both the Homepage and Product Details Page."
        >
          <div className="space-y-2.5">
            {(form.trustFeatures || []).map((label, idx) => (
              <div key={idx} className="flex gap-2">
                <input
                  className={inputCls}
                  style={{ marginTop: 0 }}
                  placeholder="e.g. 100% Natural"
                  value={label}
                  onChange={(e) =>
                    set({
                      trustFeatures: form.trustFeatures.map((item, i) => (i === idx ? e.target.value : item)),
                    })
                  }
                />
                <button
                  type="button"
                  onClick={() => set({ trustFeatures: form.trustFeatures.filter((_, i) => i !== idx) })}
                  className="p-2.5 rounded-[9px] text-[#B54735] hover:bg-[#B54735]/10"
                  aria-label="Remove highlight"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
          <button
            type="button"
            disabled={(form.trustFeatures || []).length >= 8}
            onClick={() => set({ trustFeatures: [...(form.trustFeatures || []), ''] })}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[9px] bg-[#F6EFE6] hover:bg-[#F0E2D2] border border-[#D8B28C] text-xs font-bold text-[#5B3A2D] disabled:opacity-50"
          >
            <Plus size={14} /> Add Trust Badge
          </button>
        </Section>

        {/* Default Shipping Charges for ALL States + Kg-wise */}
        <Section
          icon={Truck}
          title="Default Shipping Charges (All States)"
          hint="All Spiceyard products deliver to all states in India by default using these charges. Parcel weight rounds up to the nearest kg (e.g. 1.2 kg = 1 to 2 kg slab)."
        >
          <div className="grid sm:grid-cols-3 gap-4 pb-3 border-b border-[#E8D8C8]">
            <Field label="Default Flat Charge (₹)" hint="Fallback if chart is cleared">
              <input
                type="number"
                min="0"
                className={inputCls}
                value={form.defaultShippingCharge ?? form.shippingFee ?? 0}
                onChange={(e) => set({ defaultShippingCharge: Number(e.target.value) || 0, shippingFee: Number(e.target.value) || 0 })}
              />
            </Field>
            <Field label="Free Shipping Above (₹)" hint="0 disables free shipping">
              <input
                type="number"
                min="0"
                className={inputCls}
                value={form.freeShippingAbove ?? 0}
                onChange={(e) => set({ freeShippingAbove: Number(e.target.value) || 0 })}
              />
            </Field>
            <Field label="Default Weight / Pack (g)" hint="Fallback if product has no weight">
              <input
                type="number"
                min="0"
                className={inputCls}
                value={form.weightPerPiece ?? 0}
                onChange={(e) => set({ weightPerPiece: Number(e.target.value) || 0 })}
              />
            </Field>
          </div>

          <p className="text-xs font-bold uppercase tracking-wider text-[#A66A3F]">
            Kg-wise Shipping Rate Chart (All States Default)
          </p>
          <RateChart
            slabs={form.weightSlabs}
            extraPerKg={form.extraPerKg}
            onSlabs={(weightSlabs) => set({ weightSlabs })}
            onExtra={(v) => set({ extraPerKg: v })}
          />
        </Section>

        {/* State-wise Overrides */}
        <Section
          icon={Truck}
          title="State-wise Custom Shipping Charges (Optional)"
          hint="Add a state only if you want custom kg-wise charges, a custom flat rate, or a different free-shipping threshold for that state. All other states use the default chart above."
        >
          <div className="space-y-3">
            {form.stateShipping.map((r, idx) => {
              const ownChart = r.weightSlabs?.length > 0;
              const deliver = r.enabled !== false;
              return (
                <div key={r.state} className="border border-[#E8D8C8] bg-[#FFFDF9] rounded-[12px] p-4 space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="font-bold text-sm text-[#5B3A2D]">{r.state}</h3>
                    <button type="button" onClick={() => removeRule(idx)} className="text-[#B54735] p-1 hover:bg-[#B54735]/10 rounded" title={`Remove ${r.state}`}>
                      <Trash2 size={15} />
                    </button>
                  </div>

                  <label className="flex items-center gap-2 text-sm text-[#2B1B15] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={deliver}
                      onChange={(e) => updateRule(idx, { enabled: e.target.checked })}
                      className="accent-[#5B3A2D]"
                    />
                    Deliver to {r.state}
                  </label>

                  {deliver && (
                    <>
                      <label className="flex items-center gap-2 text-sm text-[#2B1B15] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={ownChart}
                          onChange={(e) =>
                            updateRule(idx, {
                              weightSlabs: e.target.checked ? [...form.weightSlabs] : [],
                              extraPerKg: e.target.checked ? form.extraPerKg : null,
                            })
                          }
                          className="accent-[#5B3A2D]"
                        />
                        Use custom kg-wise chart for {r.state}
                      </label>

                      {ownChart && (
                        <RateChart
                          slabs={r.weightSlabs}
                          extraPerKg={r.extraPerKg}
                          onSlabs={(weightSlabs) => updateRule(idx, { weightSlabs })}
                          onExtra={(v) => updateRule(idx, { extraPerKg: v })}
                        />
                      )}

                      <div className="grid sm:grid-cols-2 gap-3">
                        <Field label="Custom Flat Rate (₹, optional)">
                          <input
                            type="number"
                            min="0"
                            className={inputCls}
                            placeholder="Use default"
                            value={r.defaultShippingCharge ?? ''}
                            onChange={(e) => updateRule(idx, { defaultShippingCharge: numOrNull(e.target.value) })}
                          />
                        </Field>
                        <Field label="Free Shipping Above (₹, optional)">
                          <input
                            type="number"
                            min="0"
                            className={inputCls}
                            placeholder="Use default"
                            value={r.freeShippingAbove ?? ''}
                            onChange={(e) => updateRule(idx, { freeShippingAbove: numOrNull(e.target.value) })}
                          />
                        </Field>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap gap-2">
            <select
              className="flex-1 min-w-[200px] h-[42px] border border-[#E8D8C8] rounded-[9px] px-3 text-sm bg-white outline-none focus:border-[#A66A3F]"
              value={stateToAdd}
              onChange={(e) => setStateToAdd(e.target.value)}
            >
              <option value="">Select state to customize…</option>
              {availableStates.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <button
              type="button"
              onClick={addStateRule}
              disabled={!stateToAdd}
              className="inline-flex items-center gap-1.5 px-4 h-[42px] rounded-[9px] bg-[#5B3A2D] hover:bg-[#452A20] text-white text-xs font-bold disabled:opacity-45"
            >
              <Plus size={14} /> Add State Rule
            </button>
          </div>
        </Section>

        {/* Shipping Calculator Preview */}
        <Section icon={Truck} title="Preview Shipping Charge" hint="Test any state and parcel weight before saving.">
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="State">
              <select className={inputCls} value={testState} onChange={(e) => setTestState(e.target.value)}>
                {INDIAN_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </Field>
            <Field label="Parcel Weight (kg)">
              <input type="number" min="0" step="0.1" className={inputCls} value={testKg} onChange={(e) => setTestKg(e.target.value)} />
            </Field>
          </div>
          <p className="text-sm bg-[#F6EFE6] border border-[#E8D8C8] px-4 py-2.5 rounded-[10px]">
            {!test.deliverable ? (
              <span className="text-[#B54735] font-semibold">No delivery to {testState}.</span>
            ) : (
              <>
                Shipping charge for <strong>{testState}</strong> ({test.billableKg} kg billable):{' '}
                <strong className="text-[#5B3A2D] text-base">₹{test.shippingCost}</strong>
              </>
            )}
          </p>
        </Section>

        {/* Announcement Bar */}
        <Section icon={Megaphone} title="Top Announcement Bar">
          <label className="inline-flex items-center gap-2 text-sm text-[#2B1B15] cursor-pointer">
            <input
              type="checkbox"
              checked={form.marquee.enabled}
              onChange={(e) => updateMarquee({ enabled: e.target.checked })}
              className="accent-[#5B3A2D] w-4 h-4"
            />
            Show announcement bar on storefront
          </label>
          {form.marquee.messages.map((msg, idx) => (
            <div key={idx} className="flex gap-2">
              <input
                className={inputCls}
                style={{ marginTop: 0 }}
                maxLength={200}
                value={msg}
                onChange={(e) =>
                  updateMarquee({
                    messages: form.marquee.messages.map((m, i) => (i === idx ? e.target.value : m)),
                  })
                }
              />
              <button
                type="button"
                onClick={() => updateMarquee({ messages: form.marquee.messages.filter((_, i) => i !== idx) })}
                className="p-2.5 rounded-[9px] text-[#B54735] hover:bg-[#B54735]/10"
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))}
          <button
            type="button"
            disabled={form.marquee.messages.length >= 20}
            onClick={() => updateMarquee({ messages: [...form.marquee.messages, ''] })}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[9px] bg-[#F6EFE6] hover:bg-[#F0E2D2] border border-[#D8B28C] text-xs font-bold text-[#5B3A2D]"
          >
            <Plus size={14} /> Add Message
          </button>
        </Section>

        {/* Footer Settings */}
        <Section
          icon={LayoutList}
          title="Footer Settings"
          hint="Footer brand description, column titles and links shown in the storefront footer come from here (plus Store Details & active Categories)."
        >
          <Field label="Footer Brand Description">
            <textarea
              rows={3}
              className="w-full px-3.5 py-2.5 rounded-[9px] bg-white border border-[#E8D8C8] focus:border-[#A66A3F] outline-none text-sm text-[#2B1B15] mt-1"
              value={form.footer.description || ''}
              onChange={(e) => updateFooter({ description: e.target.value })}
            />
          </Field>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-[#E8D8C8]">
            <Field label="About Column Title">
              <input
                className={inputCls}
                value={form.footer.aboutTitle || ''}
                onChange={(e) => updateFooter({ aboutTitle: e.target.value })}
              />
            </Field>
            <Field label="Shop Column Title">
              <input
                className={inputCls}
                value={form.footer.shopTitle || ''}
                onChange={(e) => updateFooter({ shopTitle: e.target.value })}
              />
            </Field>
            <Field label="Support Column Title">
              <input
                className={inputCls}
                value={form.footer.supportTitle || ''}
                onChange={(e) => updateFooter({ supportTitle: e.target.value })}
              />
            </Field>
            <Field label="Contact Column Title">
              <input
                className={inputCls}
                value={form.footer.contactTitle || ''}
                onChange={(e) => updateFooter({ contactTitle: e.target.value })}
              />
            </Field>
          </div>

          {[
            { key: 'aboutLinks', title: 'About Column Links' },
            { key: 'supportLinks', title: 'Customer Support Column Links' },
          ].map(({ key, title }) => (
            <div key={key} className="space-y-2 pt-2 border-t border-[#E8D8C8]">
              <span className="text-[13px] font-medium text-[#2B1B15] block">{title}</span>
              {(form.footer[key] || []).map((link, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                  <input
                    className={`col-span-5 ${inputCls}`}
                    style={{ marginTop: 0 }}
                    placeholder="Label (e.g. Our Story)"
                    value={link.label || ''}
                    onChange={(e) => updateFooterLink(key, idx, 'label', e.target.value)}
                  />
                  <input
                    className={`col-span-6 ${inputCls}`}
                    style={{ marginTop: 0 }}
                    placeholder="URL (e.g. /about)"
                    value={link.href || ''}
                    onChange={(e) => updateFooterLink(key, idx, 'href', e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => removeFooterLink(key, idx)}
                    className="col-span-1 flex items-center justify-center p-2.5 rounded-[9px] text-[#B54735] hover:bg-[#B54735]/10"
                    aria-label="Remove link"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
              <button
                type="button"
                disabled={(form.footer[key] || []).length >= 12}
                onClick={() => addFooterLink(key)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[9px] bg-[#F6EFE6] hover:bg-[#F0E2D2] border border-[#D8B28C] text-xs font-bold text-[#5B3A2D] disabled:opacity-50"
              >
                <Plus size={14} /> Add Link
              </button>
            </div>
          ))}
        </Section>

        {/* SEO */}
        <Section icon={Search} title="Search Engine (SEO)">
          <Field label="SEO Title">
            <input className={inputCls} value={form.seoTitle || ''} onChange={(e) => set({ seoTitle: e.target.value })} />
          </Field>
          <Field label="SEO Description">
            <textarea
              rows={3}
              className="w-full px-3.5 py-2.5 rounded-[9px] bg-white border border-[#E8D8C8] focus:border-[#A66A3F] outline-none text-sm text-[#2B1B15] mt-1"
              value={form.seoDescription || ''}
              onChange={(e) => set({ seoDescription: e.target.value })}
            />
          </Field>
        </Section>

        <div className="sticky bottom-0 py-3 bg-[#F6EFE6]/95 backdrop-blur-sm border-t border-[#E8D8C8]">
          <button
            type="submit"
            disabled={saving}
            className="px-8 py-3 rounded-[10px] bg-[#5B3A2D] hover:bg-[#452A20] text-white text-sm font-bold shadow-[0_8px_18px_-8px_rgba(91,58,45,0.5)] disabled:opacity-50"
          >
            {saving ? 'Saving…' : 'Save Settings'}
          </button>
        </div>
      </form>
    </div>
  );
}
