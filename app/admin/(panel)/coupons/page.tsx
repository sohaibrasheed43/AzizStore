'use client';

import { useState } from 'react';
import { Pause, Play, Plus, Trash } from '@phosphor-icons/react';
import { rs, useStore } from '@/lib/store';
import type { Coupon } from '@/lib/types';
import { Field } from '@/components/ui';
import { PageHead, Panel, td, th } from '@/components/admin/AdminShell';

export default function Coupons() {
  const s = useStore();
  const [form, setForm] = useState<Coupon | null>(null);
  const [err, setErr] = useState('');
  const expired = (c: Coupon) => !!c.expires && new Date(c.expires + 'T23:59:59') < new Date();

  return (
    <>
      <PageHead title="Coupons" actions={<button onClick={() => { setErr(''); setForm({ id: `cp${Date.now()}`, code: '', type: 'percent', value: 10, minOrder: 0, expires: null, uses: 0, limit: null, active: true }); }} className="btn-primary btn-sm"><Plus size={18} /> Create coupon</button>} />
      <Panel className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-[15px]">
          <thead className="border-b border-line"><tr><th className={th}>Code</th><th className={th}>Discount</th><th className={th}>Min order</th><th className={th}>Expires</th><th className={th}>Used</th><th className={th}>Status</th><th className={th} /></tr></thead>
          <tbody className="divide-y divide-line">
            {s.coupons.map((c) => (
              <tr key={c.id}>
                <td className={td}><span className="rounded border border-dashed border-bark px-2 py-0.5 font-mono font-semibold tracking-wide">{c.code}</span></td>
                <td className={td}>{c.type === 'percent' ? `${c.value}%` : rs(c.value)}</td>
                <td className={`${td} tabular-nums`}>{c.minOrder ? rs(c.minOrder) : '—'}</td>
                <td className={`${td} ${expired(c) ? 'text-raisin' : ''}`}>{c.expires ?? 'Never'}</td>
                <td className={`${td} tabular-nums`}>{c.uses} / {c.limit ?? '∞'}</td>
                <td className={td}>{expired(c) ? <span className="text-raisin">Expired</span> : c.active ? <span className="text-[#4E5A2C]">Active</span> : <span className="text-bark">Paused</span>}</td>
                <td className={`${td} whitespace-nowrap text-right`}>
                  <button onClick={() => { setErr(''); setForm(c); }} className="mr-1 text-[14px] text-terracotta hover:underline">Edit</button>
                  <button aria-label={c.active ? 'Pause' : 'Resume'} onClick={() => s.upsertCoupon({ ...c, active: !c.active })} className="inline-grid h-9 w-9 place-items-center rounded-lg hover:bg-oat">{c.active ? <Pause size={18} /> : <Play size={18} />}</button>
                  <button aria-label="Delete" onClick={() => confirm(`Delete ${c.code}?`) && s.deleteCoupon(c.id)} className="inline-grid h-9 w-9 place-items-center rounded-lg text-raisin hover:bg-oat"><Trash size={18} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>

      {form && (
        <div className="fixed inset-0 z-50 grid place-items-center p-4" role="dialog" aria-modal aria-label="Coupon">
          <div className="absolute inset-0 bg-walnut/40" onClick={() => setForm(null)} />
          <form
            className="relative w-full max-w-[480px] space-y-4 rounded-card bg-paper p-6 shadow-drawer"
            onSubmit={(e) => {
              e.preventDefault();
              const code = form.code.trim().toUpperCase();
              if (!/^[A-Z0-9]{3,20}$/.test(code)) return setErr('Use 3 to 20 letters or numbers, no spaces.');
              if (s.coupons.some((c) => c.code === code && c.id !== form.id)) return setErr('That code already exists.');
              if (form.value <= 0 || (form.type === 'percent' && form.value > 90)) return setErr('Check the discount value.');
              s.upsertCoupon({ ...form, code }); setForm(null);
            }}
          >
            <p className="font-display text-[22px] font-extrabold">{form.code || 'New coupon'}</p>
            <Field label="Code" htmlFor="cp-code"><input id="cp-code" className="input uppercase" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Type" htmlFor="cp-type"><select id="cp-type" className="input" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as Coupon['type'] })}><option value="percent">% off</option><option value="fixed">Fixed Rs off</option></select></Field>
              <Field label="Value" htmlFor="cp-val"><input id="cp-val" type="number" className="input" value={form.value} onChange={(e) => setForm({ ...form, value: +e.target.value })} /></Field>
              <Field label="Minimum order (Rs)" htmlFor="cp-min"><input id="cp-min" type="number" className="input" value={form.minOrder} onChange={(e) => setForm({ ...form, minOrder: +e.target.value })} /></Field>
              <Field label="Use limit" htmlFor="cp-lim" hint="Empty for no limit"><input id="cp-lim" type="number" className="input" value={form.limit ?? ''} onChange={(e) => setForm({ ...form, limit: e.target.value ? +e.target.value : null })} /></Field>
            </div>
            <Field label="Expires" htmlFor="cp-exp" hint="Empty for never"><input id="cp-exp" type="date" className="input" value={form.expires ?? ''} onChange={(e) => setForm({ ...form, expires: e.target.value || null })} /></Field>
            {err && <p className="text-[14px] text-raisin" role="alert">{err}</p>}
            <div className="flex justify-end gap-2"><button type="button" onClick={() => setForm(null)} className="btn-secondary btn-sm">Cancel</button><button className="btn-primary btn-sm">Save</button></div>
          </form>
        </div>
      )}
    </>
  );
}
