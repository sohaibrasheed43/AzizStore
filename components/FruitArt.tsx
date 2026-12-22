import type React from "react";
import type { HeapKind } from '@/lib/types';

/*
  Hand-drawn style cut-outs of each dry fruit, used in the heap, the add-to-cart flight
  and as a fallback behind photos. Replace with real transparent WebP cut-outs after the shoot;
  the heap only needs the same kind keys.
*/

type Props = { kind: HeapKind; shade?: number; className?: string; title?: string };

export function FruitArt({ kind, shade = 0, className, title }: Props) {
  // shade nudges brightness a little so a pile doesn't look copy-pasted
  const f = `brightness(${1 + shade * 0.12})`;
  return (
    <svg viewBox="0 0 100 100" className={className} style={{ filter: f, overflow: 'visible' }} aria-hidden={title ? undefined : true} role={title ? 'img' : undefined}>
      {title && <title>{title}</title>}
      {shapes[kind]}
    </svg>
  );
}

const shadow = (d: string) => <path d={d} fill="#3B2A1E" opacity="0.14" transform="translate(3 5)" />;

const almond = 'M50 6 C71 19 81 44 75 68 C70 86 59 95 50 95 C41 95 30 86 25 68 C19 44 29 19 50 6Z';
const cashew = 'M33 14 C15 24 8 54 22 76 C36 96 70 96 85 80 C93 71 89 59 78 61 C64 64 50 60 43 49 C36 38 41 28 48 23 C55 17 46 7 33 14Z';
const pistachio = 'M50 8 C74 10 86 32 84 54 C82 78 68 94 50 94 C32 94 18 78 16 54 C14 32 26 10 50 8Z';
const walnut = 'M50 10 C60 6 72 10 76 20 C88 22 94 36 88 46 C96 56 90 72 78 74 C76 86 62 94 50 88 C38 94 24 86 22 74 C10 72 4 56 12 46 C6 36 12 22 24 20 C28 10 40 6 50 10Z';
const raisin = 'M50 14 C66 12 82 24 84 44 C86 62 76 82 56 86 C38 90 18 80 16 60 C14 40 30 16 50 14Z';
const date = 'M50 4 C66 6 74 26 74 50 C74 74 66 95 50 96 C34 95 26 74 26 50 C26 26 34 6 50 4Z';
const apricot = 'M50 12 C74 12 90 28 90 52 C90 74 72 90 50 90 C28 90 10 74 10 52 C10 28 26 12 50 12Z';
const fig = 'M50 10 C56 10 58 16 60 20 C78 26 90 42 88 60 C86 80 70 92 50 92 C30 92 14 80 12 60 C10 42 22 26 40 20 C42 16 44 10 50 10Z';

