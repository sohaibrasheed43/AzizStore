'use client';

import { useStore } from '@/lib/store';
import { ProductImage } from './ui';

// Static pages: a single 680px text column with one photo at most.
export function TextPage({ title, kicker, photo, children }: { title: string; kicker?: string; photo?: { src: string; alt: string }; children: React.ReactNode }) {
  return (
    <article className="mx-auto w-full max-w-[680px] px-5 pb-20 pt-10 lg:pt-14">
      {kicker && <p className="font-hand text-[20px] text-terracotta -rotate-1">{kicker}</p>}
      <h1 className="h1">{title}</h1>
      {photo && <ProductImage src={photo.src} alt={photo.alt} kind="almond" className="mt-8 aspect-[16/10] rounded-card border border-line" />}
      <div className="mt-8 space-y-5 text-[17px] leading-7 [&_h2]:mt-10 [&_h2]:font-display [&_h2]:text-[22px] [&_h2]:font-extrabold [&_a]:text-terracotta [&_a]:underline">{children}</div>
    </article>
  );
}

export function useSettings() { return useStore((s) => s.settings); }
