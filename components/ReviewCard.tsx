import type { Review } from '@/lib/types';
import { Stars } from './ui';

export function ReviewCard({ r, product }: { r: Review; product?: string }) {
  return (
    <figure className="flex h-full flex-col gap-3 rounded-card border border-line bg-paper p-5">
      <Stars value={r.stars} />
      <blockquote className="font-display text-[18px] italic leading-7 text-walnut">“{r.text}”</blockquote>
      <figcaption className="mt-auto text-[14px] text-bark">
        {r.name}, {r.city}{product ? <> · on <span className="text-walnut">{product}</span></> : null}
      </figcaption>
    </figure>
  );
}
