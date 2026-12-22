'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useRef, useState } from 'react';
import clsx from 'clsx';
import { Check, Plus, Truck } from '@phosphor-icons/react';
import { avgRating, rs, useStore } from '@/lib/store';
import { ProductCard } from '@/components/ProductCard';
import { ReviewCard } from '@/components/ReviewCard';
import { ScoopJar } from '@/components/ScoopJar';
import { Field, ProductImage, QtyStepper, Stamp, Stars, WeightPills, fallbackKind, perKg } from '@/components/ui';
import { flyToCart } from '@/components/Fly';
import { useHydrated } from '@/components/Providers';
import { BulkChat } from '@/components/BulkChat';

const jarColor: Record<string, string> = { almond: '#A9693A', cashew: '#E6CB93', pistachio: '#9BAE57', walnut: '#B9844F', raisin: '#A2702A', date: '#5E2F18', apricot: '#E7913C', fig: '#B88555' };

export default function ProductPage() {
  const { slug } = useParams<{ slug: string }>();
  const s = useStore();
  const hydrated = useHydrated();
  const product = s.products.find((p) => p.slug === slug && (p.visible || s.admin));
  const [vid, setVid] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  const [img, setImg] = useState(0);
  const [added, setAdded] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const mobileBtn = useRef<HTMLButtonElement>(null);

  if (!product) {
    return (
      <div className="wrap py-24 text-center">
        {hydrated ? (
          <>
            <p className="font-hand text-[24px] text-bark">We couldn’t find that one.</p>
            <Link href="/shop" className="btn-primary mt-6">Back to the shop</Link>
          </>
        ) : <p className="text-bark">Loading…</p>}
      </div>
    );
  }

  const v = product.variants.find((x) => x.id === vid) ?? product.variants.find((x) => x.stock > 0) ?? product.variants[0];
  const kind = fallbackKind(product.categoryId, product.heapKind);
  const maxG = Math.max(...product.variants.map((x) => x.grams));
  const { avg, count } = avgRating(s.reviews, product.id);
  const approved = s.reviews.filter((r) => r.productId === product.id && r.approved);
  const related = s.products.filter((p) => p.visible && p.id !== product.id && (p.categoryId === product.categoryId || p.popularity > 85)).sort((a, b) => (b.categoryId === product.categoryId ? 1 : 0) - (a.categoryId === product.categoryId ? 1 : 0) || b.popularity - a.popularity).slice(0, 4);
  const cat = s.categories.find((c) => c.id === product.categoryId);

  const add = (el: HTMLButtonElement | null) => {
    s.addToCart({ productId: product.id, variantId: v.id }, qty);
    flyToCart(el, kind);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };
  const addLabel = v.stock <= 0 ? 'Out of stock' : added ? 'Added' : `Add to cart · ${rs(v.price * qty)}`;

  return (
    <div className="pb-24 lg:pb-0">
      <div className="wrap pt-6 lg:pt-10">
        <nav className="label mb-4" aria-label="Breadcrumb">
          <Link href="/" className="hover:underline">Home</Link> / <Link href={`/shop/${cat?.slug}`} className="hover:underline">{cat?.name}</Link> / {product.name}
        </nav>
        <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
          {/* gallery */}
          <div>
            <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto rounded-card lg:block lg:overflow-visible [scrollbar-width:none]">
              {product.images.map((im, i) => (
                <ProductImage key={i} src={im.src} alt={im.alt} kind={kind} className={clsx('aspect-square w-full shrink-0 snap-center rounded-card border border-line', i !== img && 'lg:hidden')} />
              ))}
            </div>
            {product.images.length > 1 && (
              <div className="mt-3 hidden gap-3 lg:flex">
                {product.images.map((im, i) => (
                  <button key={i} onClick={() => setImg(i)} aria-label={`Photo ${i + 1}`} className={clsx('h-20 w-20 overflow-hidden rounded-lg border-2', i === img ? 'border-terracotta' : 'border-line')}>
                    <ProductImage src={im.src} alt="" kind={kind} className="h-full w-full" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* buy box */}
          <div>
            {product.badge && <Stamp className="mb-3">{product.badge}</Stamp>}
            <h1 className="h1">{product.name} <span className="text-bark font-bold">· {product.local}</span></h1>
            <div><span className="urdu mt-1 text-[16px]" lang="ur">{product.urdu}</span></div>
            <div className="mt-2">{count > 0 ? <a href="#reviews"><Stars value={avg} count={count} /></a> : <span className="text-[14px] text-bark">No reviews yet</span>}</div>
            <p className="mt-4 text-[17px] leading-7">{product.description}</p>

            <div className="mt-6 flex items-baseline gap-3">
              <span className="font-display text-[34px] font-extrabold tabular-nums">{rs(v.price)}</span>
              {v.compareAt ? <span className="text-raisin line-through tabular-nums">{rs(v.compareAt)}</span> : null}
              <span className="text-[14px] text-bark tabular-nums">{perKg(v)}</span>
            </div>

            <div className="mt-5 flex flex-wrap items-end justify-between gap-5 border-y border-line py-5">
              <div>
                <p className="label mb-2">Weight</p>
                <WeightPills variants={product.variants} value={v.id} onChange={(id) => setVid(id)} />
                {v.stock > 0 && v.stock < 10 && <p className="mt-2 text-[13px] text-raisin">Only {v.stock} left at this weight</p>}
              </div>
              <ScoopJar fraction={v.grams / maxG} color={jarColor[kind]} label={`${v.label} of ${product.local.toLowerCase()}`} />
            </div>

            <div className="mt-5 flex gap-3">
              <QtyStepper value={qty} onChange={setQty} />
              <button ref={btn} disabled={v.stock <= 0} onClick={() => add(btn.current)} className={clsx('btn flex-1', added ? 'bg-pistachio text-white' : 'bg-terracotta text-white hover:bg-terracotta-dark')}>
                {added ? <Check size={18} weight="bold" /> : <Plus size={18} weight="bold" />} {addLabel}
              </button>
            </div>
            <p className="mt-3 flex items-center gap-2 text-[14px] text-bark"><Truck size={18} /> Cash on delivery · Delivered in 2–4 days</p>
            {v.grams * qty > s.settings.bulkFromGrams ? (
              <BulkChat className="mt-4" items={[{ name: product.name, grams: v.grams * qty, price: v.price * qty }]} />
            ) : (
              <p className="mt-2 text-[14px] text-bark">Need more than {s.settings.bulkFromGrams >= 1000 ? `${s.settings.bulkFromGrams / 1000}kg` : `${s.settings.bulkFromGrams}g`}? Pick a bigger quantity to chat with {s.settings.sellerName} about a bulk price.</p>
            )}
          </div>
        </div>
      </div>

      {/* details: three sections on one page, not tabs */}
      <div className="wrap section grid gap-10 lg:grid-cols-3">
        <section>
          <h2 className="font-display text-[22px] font-extrabold">About this product</h2>
          <dl className="mt-3 space-y-3">
            <div><dt className="label">Origin</dt><dd>{product.origin}</dd></div>
            <div><dt className="label">Taste</dt><dd>{product.taste}</dd></div>
            <div><dt className="label">How people use it</dt><dd>{product.uses}</dd></div>
          </dl>
        </section>
        <section>
          <h2 className="font-display text-[22px] font-extrabold">Nutrition per 100g</h2>
          <table className="mt-3 w-full text-[15px]">
            <tbody>
              {product.nutrition.map((n) => (
                <tr key={n.label} className="border-b border-line"><td className="py-2 text-bark">{n.label}</td><td className="py-2 text-right tabular-nums">{n.value}</td></tr>
              ))}
            </tbody>
          </table>
        </section>
        <section>
          <h2 className="font-display text-[22px] font-extrabold">Storage</h2>
          <p className="mt-3">{product.storage}</p>
        </section>
      </div>

      {/* reviews */}
      <section id="reviews" className="border-t border-line bg-oat/60">
        <div className="wrap section grid gap-10 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <h2 className="h2">Reviews</h2>
            {count > 0 ? (
              <p className="mt-1 flex items-center gap-2"><span className="font-display text-[28px] font-extrabold">{avg.toFixed(1)}</span><Stars value={avg} size={18} /> <span className="text-bark">from {count} review{count > 1 ? 's' : ''}</span></p>
            ) : <p className="mt-1 text-bark">Be the first to review this.</p>}
            <div className="mt-6 grid gap-4">
              {approved.map((r) => <ReviewCard key={r.id} r={r} />)}
            </div>
          </div>
          <ReviewForm productId={product.id} />
        </div>
      </section>

      {/* goes well with */}
      {related.length > 0 && (
        <section className="wrap section">
          <h2 className="h2 mb-6">Goes well with</h2>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-5">{related.map((p) => <ProductCard key={p.id} product={p} />)}</div>
        </section>
      )}

      {/* sticky add bar on phones */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t border-line bg-paper px-4 py-3 lg:hidden">
        <div className="min-w-0 flex-1 leading-5">
          <p className="truncate font-semibold">{product.name} · {v.label}</p>
          <p className="text-[14px] tabular-nums text-bark">{rs(v.price)}</p>
        </div>
        <button ref={mobileBtn} disabled={v.stock <= 0} onClick={() => add(mobileBtn.current)} className={clsx('btn h-12 px-5', added ? 'bg-pistachio text-white' : 'bg-terracotta text-white')}>
          {v.stock <= 0 ? 'Out of stock' : added ? 'Added' : 'Add to cart'}
        </button>
      </div>
    </div>
  );
}

function ReviewForm({ productId }: { productId: string }) {
  const addReview = useStore((s) => s.addReview);
  const [f, setF] = useState({ name: '', city: '', stars: 0, text: '' });
  const [err, setErr] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);
  if (done) return (
    <div className="h-fit rounded-card border border-line bg-paper p-6">
      <p className="font-hand text-[22px]">Shukriya!</p>
      <p className="text-bark">Your review will show here once we’ve read it, usually within a day.</p>
    </div>
  );
  return (
    <form
      className="h-fit space-y-4 rounded-card border border-line bg-paper p-5 lg:p-6"
      onSubmit={(e) => {
        e.preventDefault();
        const er: Record<string, string> = {};
        if (f.name.trim().length < 2) er.name = 'Please write your first name.';
        if (f.city.trim().length < 2) er.city = 'Which city are you in?';
        if (!f.stars) er.stars = 'Pick from 1 to 5 stars.';
        if (f.text.trim().length < 10) er.text = 'A few more words, please (at least 10 letters).';
        setErr(er);
        if (Object.keys(er).length) return;
        addReview({ productId, name: f.name.trim(), city: f.city.trim(), stars: f.stars, text: f.text.trim() });
        setDone(true);
      }}
      noValidate
    >
      <h3 className="font-display text-[22px] font-extrabold">Write a review</h3>
      <div className="grid grid-cols-2 gap-3">
        <Field label="First name" htmlFor="rv-name" error={err.name}><input id="rv-name" className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
        <Field label="City" htmlFor="rv-city" error={err.city}><input id="rv-city" className="input" value={f.city} onChange={(e) => setF({ ...f, city: e.target.value })} /></Field>
      </div>
      <fieldset>
        <legend className="mb-1.5 text-[14px] font-semibold">Stars</legend>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} type="button" aria-label={`${n} star${n > 1 ? 's' : ''}`} aria-pressed={f.stars === n} onClick={() => setF({ ...f, stars: n })} className="grid h-11 w-11 place-items-center rounded-full hover:bg-oat">
              <svg viewBox="0 0 24 24" className={clsx('h-7 w-7', n <= f.stars ? 'fill-apricot' : 'fill-line')}><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z" /></svg>
            </button>
          ))}
        </div>
        {err.stars && <p className="text-[13px] text-raisin">{err.stars}</p>}
      </fieldset>
      <Field label="Your review" htmlFor="rv-text" error={err.text}>
        <textarea id="rv-text" rows={4} className="input h-auto py-3" value={f.text} onChange={(e) => setF({ ...f, text: e.target.value })} />
      </Field>
      <button className="btn-primary w-full">Send review</button>
      <p className="text-[13px] text-bark">We read every review before it goes up.</p>
    </form>
  );
}
