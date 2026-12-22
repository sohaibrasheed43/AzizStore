'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import clsx from 'clsx';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowCounterClockwise, Check, Plus } from '@phosphor-icons/react';
import type { Deal } from '@/lib/types';
import { rs, useStore } from '@/lib/store';
import { ProductImage } from './ui';
import { flyToCart } from './Fly';
import { FruitArt } from './FruitArt';

/*
  "Recipe card" deal: an index card with a tab, ruled title area, handwritten title,
  a strip of tape over the photo and a footer row. Hover straightens and lifts it,
  click (or Enter) flips it over to show what's inside and the price.
*/

const tints = {
  oat: { card: '#F2F0EC', tab: '#3B2A1E' },
  mist: { card: '#E5E9E8', tab: '#3B2A1E' },
  sage: { card: '#E9E8DC', tab: '#3B2A1E' },
};

export function DealCard({ deal, tilt = -2, offset = 0 }: { deal: Deal; tilt?: number; offset?: number }) {
  const products = useStore((s) => s.products);
  const addToCart = useStore((s) => s.addToCart);
  const [flipped, setFlipped] = useState(false);
  const [added, setAdded] = useState(false);
  const reduce = useReducedMotion();
  const btn = useRef<HTMLButtonElement>(null);
  const t = tints[deal.tint];

  const items = deal.items.map((it) => {
    const p = products.find((x) => x.id === it.productId);
    const v = p?.variants.find((x) => x.id === it.variantId);
    return { p, v, qty: it.qty };
  });
  const was = items.reduce((s, i) => s + (i.v?.price ?? 0) * i.qty, 0);
  const save = Math.max(0, was - deal.price);
  const available = items.every((i) => i.v && i.v.stock >= i.qty);
  const firstKind = items.find((i) => i.p?.heapKind)?.p?.heapKind ?? 'almond';
  const nameParts = deal.blurb;

  return (
    <div className="relative [perspective:1400px]" style={{ marginTop: offset }}>
      <motion.div
        className="relative cursor-pointer [transform-style:preserve-3d]"
        initial={false}
        animate={{ rotateY: flipped ? 180 : 0, rotate: flipped ? 0 : tilt }}
        whileHover={reduce ? undefined : { rotate: 0, y: -6 }}
        transition={{ duration: reduce ? 0 : 0.45, ease: [0.2, 0.7, 0.2, 1] }}
        onClick={() => setFlipped((f) => !f)}
        onKeyDown={(e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target === e.currentTarget) { e.preventDefault(); setFlipped((f) => !f); } }}
        role="button"
        tabIndex={0}
        aria-pressed={flipped}
        aria-label={`${deal.title} deal, ${rs(deal.price)}. ${flipped ? 'Showing details' : 'Press to see what is inside'}`}
      >
        {/* tab */}
        <div className={clsx('absolute -top-[30px] right-6 z-10 [backface-visibility:hidden]', flipped && 'pointer-events-none')}>
          <div className="h-[34px] px-6 pt-[7px] text-[13px] font-extrabold uppercase tracking-[0.1em] text-paper" style={{ background: t.tab, clipPath: 'polygon(8% 0, 92% 0, 100% 100%, 0 100%)', borderRadius: '8px 8px 0 0' }}>
            {deal.tab}
          </div>
        </div>

        {/* FRONT */}
        <div inert={flipped} className="relative overflow-visible shadow-[0_1px_0_rgba(59,42,30,0.08)] transition-shadow duration-200 hover:shadow-soft [backface-visibility:hidden]" style={{ background: t.card }}>
          <div
            className="px-6 pb-3 pt-7"
            style={{ backgroundImage: 'repeating-linear-gradient(to bottom, transparent 0, transparent 47px, #BFD6E6 47px, #BFD6E6 48px)', backgroundPosition: '0 14px' }}
          >
            <h3 className="min-h-[96px] font-hand text-[30px] leading-[48px] text-walnut">{deal.title}</h3>
          </div>
          <div className="relative">
            <span aria-hidden className="absolute -top-3 left-1/2 z-10 h-7 w-[46%] -translate-x-1/2 -rotate-2 bg-[#E9D9A6]/85 shadow-[0_1px_2px_rgba(0,0,0,0.08)]" style={{ clipPath: 'polygon(2% 8%, 98% 0, 100% 92%, 0 100%)' }} />
            <ProductImage src={deal.image} alt={deal.title} kind={firstKind} className="aspect-[4/3] mx-1.5" />
          </div>
          <div className="px-5 pb-4 pt-4">
            <p className="line-clamp-3 text-[16px] leading-[26px] text-walnut">
              <b className="font-semibold">{deal.title}.</b> {nameParts}
            </p>
            <div className="mt-4 flex items-center justify-between border-y border-walnut/15 py-2.5 text-[14px] text-walnut">
              <span>{deal.packLabel}</span>
              <span className="tabular-nums">{rs(deal.price)}</span>
            </div>
            <p className="mt-2 text-center font-hand text-[15px] text-bark">tap to flip · {deal.ends.toLowerCase()}</p>
          </div>
        </div>

        {/* BACK */}
        <div inert={!flipped} className="absolute inset-0 flex flex-col [backface-visibility:hidden] [transform:rotateY(180deg)]" style={{ background: t.card }}>
          <div className="px-6 pt-7 pb-2" style={{ backgroundImage: 'repeating-linear-gradient(to bottom, transparent 0, transparent 35px, #BFD6E6 35px, #BFD6E6 36px)', backgroundPosition: '0 10px' }}>
            <p className="font-hand text-[22px] leading-9">What’s inside</p>
          </div>
          <ul className="space-y-1 px-6">
            {items.map((i, k) => (
              <li key={k} className="flex items-center gap-3 border-b border-dashed border-walnut/15 py-2">
                {i.p?.heapKind ? <FruitArt kind={i.p.heapKind} className="h-7 w-7 shrink-0" /> : <span className="h-7 w-7 shrink-0 rounded-full bg-line" />}
                <div className="min-w-0 flex-1 leading-5">
                  {i.p ? <Link href={`/products/${i.p.slug}`} onClick={(e) => e.stopPropagation()} className="font-semibold hover:underline">{i.p.name}</Link> : 'Item'}
                  <span className="block text-[13px] text-bark">{i.p?.local} · {i.v?.label}{i.qty > 1 ? ` × ${i.qty}` : ''}</span>
                </div>
                <span className="text-[14px] text-bark tabular-nums line-through">{i.v ? rs(i.v.price * i.qty) : ''}</span>
              </li>
            ))}
          </ul>
          <div className="mt-auto space-y-3 px-6 pb-5 pt-4">
            <div className="flex items-end justify-between">
              <div>
                <p className="label">Deal price</p>
                <p className="font-display text-[30px] font-extrabold leading-9 tabular-nums">{rs(deal.price)}</p>
              </div>
              {save > 0 && (
                <span className="-rotate-3 rounded-[4px] border-2 border-raisin px-2 py-1 font-hand text-[17px] leading-5 text-raisin">
                  save {rs(save)}
                </span>
              )}
            </div>
            <button
              ref={btn}
              disabled={!available}
              onClick={(e) => {
                e.stopPropagation();
                addToCart({ dealId: deal.id });
                flyToCart(btn.current, firstKind);
                setAdded(true);
                setTimeout(() => setAdded(false), 1400);
              }}
              className={clsx('btn w-full', added ? 'bg-pistachio text-white' : 'bg-terracotta text-white hover:bg-terracotta-dark')}
            >
              {!available ? 'Back soon' : added ? (<><Check size={18} weight="bold" /> Added to cart</>) : (<><Plus size={18} weight="bold" /> Add this deal</>)}
            </button>
            <button onClick={(e) => { e.stopPropagation(); setFlipped(false); }} className="mx-auto flex items-center gap-1.5 text-[14px] text-bark hover:text-walnut">
              <ArrowCounterClockwise size={16} /> Flip back
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
