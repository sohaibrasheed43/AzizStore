'use client';

import { useState } from 'react';
import { Plus, Trash } from '@phosphor-icons/react';
import { useStore } from '@/lib/store';
import { USE_SUPABASE } from '@/lib/api';
import { Field } from '@/components/ui';
import { PageHead, Panel } from '@/components/admin/AdminShell';

export default function SettingsPage() {
  const s = useStore();
  const [f, setF] = useState(s.settings);
  const [fees, setFees] = useState(Object.entries(s.settings.deliveryFees));
  const [saved, setSaved] = useState(false);
  return (
    <>
      <PageHead title="Settings" actions={<>{saved && <span className="self-center font-semibold text-[#4E5A2C]">Saved</span>}<button onClick={() => { s.updateSettings({ ...f, deliveryFees: Object.fromEntries(fees.filter(([c]) => c.trim()).map(([c, v]) => [c.trim(), Number(v) || 0])) }); setSaved(true); setTimeout(() => setSaved(false), 1800); }} className="btn-primary btn-sm">Save</button></>} />
      <div className="grid gap-4 xl:grid-cols-2">
        <Panel className="space-y-4 p-5">
          <p className="font-semibold">Store</p>
          <Field label="Store name" htmlFor="st-name"><input id="st-name" className="input" value={f.storeName} onChange={(e) => setF({ ...f, storeName: e.target.value })} /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="WhatsApp number" htmlFor="st-wa"><input id="st-wa" className="input" value={f.whatsapp} onChange={(e) => setF({ ...f, whatsapp: e.target.value })} /></Field>
            <Field label="Seller name (for WhatsApp chats)" htmlFor="st-sn"><input id="st-sn" className="input" value={f.sellerName} onChange={(e) => setF({ ...f, sellerName: e.target.value })} /></Field>
            <Field label="Bulk chat from (grams per product)" htmlFor="st-bulk" hint="Above this, customers see a “chat for bulk price” option"><input id="st-bulk" type="number" className="input" value={f.bulkFromGrams} onChange={(e) => setF({ ...f, bulkFromGrams: +e.target.value })} /></Field>
            <Field label="Phone" htmlFor="st-ph"><input id="st-ph" className="input" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></Field>
          </div>
          <Field label="Shop address" htmlFor="st-ad"><input id="st-ad" className="input" value={f.address} onChange={(e) => setF({ ...f, address: e.target.value })} /></Field>
          <Field label="Top bar message" htmlFor="st-tb" hint="One short line. It doesn’t rotate or close."><input id="st-tb" className="input" value={f.topBar} onChange={(e) => setF({ ...f, topBar: e.target.value })} /></Field>
        </Panel>
        <Panel className="space-y-4 p-5">
          <p className="font-semibold">Delivery</p>
          <Field label="Free delivery from (Rs)" htmlFor="st-free"><input id="st-free" type="number" className="input" value={f.freeDeliveryAmount} onChange={(e) => setF({ ...f, freeDeliveryAmount: +e.target.value })} /></Field>
          <div>
            <p className="mb-2 text-[14px] font-semibold">Fee per city (Rs)</p>
            <ul className="space-y-2">
              {fees.map(([c, v], i) => (
                <li key={i} className="flex gap-2">
                  <input aria-label="City" className="input h-10" value={c} onChange={(e) => setFees(fees.map((x, k) => (k === i ? [e.target.value, x[1]] : x)))} />
                  <input aria-label={`Fee for ${c}`} type="number" className="input h-10 w-32" value={v} onChange={(e) => setFees(fees.map((x, k) => (k === i ? [x[0], +e.target.value] : x)))} />
                  <button aria-label="Remove city" disabled={c === 'Other'} onClick={() => setFees(fees.filter((_, k) => k !== i))} className="grid h-10 w-10 shrink-0 place-items-center rounded-lg text-bark hover:bg-oat disabled:opacity-30"><Trash size={18} /></button>
                </li>
              ))}
            </ul>
            <button onClick={() => setFees([...fees.slice(0, -1), ['', 300], fees[fees.length - 1]])} className="btn-secondary btn-sm mt-3 h-9"><Plus size={16} /> Add city</button>
            <p className="mt-2 text-[13px] text-bark">“Other” is used for any city not in the list.</p>
          </div>
        </Panel>
        {!USE_SUPABASE && <Panel className="p-5 xl:col-span-2">
          <p className="font-semibold">Demo data</p>
          <p className="text-bark">Everything is saved in this browser until Supabase is connected. Resetting brings back the sample products and orders.</p>
          <button onClick={() => { if (confirm('Reset all demo data?')) { s.resetDemo(); setF(useStore.getState().settings); setFees(Object.entries(useStore.getState().settings.deliveryFees)); } }} className="btn btn-sm mt-3 border border-raisin/40 text-raisin">Reset demo data</button>
        </Panel>}
      </div>
    </>
  );
}
