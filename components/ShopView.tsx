'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import clsx from 'clsx';
import { Faders, X } from '@phosphor-icons/react';
import { inStock, lowestVariant, useStore } from '@/lib/store';
import { ProductCard } from './ProductCard';

const priceBands = [
  { id: 'u1000', label: 'Under Rs 1,000', test: (n: number) => n < 1000 },
  { id: '1to3', label: 'Rs 1,000 – 3,000', test: (n: number) => n >= 1000 && n <= 3000 },
  { id: 'o3000', label: 'Over Rs 3,000', test: (n: number) => n > 3000 },
];
const weights = ['250g', '500g', '1kg'];

export function ShopView({ categorySlug }: { categorySlug?: string }) {
  const s = useStore();
  const cats = [...s.categories].sort((a, b) => a.sort - b.sort);
  const current = cats.find((c) => c.slug === categorySlug);
  const [sort, setSort] = useState<'popular' | 'low' | 'high' | 'new'>('popular');
  const [band, setBand] = useState<string | null>(null);
  const [weight, setWeight] = useState<string | null>(null);
  const [stockOnly, setStockOnly] = useState(false);
  const [shown, setShown] = useState(12);
  const [sheet, setSheet] = useState(false);

  const list = useMemo(() => {
    let l = s.products.filter((p) => p.visible && (!current || p.categoryId === current.id));
    if (band) { const b = priceBands.find((x) => x.id === band)!; l = l.filter((p) => b.test(lowestVariant(p).price)); }
    if (weight) l = l.filter((p) => p.variants.some((v) => v.label === weight && v.stock > 0));
    if (stockOnly) l = l.filter(inStock);
    const by = { popular: (a: typeof l[0], b: typeof l[0]) => b.popularity - a.popularity, low: (a: typeof l[0], b: typeof l[0]) => lowestVariant(a).price - lowestVariant(b).price, high: (a: typeof l[0], b: typeof l[0]) => lowestVariant(b).price - lowestVariant(a).price, new: (a: typeof l[0], b: typeof l[0]) => b.createdAt.localeCompare(a.createdAt) }[sort];
    return [...l].sort(by);
  }, [s.products, current, band, weight, stockOnly, sort]);

  const active = [band, weight, stockOnly ? 'stock' : null].filter(Boolean).length;
  const clear = () => { setBand(null); setWeight(null); setStockOnly(false); };

  const filters = (
    <div className="space-y-7">
      <fieldset>
        <legend className="label mb-2 uppercase tracking-wider">Category</legend>
        <ul className="space-y-0.5">
          <li><Link href="/shop" className={clsx('block rounded-lg px-2 py-1.5 hover:bg-oat', !current && 'font-semibold text-terracotta')}>All dry fruits</Link></li>
          {cats.map((c) => (
            <li key={c.id}><Link href={`/shop/${c.slug}`} className={clsx('block rounded-lg px-2 py-1.5 hover:bg-oat', current?.id === c.id && 'font-semibold text-terracotta')}>{c.name}</Link></li>
          ))}
        </ul>
      </fieldset>
      <fieldset>
        <legend className="label mb-2 uppercase tracking-wider">Price (from)</legend>
        <div className="space-y-1">
          {priceBands.map((b) => (
            <label key={b.id} className="flex min-h-[40px] cursor-pointer items-center gap-2.5 px-2">
              <input type="radio" name="band" checked={band === b.id} onChange={() => setBand(b.id)} className="h-4 w-4 accent-terracotta" />
              {b.label}
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="label mb-2 uppercase tracking-wider">Weight available</legend>
        <div className="flex gap-1.5 px-1">
          {weights.map((w) => (
            <button key={w} type="button" aria-pressed={weight === w} onClick={() => setWeight(weight === w ? null : w)} className={clsx('h-9 rounded-full border px-3.5 text-[14px] font-medium', weight === w ? 'border-terracotta text-terracotta ring-1 ring-terracotta' : 'border-line hover:border-bark')}>{w}</button>
          ))}
        </div>
      </fieldset>
      <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 px-2">
        <input type="checkbox" checked={stockOnly} onChange={(e) => setStockOnly(e.target.checked)} className="h-4 w-4 accent-terracotta" />
        In stock only
      </label>
      {active > 0 && <button onClick={clear} className="px-2 text-[14px] text-bark underline">Clear filters</button>}
    </div>
  );

  return (
    <div className="wrap pb-16 pt-8 lg:pt-12">
      <nav className="label mb-3" aria-label="Breadcrumb"><Link href="/" className="hover:underline">Home</Link> / {current ? <><Link href="/shop" className="hover:underline">Shop</Link> / {current.name}</> : 'Shop'}</nav>
      <h1 className="h1">{current?.name ?? 'All dry fruits'}</h1>
      <p className="mt-1 text-bark">{current?.blurb ?? 'Everything in the shop, weighed fresh to order.'}</p>

      <div className="mt-6 flex items-center justify-between gap-3 border-y border-line py-3">
        <button className="btn-secondary btn-sm lg:hidden" onClick={() => setSheet(true)}><Faders size={18} /> Filters{active ? ` (${active})` : ''}</button>
        <span className="hidden lg:block text-[14px] text-bark">{list.length} products</span>
        <label className="flex items-center gap-2 text-[14px]">
          <span className="text-bark">Sort</span>
          <select value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} className="h-10 rounded-card border border-line bg-oat px-3 font-medium outline-none focus:ring-2 focus:ring-terracotta">
            <option value="popular">Popular</option>
            <option value="low">Price low–high</option>
            <option value="high">Price high–low</option>
            <option value="new">Newest</option>
          </select>
        </label>
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[220px_1fr]">
        <aside className="hidden lg:block">{filters}</aside>
        <div>
          {list.length === 0 ? (
            <div className="rounded-card border border-dashed border-line p-10 text-center">
              <p className="font-hand text-[22px] text-bark">Nothing matches those filters.</p>
              <button onClick={clear} className="btn-secondary btn-sm mt-4">Clear filters</button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4 lg:gap-4">
              {list.slice(0, shown).map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
          {list.length > shown && (
            <div className="mt-8 text-center">
              <button className="btn-secondary" onClick={() => setShown(shown + 12)}>Load more</button>
            </div>
          )}
        </div>
      </div>

      {sheet && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal aria-label="Filters">
          <div className="absolute inset-0 bg-walnut/40" onClick={() => setSheet(false)} />
          <div className="absolute inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto rounded-t-[20px] bg-paper p-5 shadow-drawer animate-sheetup">
            <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-line" />
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-[22px] font-extrabold">Filters</h2>
              <button aria-label="Close filters" onClick={() => setSheet(false)} className="grid h-11 w-11 place-items-center"><X size={22} /></button>
            </div>
            {filters}
            <button className="btn-primary mt-6 w-full" onClick={() => setSheet(false)}>Show {list.length} products</button>
          </div>
        </div>
      )}
    </div>
  );
}
