'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Trash, Truck, X } from '@phosphor-icons/react';
import { cartTotals, rs, useStore } from '@/lib/store';
import { ProductImage, QtyStepper, fallbackKind } from './ui';
import { BulkChat, bulkItems } from './BulkChat';

export function FreeDeliveryBar({ toFree, threshold }: { toFree: number; threshold: number }) {
  const pct = Math.min(100, ((threshold - toFree) / threshold) * 100);
  return (
    <div>
      <p className="mb-2 flex items-center gap-2 text-[14px]">
        <Truck size={18} className={toFree === 0 ? 'text-pistachio' : 'text-bark'} />
        {toFree === 0 ? <span><b className="font-semibold">Free delivery</b> unlocked on this order.</span> : <span>Add <b className="font-semibold tabular-nums">{rs(toFree)}</b> more for free delivery</span>}
      </p>
      <div className="h-2 overflow-hidden rounded-full bg-oat border border-line" role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100}>
        <motion.div className={toFree === 0 ? 'h-full bg-pistachio' : 'h-full bg-terracotta'} initial={false} animate={{ width: `${pct}%` }} transition={{ duration: 0.25, ease: 'easeOut' }} />
      </div>
    </div>
  );
}

export function CouponField() {
  const s = useStore();
  const [code, setCode] = useState('');
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const t = cartTotals(s);
  if (s.couponCode && t.coupon)
    return (
      <div className="flex items-center justify-between rounded-card border border-dashed border-pistachio bg-pistachio/10 px-3 py-2 text-[14px]">
        <span><b className="font-semibold">{t.coupon.code}</b> applied, you save {rs(t.discount)}</span>
        <button className="text-bark underline" onClick={() => { s.clearCoupon(); setMsg(null); }}>Remove</button>
      </div>
    );
  return (
    <form
      className="space-y-1.5"
      onSubmit={async (e) => { e.preventDefault(); if (!code.trim()) return; const r = await s.applyCoupon(code); setMsg({ ok: r.ok, text: r.message }); }}
    >
      <div className="flex gap-2">
        <label htmlFor="coupon" className="sr-only">Coupon code</label>
        <input id="coupon" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="Coupon code" className="input h-11 uppercase tracking-wide" />
        <button className="btn-secondary h-11 px-4">Apply</button>
      </div>
      {msg && !msg.ok && <p className="text-[13px] text-raisin">{msg.text}</p>}
      {s.couponCode && !t.coupon && <p className="text-[13px] text-raisin">{s.couponCode} no longer applies to this cart.</p>}
    </form>
  );
}

export function CartDrawer() {
  const s = useStore();
  const t = cartTotals(s);
  const open = s.cartOpen;
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === 'Escape' && s.setCartOpen(false);
    window.addEventListener('keydown', k);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', k); document.body.style.overflow = ''; };
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[60]" role="dialog" aria-modal aria-label="Your cart">
          <motion.div className="absolute inset-0 bg-walnut/40" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => s.setCartOpen(false)} />
          <motion.aside
            className="absolute inset-y-0 right-0 flex w-full flex-col bg-paper shadow-drawer sm:w-[400px]"
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ duration: 0.25, ease: 'easeOut' }}
          >
            <div className="flex h-16 items-center justify-between border-b border-line px-5">
              <h2 className="font-display text-[20px] font-extrabold">Your cart <span className="text-bark font-sans font-medium text-[15px]">({t.count})</span></h2>
              <button aria-label="Close cart" className="grid h-11 w-11 place-items-center -mr-2" onClick={() => s.setCartOpen(false)}><X size={22} /></button>
            </div>

            {t.lines.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
                <p className="font-hand text-[22px] text-bark -rotate-2">Nothing in here yet.</p>
                <p className="text-bark">Start with a quarter kilo of badam. Most people do.</p>
                <Link href="/shop" onClick={() => s.setCartOpen(false)} className="btn-primary">Shop all</Link>
              </div>
            ) : (
              <>
                <div className="border-b border-line px-5 py-4">
                  <FreeDeliveryBar toFree={t.toFree} threshold={s.settings.freeDeliveryAmount} />
                </div>
                <ul className="flex-1 divide-y divide-line overflow-y-auto px-5">
                  {t.lines.map((l) => (
                    <li key={l.key} className="flex gap-3 py-4">
                      <ProductImage src={l.image} alt={l.name} kind={(l.heapKind as never) ?? 'almond'} className="h-[72px] w-[72px] shrink-0 rounded-lg border border-line" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            {l.slug ? (
                              <Link href={`/products/${l.slug}`} onClick={() => s.setCartOpen(false)} className="font-semibold leading-5 hover:underline">{l.name}</Link>
                            ) : (
                              <span className="font-semibold leading-5">{l.name} <span className="ml-1 align-middle font-hand text-[13px] text-terracotta">deal</span></span>
                            )}
                            <p className="text-[13px] text-bark">{l.local ? `${l.local} · ` : ''}{l.weight}</p>
                          </div>
                          <button aria-label={`Remove ${l.name}`} className="grid h-9 w-9 place-items-center rounded-full text-bark hover:bg-oat hover:text-raisin" onClick={() => s.removeLine(l.key)}><Trash size={18} /></button>
                        </div>
                        <div className="mt-2 flex items-center justify-between">
                          <QtyStepper small value={l.qty} onChange={(n) => s.setQty(l.key, n)} />
                          <span className="price text-[16px]">{rs(l.price * l.qty)}</span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
                <div className="space-y-3 border-t border-line px-5 py-4">
                  <BulkChat compact items={bulkItems(t.lines, s.products, s.settings.bulkFromGrams).map((b) => ({ name: b.product.name, grams: b.grams }))} />
                  <CouponField />
                  <dl className="space-y-1 text-[15px]">
                    <div className="flex justify-between"><dt className="text-bark">Subtotal</dt><dd className="tabular-nums">{rs(t.subtotal)}</dd></div>
                    {t.discount > 0 && <div className="flex justify-between text-pistachio"><dt>Discount</dt><dd className="tabular-nums">− {rs(t.discount)}</dd></div>}
                    <div className="flex justify-between"><dt className="text-bark">Delivery</dt><dd className="tabular-nums">{t.delivery === 0 ? 'Free' : `from ${rs(t.delivery)}`}</dd></div>
                  </dl>
                  <Link href="/checkout" onClick={() => s.setCartOpen(false)} className="btn-primary w-full">
                    Checkout · {rs(t.total)}
                  </Link>
                  <p className="text-center text-[13px] text-bark">Cash on delivery. No account needed.</p>
                </div>
              </>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

export { fallbackKind };