const shapes: Record<HeapKind, React.ReactElement> = {
  almond: (
    <g>
      {shadow(almond)}
      <path d={almond} fill="#A9693A" />
      <path d={almond} fill="none" stroke="#7E4B26" strokeWidth="2" />
      {[38, 46, 54, 62].map((x, i) => (
        <path key={i} d={`M${x} ${20 + i * 2} C${x - 3} 45 ${x - 2} 70 ${x + 1} ${86 - i}`} stroke="#7E4B26" strokeWidth="1.6" fill="none" opacity="0.45" strokeLinecap="round" />
      ))}
      <path d="M44 22 C38 36 36 52 39 66" stroke="#D9A274" strokeWidth="4" fill="none" opacity="0.5" strokeLinecap="round" />
    </g>
  ),
  cashew: (
    <g>
      {shadow(cashew)}
      <path d={cashew} fill="#EFD9AC" />
      <path d={cashew} fill="none" stroke="#C9A66C" strokeWidth="2" />
      <path d="M30 26 C20 42 20 62 32 76" stroke="#FFF4DA" strokeWidth="5" fill="none" opacity="0.7" strokeLinecap="round" />
      <path d="M40 60 C52 74 68 76 80 70" stroke="#D6B57E" strokeWidth="1.6" fill="none" opacity="0.6" />
    </g>
  ),
  pistachio: (
    <g>
      {shadow(pistachio)}
      <path d={pistachio} fill="#E6D4B0" />
      <path d={pistachio} fill="none" stroke="#B89B6A" strokeWidth="2" />
      <path d="M50 16 C62 34 62 66 50 86 C38 66 38 34 50 16Z" fill="#8FA548" />
      <path d="M50 22 C57 38 57 62 50 78" stroke="#6E8A2E" strokeWidth="3" fill="none" />
      <path d="M50 16 C62 34 62 66 50 86 C38 66 38 34 50 16Z" fill="none" stroke="#6B4E8A" strokeWidth="1.5" opacity="0.5" />
      <path d="M28 30 C22 44 22 60 28 72" stroke="#FFF6E2" strokeWidth="4" fill="none" opacity="0.6" strokeLinecap="round" />
    </g>
  ),
  walnut: (
    <g>
      {shadow(walnut)}
      <path d={walnut} fill="#B9844F" />
      <path d={walnut} fill="none" stroke="#86592F" strokeWidth="2" />
      <path d="M50 14 C46 30 54 46 50 60 C46 72 52 80 50 88" stroke="#86592F" strokeWidth="2.5" fill="none" />
      <path d="M22 34 C32 30 38 40 30 46 C40 50 38 60 28 62" stroke="#86592F" strokeWidth="2" fill="none" opacity="0.7" />
      <path d="M78 34 C68 30 62 40 70 46 C60 50 62 60 72 62" stroke="#86592F" strokeWidth="2" fill="none" opacity="0.7" />
      <path d="M34 22 C30 26 30 30 34 32" stroke="#E2B583" strokeWidth="3" fill="none" opacity="0.6" strokeLinecap="round" />
    </g>
  ),
  raisin: (
    <g>
      {shadow(raisin)}
      <path d={raisin} fill="#A2702A" />
      <path d={raisin} fill="none" stroke="#6E4716" strokeWidth="2" />
      <path d="M30 40 C42 36 52 46 64 40 M26 58 C40 54 50 64 72 56 M36 74 C46 70 56 76 66 72" stroke="#6E4716" strokeWidth="2" fill="none" opacity="0.55" strokeLinecap="round" />
      <path d="M38 24 C32 28 28 34 28 38" stroke="#E0B067" strokeWidth="4" fill="none" opacity="0.6" strokeLinecap="round" />
    </g>
  ),
  date: (
    <g>
      {shadow(date)}
      <path d={date} fill="#5E2F18" />
      <path d={date} fill="none" stroke="#3E1C0C" strokeWidth="2" />
      <path d="M40 22 C36 40 36 62 40 80" stroke="#A35F36" strokeWidth="5" fill="none" opacity="0.55" strokeLinecap="round" />
      <path d="M56 18 C60 34 58 44 62 52 M54 60 C60 70 58 80 56 88" stroke="#3E1C0C" strokeWidth="1.8" fill="none" opacity="0.6" />
    </g>
  ),
  apricot: (
    <g>
      {shadow(apricot)}
      <path d={apricot} fill="#E7913C" />
      <path d={apricot} fill="none" stroke="#B9661E" strokeWidth="2" />
      <path d="M50 20 C46 36 46 50 50 60" stroke="#B9661E" strokeWidth="2.5" fill="none" />
      <path d="M24 40 C22 50 26 62 32 68" stroke="#FFC98A" strokeWidth="6" fill="none" opacity="0.6" strokeLinecap="round" />
      <path d="M60 70 C66 66 72 62 74 54" stroke="#C7712A" strokeWidth="2" fill="none" opacity="0.6" />
    </g>
  ),
  fig: (
    <g>
      {shadow(fig)}
      <path d={fig} fill="#B88555" />
      <path d={fig} fill="none" stroke="#7F5530" strokeWidth="2" />
      <path d="M46 10 C48 4 52 4 54 10" stroke="#6E4A2A" strokeWidth="3" fill="none" />
      <circle cx="50" cy="60" r="16" fill="#C99A6A" opacity="0.7" />
      {[[44, 54], [54, 52], [50, 62], [42, 64], [58, 64], [50, 70]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="1.6" fill="#7F5530" />
      ))}
      <path d="M26 46 C22 56 24 68 30 74" stroke="#E2B98C" strokeWidth="4" fill="none" opacity="0.6" strokeLinecap="round" />
    </g>
  ),
};

export const kindMeta: Record<HeapKind, { name: string; local: string; size: number }> = {
  almond: { name: 'Almonds', local: 'Badam', size: 8.5 },
  cashew: { name: 'Cashews', local: 'Kaju', size: 9.5 },
  pistachio: { name: 'Pistachios', local: 'Pista', size: 8 },
  walnut: { name: 'Walnuts', local: 'Akhrot', size: 11 },
  raisin: { name: 'Raisins', local: 'Kishmish', size: 5.5 },
  date: { name: 'Dates', local: 'Khajoor', size: 10 },
  apricot: { name: 'Apricots', local: 'Khubani', size: 9.5 },
  fig: { name: 'Figs', local: 'Anjeer', size: 10 },
};
export const heapKinds = Object.keys(kindMeta) as HeapKind[];
