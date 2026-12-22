'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { z } from 'zod';
import { Money } from '@phosphor-icons/react';
import { cartTotals, rs, useStore } from '@/lib/store';
import { CouponField, FreeDeliveryBar } from '@/components/CartDrawer';
import { Field, ProductImage } from '@/components/ui';
import { useHydrated } from '@/components/Providers';
import { BulkChat, bulkItems } from '@/components/BulkChat';

const schema = z.object({
  name: z.string().trim().min(3, 'Please write your full name.'),
  phone: z.string().trim().transform((v) => v.replace(/[\s-]/g, '')).pipe(z.string().regex(/^03\d{9}$/, 'Use the 03XX XXXXXXX format, 11 digits.')),
  email: z.union([z.literal(''), z.string().trim().email('That email doesn’t look right. You can also leave it empty.')]).optional(),
  city: z.string().min(1, 'Pick your city.'),
  address: z.string().trim().min(10, 'Please add house number, street and area.'),
  landmark: z.string().trim().optional(),
  notes: z.string().trim().max(300, 'Keep notes under 300 letters.').optional(),
});

export default function Checkout() {
  const s = useStore();
  const router = useRouter();
  const hydrated = useHydrated();
  const [f, setF] = useState({ name: '', phone: '', email: '', city: 'Lahore', address: '', landmark: '', notes: '' });
  const [err, setErr] = useState<Record<string, string>>({});
  const [formErr, setFormErr] = useState('');
  const [busy, setBusy] = useState(false);
  const t = cartTotals(s, f.city);
  const cities = Object.keys(s.settings.deliveryFees);

  if (hydrated && t.lines.length === 0 && !busy)
    return (
      <div className="wrap py-24 text-center">
        <p className="font-hand text-[24px] text-bark">Your cart is empty.</p>
        <Link href="/shop" className="btn-primary mt-6">Go to the shop</Link>
      </div>
    );

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const r = schema.safeParse(f);
    if (!r.success) {
      const er: Record<string, string> = {};
      r.error.issues.forEach((i) => (er[i.path[0] as string] ??= i.message));
      setErr(er);
      document.getElementById(`co-${Object.keys(er)[0]}`)?.focus();
      return;
    }
    setErr({});
    setBusy(true);
    const res = await s.placeOrder({ ...r.data, email: r.data.email || undefined });
    if (!res.ok) { setFormErr(res.message); setBusy(false); return; }
    try { sessionStorage.setItem('last-order-phone', r.data.phone); } catch {}
    router.push(`/order/${res.number}`);
  };

  return (
    <div className="wrap pb-20 pt-8 lg:pt-12">
      <h1 className="h1">Checkout</h1>
      <p className="mt-1 text-bark">No account, no password. We’ll call or WhatsApp to confirm before we pack.</p>
      <form onSubmit={submit} noValidate className="mt-8 grid gap-10 lg:grid-cols-[1.25fr_1fr]">
        <div className="space-y-5">
          <h2 className="font-display text-[22px] font-extrabold">Where should we deliver?</h2>
          <Field label="Full name" htmlFor="co-name" error={err.name}><input id="co-name" autoComplete="name" className="input" value={f.name} onChange={set('name')} /></Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Phone number" htmlFor="co-phone" error={err.phone} hint="03XX XXXXXXX. The rider will call this number.">
              <input id="co-phone" inputMode="tel" autoComplete="tel" placeholder="0300 1234567" className="input tabular-nums" value={f.phone} onChange={set('phone')} />
            </Field>
            <Field label="City" htmlFor="co-city" error={err.city}>
              <select id="co-city" className="input" value={f.city} onChange={set('city')}>
                {cities.map((c) => <option key={c} value={c}>{c === 'Other' ? 'Other city' : c}</option>)}
              </select>
            </Field>
          </div>
          <Field label="Full address" htmlFor="co-address" error={err.address}>
            <textarea id="co-address" rows={3} autoComplete="street-address" placeholder="House 14, Street 3, Block B, Model Town" className="input h-auto py-3" value={f.address} onChange={set('address')} />
          </Field>
          <Field label="Nearest landmark (optional)" htmlFor="co-landmark"><input id="co-landmark" placeholder="Near the masjid, opposite the park…" className="input" value={f.landmark} onChange={set('landmark')} /></Field>
          <Field label="Email (optional)" htmlFor="co-email" error={err.email} hint="Only if you want a receipt."><input id="co-email" type="email" autoComplete="email" className="input" value={f.email} onChange={set('email')} /></Field>
          <Field label="Order notes (optional)" htmlFor="co-notes" error={err.notes}><textarea id="co-notes" rows={2} placeholder="Gift message, best time to call…" className="input h-auto py-3" value={f.notes} onChange={set('notes')} /></Field>
        </div>

        <aside className="h-fit space-y-4 rounded-card border border-line bg-oat/50 p-5 lg:sticky lg:top-24 lg:p-6">
          <h2 className="font-display text-[22px] font-extrabold">Your order</h2>
          <ul className="divide-y divide-line">
            {t.lines.map((l) => (
              <li key={l.key} className="flex items-center gap-3 py-3">
                <div className="relative">
                  <ProductImage src={l.image} alt="" kind={(l.heapKind as never) ?? 'almond'} className="h-14 w-14 rounded-lg border border-line" />
                  <span className="absolute -right-2 -top-2 grid h-5 min-w-5 place-items-center rounded-full bg-walnut px-1 text-[11px] font-bold text-paper">{l.qty}</span>
                </div>
                <div className="min-w-0 flex-1 leading-5"><p className="truncate font-semibold">{l.name}</p><p className="text-[13px] text-bark">{l.weight}</p></div>
                <span className="tabular-nums">{rs(l.price * l.qty)}</span>
              </li>
            ))}
          </ul>
          <BulkChat compact items={bulkItems(t.lines, s.products, s.settings.bulkFromGrams).map((b) => ({ name: b.product.name, grams: b.grams }))} />
          <CouponField />
          <FreeDeliveryBar toFree={t.toFree} threshold={s.settings.freeDeliveryAmount} />
          <dl className="space-y-1.5 border-t border-line pt-4 text-[15px]">
            <div className="flex justify-between"><dt className="text-bark">Subtotal</dt><dd className="tabular-nums">{rs(t.subtotal)}</dd></div>
            {t.discount > 0 && <div className="flex justify-between text-pistachio"><dt>Coupon {t.coupon?.code}</dt><dd className="tabular-nums">− {rs(t.discount)}</dd></div>}
            <div className="flex justify-between"><dt className="text-bark">Delivery to {f.city === 'Other' ? 'your city' : f.city}</dt><dd className="tabular-nums">{t.delivery === 0 ? 'Free' : rs(t.delivery)}</dd></div>
            <div className="flex justify-between border-t border-line pt-3 text-[18px] font-semibold"><dt>Total</dt><dd className="tabular-nums">{rs(t.total)}</dd></div>
          </dl>
          <div className="flex items-center gap-3 rounded-card border-2 border-terracotta bg-paper p-3">
            <Money size={24} className="text-terracotta" />
            <div className="leading-5"><p className="font-semibold">Pay with cash on delivery</p><p className="text-[13px] text-bark">Pay the rider when your order arrives.</p></div>
          </div>
          {formErr && <p className="text-[14px] text-raisin" role="alert">{formErr}</p>}
          <button disabled={busy} className="btn-primary w-full">{busy ? 'Placing order…' : `Place order · ${rs(t.total)}`}</button>
        </aside>
      </form>
    </div>
  );
}
