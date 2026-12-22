'use client';

import clsx from 'clsx';
import { motion, useReducedMotion } from 'framer-motion';
import { Check, X } from '@phosphor-icons/react';
import type { Order } from '@/lib/types';
import { rs } from '@/lib/store';

const steps = [
  { key: 'pending', label: 'Placed' },
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'shipped', label: 'Out for delivery' },
  { key: 'delivered', label: 'Delivered' },
] as const;

export function OrderProgress({ order }: { order: Order }) {
  const reduce = useReducedMotion();
  if (order.status === 'cancelled')
    return (
      <div className="flex items-center gap-3 rounded-card border border-raisin/30 bg-raisin/5 p-4 text-raisin">
        <X size={22} weight="bold" /> This order was cancelled. Message us on WhatsApp if that’s a surprise.
      </div>
    );
  const idx = steps.findIndex((s) => s.key === order.status);
  const at = (k: string) => order.events.find((e) => e.status === k)?.at;
  return (
    <ol className="relative grid grid-cols-4">
      <div className="absolute left-[12.5%] right-[12.5%] top-[17px] h-[3px] rounded-full bg-line" aria-hidden />
      <motion.div className="absolute left-[12.5%] top-[17px] h-[3px] rounded-full bg-pistachio" aria-hidden initial={reduce ? false : { width: 0 }} animate={{ width: `${(idx / 3) * 75}%` }} transition={{ duration: 0.6, ease: 'easeOut' }} />
      {steps.map((s, i) => {
        const done = i <= idx;
        const t = at(s.key);
        return (
          <li key={s.key} className="relative flex flex-col items-center text-center" aria-current={i === idx ? 'step' : undefined}>
            <span className={clsx('relative z-10 grid h-9 w-9 place-items-center rounded-full border-2', done ? 'border-pistachio bg-pistachio text-white' : 'border-line bg-paper text-bark')}>
              {done ? <Check size={18} weight="bold" /> : <span className="text-[13px] font-semibold">{i + 1}</span>}
            </span>
            <span className={clsx('mt-2 text-[13px] leading-4 sm:text-[14px]', done ? 'font-semibold text-walnut' : 'text-bark')}>{s.label}</span>
            {t && <span className="mt-0.5 text-[12px] text-bark">{new Date(t).toLocaleDateString('en-PK', { day: 'numeric', month: 'short' })}</span>}
          </li>
        );
      })}
    </ol>
  );
}

export function OrderSummary({ order }: { order: Order }) {
  return (
    <div className="rounded-card border border-line">
      <ul className="divide-y divide-line px-5">
        {order.items.map((it, i) => (
          <li key={i} className="flex justify-between gap-3 py-3"><span>{it.name} <span className="text-bark">· {it.weight} × {it.qty}</span></span><span className="tabular-nums">{rs(it.price * it.qty)}</span></li>
        ))}
      </ul>
      <dl className="space-y-1 border-t border-line bg-oat/50 px-5 py-4 text-[15px]">
        <div className="flex justify-between"><dt className="text-bark">Subtotal</dt><dd className="tabular-nums">{rs(order.subtotal)}</dd></div>
        {order.discount > 0 && <div className="flex justify-between"><dt className="text-bark">Coupon {order.coupon}</dt><dd className="tabular-nums">− {rs(order.discount)}</dd></div>}
        <div className="flex justify-between"><dt className="text-bark">Delivery</dt><dd className="tabular-nums">{order.deliveryFee ? rs(order.deliveryFee) : 'Free'}</dd></div>
        <div className="flex justify-between pt-1 font-semibold"><dt>Total, cash on delivery</dt><dd className="tabular-nums">{rs(order.total)}</dd></div>
      </dl>
    </div>
  );
}

