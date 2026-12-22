'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import clsx from 'clsx';
import { Check, Plus } from '@phosphor-icons/react';
import type { Product } from '@/lib/types';
import { avgRating, rs, useStore } from '@/lib/store';
import { ProductImage, Stamp, Stars, WeightPills, fallbackKind, perKg } from './ui';
import { flyToCart } from './Fly';

export function ProductCard({ product }: { product: Product }) {
  const reviews = useStore((s) => s.reviews);
  const addToCart = useStore((s) => s.addToCart);
  const firstInStock = product.variants.find((v) => v.stock > 0) ?? product.variants[0];
  const [vid, setVid] = useState(firstInStock.id);
  const [added, setAdded] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const v = product.variants.find((x) => x.id === vid)!;
  const { avg, count } = avgRating(reviews, product.id);
  const soldOut = product.variants.every((x) => x.stock <= 0);
  const kind = fallbackKind(product.categoryId, product.heapKind);

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-card border border-line bg-paper transition-shadow duration-200 hover:shadow-soft">
      <Link href={`/products/${product.slug}`} className="relative block" aria-label={`${product.name}, ${product.local}`}>
        <ProductImage
          src={product.images[0]?.src}
          alt={product.images[0]?.alt ?? product.name}
          kind={kind}
          className="aspect-square"
          imgClassName="transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
        {product.badge && <Stamp className="absolute left-3 top-3">{product.badge}</Stamp>}
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-3 sm:p-4">
        <div>
          <h3 className="text-[16px] sm:text-[18px] font-semibold leading-6">
            <Link href={`/products/${product.slug}`} className="hover:text-terracotta">{product.name}</Link>
          </h3>
          <p className="text-[13px] text-bark leading-5">{product.local} <span className="font-urdu text-[12px]" lang="ur">· {product.urdu}</span></p>
        </div>
        {count > 0 ? <Stars value={avg} count={count} /> : <span className="text-[13px] text-bark">New this season</span>}
        <div className="flex items-baseline gap-2">
          <span className="price">{rs(v.price)}</span>
          {v.compareAt ? <span className="text-[14px] text-raisin line-through tabular-nums">{rs(v.compareAt)}</span> : null}
        </div>
        <p className="-mt-1.5 text-[12px] text-bark tabular-nums">{perKg(v)}</p>
        <WeightPills size="sm" variants={product.variants} value={vid} onChange={setVid} />
        <button
          ref={btn}
          disabled={soldOut || v.stock <= 0}
          onClick={() => {
            addToCart({ productId: product.id, variantId: v.id });
            flyToCart(btn.current, kind);
            setAdded(true);
            setTimeout(() => setAdded(false), 1400);
          }}
          className={clsx('btn mt-auto h-11 w-full text-[15px]', added ? 'bg-pistachio text-white' : 'bg-terracotta text-white hover:bg-terracotta-dark')}
        >
          {soldOut ? 'Back soon' : added ? (<><Check size={18} weight="bold" /> Added</>) : (<><Plus size={18} weight="bold" /> Add {v.label}</>)}
        </button>
      </div>
    </article>
  );
}
