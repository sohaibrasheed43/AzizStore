'use client';

import Link from 'next/link';
import { ArrowRight, Package, Truck, Scales } from '@phosphor-icons/react';
import { useStore } from '@/lib/store';
import { Heap } from '@/components/Heap';
import { ProductCard } from '@/components/ProductCard';
import { DealCard } from '@/components/DealCard';
import { ReviewCard } from '@/components/ReviewCard';
import { HandUnderline, ProductImage, Stamp } from '@/components/ui';
import { unsplashWide } from '@/lib/seed';

export default function Home() {
  const s = useStore();
  const cats = [...s.categories].sort((a, b) => a.sort - b.sort);
  const best = s.products.filter((p) => p.visible && p.categoryId !== 'c-gifts').sort((a, b) => b.popularity - a.popularity).slice(0, 8);
  const gifts = s.products.filter((p) => p.visible && p.categoryId === 'c-gifts').slice(0, 3);
  const reviews = s.reviews.filter((r) => r.approved).slice(0, 3);
  const tilts = [-2.2, 1.6, -1.2, 2];
  const offsets = [36, 0, 24, 8];

  return (
    <>
      {/* HERO */}
      <section className="wrap grid items-center gap-6 pb-12 pt-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-10 lg:pb-16 lg:pt-12">
        <div className="max-w-[520px]">
          <Stamp className="mb-5">Fresh this week</Stamp>
          <h1 className="h-display">
            Fresh dry fruits, <HandUnderline>weighed</HandUnderline> the way you like.
          </h1>
          <p className="mt-5 max-w-[420px] text-[17px] leading-7 text-bark">
            Quarter kilo or a full kilo, we weigh and seal your order the day you place it. Pay the rider when it arrives.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-4">
            <Link href="/shop" className="btn-primary px-8">Shop all <ArrowRight size={18} /></Link>
            <span className="font-hand text-[18px] text-bark -rotate-2">or point at the pile <span className="lg:hidden">↓</span><span className="hidden lg:inline">→</span></span>
          </div>
        </div>
        <div className="-mx-2 lg:mx-0">
          <Heap />
        </div>
      </section>

      {/* CATEGORIES: one big, four small */}
      <section className="wrap section pt-4 lg:pt-6">
        <div className="mb-6 flex items-end justify-between">
          <h2 className="h2">Shop by category</h2>
          <Link href="/shop" className="font-semibold text-terracotta hover:underline">See everything</Link>
        </div>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:grid-rows-2 lg:gap-4">
          {cats.map((c, i) => (
            <Link key={c.id} href={`/shop/${c.slug}`} className={`group relative overflow-hidden rounded-card border border-line ${i === 0 ? 'col-span-2 row-span-2 aspect-[4/3] lg:aspect-auto' : 'aspect-square lg:aspect-[4/3]'}`}>
              <div className="absolute inset-0">
                <ProductImage src={c.image} alt={c.name} kind={(['almond', 'date', 'pistachio', 'walnut', 'cashew'] as const)[i % 5]} className="h-full w-full" imgClassName="transition-transform duration-300 group-hover:scale-[1.03]" />
              </div>
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-walnut/75 to-transparent p-4 pt-12 text-paper">
                <p className={`font-display font-extrabold ${i === 0 ? 'text-[28px] lg:text-[36px]' : 'text-[20px]'}`}>{c.name}</p>
                {i === 0 && <p className="text-paper/85">{c.blurb}</p>}
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* BEST SELLERS */}
      <section className="wrap section pt-0">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h2 className="h2">Best sellers</h2>
            <p className="text-bark">What Lahore has been ordering this month.</p>
          </div>
          <Link href="/shop" className="hidden sm:block font-semibold text-terracotta hover:underline">Shop all</Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-5">
          {best.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      {/* DEALS: index cards */}
      <section id="deals" className="scroll-mt-20 border-y border-line bg-[#F6EFE3]">
        <div className="wrap section">
          <div className="mb-14 max-w-[560px]">
            <p className="font-hand text-[20px] text-terracotta -rotate-1">pinned on the shop wall</p>
            <h2 className="h2">This week’s deals</h2>
            <p className="mt-1 text-bark">A few bundles we put together. Tap a card to flip it and see what’s inside.</p>
          </div>
          <div className="grid gap-x-6 gap-y-16 sm:grid-cols-2 lg:grid-cols-4">
            {s.deals.map((d, i) => (
              <DealCard key={d.id} deal={d} tilt={tilts[i % 4]} offset={offsets[i % 4]} />
            ))}
          </div>
        </div>
      </section>

      {/* OUR PROMISE */}
      <section className="wrap section">
        <div className="grid items-center gap-8 lg:grid-cols-[1.3fr_1fr] lg:gap-14">
          <ProductImage src={unsplashWide('1784123476723-43608e045a61')} alt="A grocer’s window with dried fruit and handwritten prices" kind="almond" className="aspect-[16/10] rounded-card border border-line" />
          <div>
            <h2 className="h2">Our promise</h2>
            <p className="mt-2 text-bark">Three things we don’t bend on, whether you order 250g or a wedding’s worth.</p>
            <ul className="mt-7 space-y-6">
              {[
                [Scales, 'Packed after you order', 'Nothing sits in a warehouse. We weigh your order on the shop scale the same day.'],
                [Package, 'Sealed fresh bags', 'Zip-lock kraft pouches, heat sealed, with the packing date written on the back.'],
                [Truck, 'Cash on delivery', 'Check the bag at the door, then pay the rider. No cards, no accounts.'],
              ].map(([Icon, t, d]) => {
                const I = Icon as typeof Scales;
                return (
                  <li key={t as string} className="flex gap-4">
                    <I size={24} className="mt-0.5 shrink-0 text-terracotta" />
                    <div>
                      <p className="font-semibold">{t as string}</p>
                      <p className="text-bark">{d as string}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>

      {/* GIFT BOXES */}
      <section className="border-y border-line bg-oat">
        <div className="wrap section">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <h2 className="h2">Gift boxes</h2>
              <p className="text-bark">For Eid, weddings and the winter visits. We add a handwritten card.</p>
            </div>
            <Link href="/shop/gift-boxes" className="hidden sm:block font-semibold text-terracotta hover:underline">All gift boxes</Link>
          </div>
          <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr] lg:grid-rows-2">
            {gifts.map((g, i) => (
              <Link key={g.id} href={`/products/${g.slug}`} className={`group grid overflow-hidden rounded-card border border-line bg-paper ${i === 0 ? 'lg:row-span-2' : 'sm:grid-cols-[180px_1fr]'}`}>
                <ProductImage src={g.images[0].src} alt={g.images[0].alt} kind="walnut" className={i === 0 ? 'aspect-[4/3] lg:aspect-auto lg:min-h-[340px]' : 'aspect-[4/3] sm:aspect-auto sm:h-full'} imgClassName="transition-transform duration-300 group-hover:scale-[1.03]" />
                <div className="flex flex-col justify-center p-5">
                  <p className="font-hand text-[16px] text-terracotta">{['for Eid', 'for weddings', 'for winter'][i]}</p>
                  <p className="font-display text-[22px] font-extrabold">{g.name}</p>
                  <p className="text-bark">{g.description}</p>
                  <p className="mt-2 font-semibold tabular-nums">from Rs {Math.min(...g.variants.map((v) => v.price)).toLocaleString('en-PK')}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* REVIEWS */}
      <section className="wrap section">
        <h2 className="h2 mb-6">What customers say</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {reviews.map((r) => <ReviewCard key={r.id} r={r} product={s.products.find((p) => p.id === r.productId)?.name} />)}
        </div>
      </section>
    </>
  );
}
