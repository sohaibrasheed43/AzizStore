'use client';

import { useState } from 'react';
import { useStore } from '@/lib/store';
import { USE_SUPABASE, api } from '@/lib/api';
import { OrderProgress, OrderSummary } from '@/components/OrderProgress';
import { Field } from '@/components/ui';
import type { Order } from '@/lib/types';

export default function Track() {
  const orders = useStore((s) => s.orders);
  const [num, setNum] = useState('');
  const [phone, setPhone] = useState('');
  const [found, setFound] = useState<Order | null>(null);
  const [err, setErr] = useState('');
  return (
    <div className="wrap max-w-[680px] pb-20 pt-10 lg:pt-14">
      <h1 className="h1">Track your order</h1>
      <p className="mt-1 text-bark">Enter the order number from your confirmation and the phone number you ordered with.</p>
      <form
        className="mt-8 grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
        onSubmit={async (e) => {
          e.preventDefault();
          const n = num.trim().toUpperCase().replace(/^(\d)/, 'AZ-$1');
          const p = phone.replace(/[\s-]/g, '');
          if (USE_SUPABASE) {
            try { const r = await api<{ order: Order }>(`/orders/track?number=${encodeURIComponent(n)}&phone=${encodeURIComponent(p)}`); setFound(r.order); setErr(''); }
            catch (er) { setFound(null); setErr((er as Error).message); }
            return;
          }
          const o = orders.find((x) => x.number === n && x.phone === p);
          setFound(o ?? null);
          setErr(o ? '' : 'We couldn’t find an order with that number and phone. Check both, or message us on WhatsApp.');
        }}
      >
        <Field label="Order number" htmlFor="tr-num"><input id="tr-num" placeholder="AZ-1035" className="input uppercase" value={num} onChange={(e) => setNum(e.target.value)} /></Field>
        <Field label="Phone number" htmlFor="tr-phone"><input id="tr-phone" inputMode="tel" placeholder="0300 1234567" className="input" value={phone} onChange={(e) => setPhone(e.target.value)} /></Field>
        <button className="btn-primary">Track</button>
      </form>
      {err && <p className="mt-4 text-raisin" role="alert">{err}</p>}
      {found && (
        <div className="mt-10 space-y-8">
          <div>
            <p className="label uppercase tracking-wider">Order {found.number}</p>
            <p className="text-bark">Placed {new Date(found.createdAt).toLocaleDateString('en-PK', { day: 'numeric', month: 'long' })} · {found.city}</p>
          </div>
          <OrderProgress order={found} />
          <OrderSummary order={found} />
        </div>
      )}
    </div>
  );
}
