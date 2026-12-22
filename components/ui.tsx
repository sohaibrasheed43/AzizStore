'use client';

import clsx from 'clsx';
import { Minus, Plus, Star } from '@phosphor-icons/react';
import { useEffect, useRef, useState } from 'react';
import type { HeapKind, Variant } from '@/lib/types';
import { FruitArt } from './FruitArt';
import { rs } from '@/lib/store';

export function Stamp({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={clsx('inline-block -rotate-2 rounded-[4px] border border-walnut/25 bg-apricot px-2 py-[3px] text-[11px] font-bold uppercase tracking-[0.08em] leading-none text-walnut', className)}>
      {children}
    </span>
  );
}

export function Stars({ value, count, size = 14 }: { value: number; count?: number; size?: number }) {
  return (
    <span className="inline-flex items-center gap-1 text-[13px] text-bark">
      <span className="inline-flex" aria-label={`${value.toFixed(1)} out of 5 stars`}>
        {[1, 2, 3, 4, 5].map((i) => (
          <Star key={i} size={size} weight={i <= Math.round(value) ? 'fill' : 'regular'} className={i <= Math.round(value) ? 'text-apricot' : 'text-line'} />
        ))}
      </span>
      {count !== undefined && <span className="tabular-nums">({count})</span>}
    </span>
  );
}

export function QtyStepper({ value, onChange, small }: { value: number; onChange: (n: number) => void; small?: boolean }) {
  return (
    <div className={clsx('inline-flex items-center rounded-card border border-line bg-paper', small ? 'h-9' : 'h-10')}>
      <button type="button" aria-label="Less" className="grid h-full w-10 place-items-center text-walnut hover:bg-oat rounded-l-card" onClick={() => onChange(Math.max(1, value - 1))}>
        <Minus size={16} />
      </button>
      <span className="w-8 text-center font-semibold tabular-nums" aria-live="polite">{value}</span>
      <button type="button" aria-label="More" className="grid h-full w-10 place-items-center text-walnut hover:bg-oat rounded-r-card" onClick={() => onChange(Math.min(20, value + 1))}>
        <Plus size={16} />
      </button>
    </div>
  );
}

export function WeightPills({ variants, value, onChange, size = 'md' }: { variants: Variant[]; value: string; onChange: (id: string) => void; size?: 'sm' | 'md' }) {
  return (
    <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Weight">
      {variants.map((v) => {
        const out = v.stock <= 0;
        const on = v.id === value;
        return (
          <button
            key={v.id}
            type="button"
            role="radio"
            aria-checked={on}
            disabled={out}
            title={out ? `${v.label} is out of stock` : undefined}
            onClick={() => onChange(v.id)}
            className={clsx(
              'rounded-full border px-3 font-medium tabular-nums transition-colors duration-150',
              size === 'sm' ? 'h-8 text-[13px]' : 'h-9 text-[14px]',
              on ? 'border-terracotta text-terracotta bg-paper ring-1 ring-terracotta' : 'border-line text-walnut hover:border-bark',
              out && 'line-through text-bark/60 hover:border-line cursor-not-allowed',
            )}
          >
            {v.label}
          </button>
        );
      })}
    </div>
  );
}

export const perKg = (v: Variant) => `${rs((v.price / v.grams) * 1000)} / kg`;

export function HandUnderline({ children }: { children: React.ReactNode }) {
  return (
    <span className="hand-underline">
      {children}
      <svg viewBox="0 0 200 20" preserveAspectRatio="none" aria-hidden>
        <path d="M3 13 C40 6 80 5 120 8 C150 10 175 12 197 7" stroke="#B5562B" strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M20 17 C70 12 120 13 170 14" stroke="#B5562B" strokeWidth="2.2" fill="none" strokeLinecap="round" opacity="0.6" />
      </svg>
    </span>
  );
}

export function AlmondDoodle({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 60 80" className={className} aria-hidden>
      <path d="M30 4 C46 16 52 36 48 54 C44 70 36 76 30 76 C24 76 15 70 12 54 C8 36 14 16 30 4Z" fill="none" stroke="#7A6656" strokeWidth="2" strokeLinecap="round" />
      <path d="M26 16 C22 32 22 50 26 66 M34 14 C36 30 36 50 33 68" fill="none" stroke="#7A6656" strokeWidth="1.4" strokeLinecap="round" opacity="0.7" />
    </svg>
  );
}

export function ProductImage({ src, alt, kind, className, imgClassName }: { src?: string; alt: string; kind: HeapKind; className?: string; imgClassName?: string }) {
  const [failed, setFailed] = useState(false);
  const img = useRef<HTMLImageElement>(null);
  useEffect(() => { setFailed(false); }, [src]);
  useEffect(() => { const i = img.current; if (i && i.complete && i.naturalWidth === 0) setFailed(true); }, [src]);
  return (
    <div className={clsx('relative overflow-hidden bg-oat', className)}>
      {/* drawn fallback shows while the photo loads, or if it can't load */}
      <div className="absolute inset-0 grid place-items-center">
        <FruitArt kind={kind} className="w-2/5 opacity-80" />
      </div>
      {src && !failed && (
        // eslint-disable-next-line @next/next/no-img-element
        <img ref={img} src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} className={clsx('absolute inset-0 h-full w-full object-cover', imgClassName)} />
      )}
    </div>
  );
}

export const fallbackKind = (categoryId: string, heapKind?: HeapKind | null): HeapKind =>
  heapKind ?? ({ 'c-nuts': 'almond', 'c-dried': 'date', 'c-seeds': 'pistachio', 'c-gifts': 'walnut', 'c-mixes': 'cashew' } as Record<string, HeapKind>)[categoryId] ?? 'almond';

export function Field({ label, error, hint, children, htmlFor }: { label: string; error?: string; hint?: string; children: React.ReactNode; htmlFor: string }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="block text-[14px] font-semibold text-walnut">{label}</label>
      {children}
      {error ? <p className="text-[13px] text-raisin" role="alert">{error}</p> : hint ? <p className="text-[13px] text-bark">{hint}</p> : null}
    </div>
  );
}
