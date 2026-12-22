'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import clsx from 'clsx';
import { ArrowRight } from '@phosphor-icons/react';
import heap from '@/lib/heap.json';
import type { HeapKind } from '@/lib/types';
import { lowestVariant, rs, useStore } from '@/lib/store';
import { FruitArt, heapKinds, kindMeta } from './FruitArt';

/*
  The dry fruit heap. A fixed composition (lib/heap.json, made by scripts/heap-layout.mjs).
  Pieces are transparent PNG/WebP cut-outs listed in public/heap/manifest.json
  (made by `npm run heap:cutout`). Until every kind has a cut-out, drawn pieces stand in.

  Point at a piece: every piece of that kind lifts, others fade, a tag follows the cursor.
  Hit-testing uses each cut-out's alpha, so only the visible fruit responds, not its corners.
  Click opens the product. On touch: first tap shows the tag, second tap (or "View") opens.
  The chip row underneath does the same for keyboards and screen readers.
*/

type Piece = { kind: HeapKind; x: number; y: number; size: number; rotation: number; shade: number; flip: boolean; z: number };
const pieces = (heap as Piece[]).slice().sort((a, b) => a.z - b.z);
const AR = 0.78; // box height / width
const N = pieces.length;
type Manifest = { kinds: Partial<Record<HeapKind, string[]>> };
type Mask = { w: number; h: number; a: Uint8ClampedArray };
const MASK = 48;

// approximate outline of the drawn stand-ins (half-width, half-height as a share of the box)
const ellipse: Record<HeapKind, [number, number]> = {
  almond: [0.27, 0.45], cashew: [0.4, 0.42], pistachio: [0.35, 0.43], walnut: [0.42, 0.42],
  raisin: [0.35, 0.36], date: [0.25, 0.46], apricot: [0.4, 0.39], fig: [0.39, 0.41],
};

let manifestPromise: Promise<Manifest | null> | null = null;
const loadManifest = () =>
  (manifestPromise ??= fetch('/heap/manifest.json', { cache: 'force-cache' })
    .then((r) => (r.ok ? r.json() : null))
    .catch(() => null));

function loadMask(src: string): Promise<Mask | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const c = document.createElement('canvas');
        c.width = c.height = MASK;
        const g = c.getContext('2d', { willReadFrequently: true })!;
        const k = Math.min(MASK / img.width, MASK / img.height);
        const w = img.width * k, h = img.height * k;
        g.drawImage(img, (MASK - w) / 2, (MASK - h) / 2, w, h); // same as object-contain
        const d = g.getImageData(0, 0, MASK, MASK).data;
        const a = new Uint8ClampedArray(MASK * MASK);
        for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3];
        resolve({ w: MASK, h: MASK, a });
      } catch { resolve(null); }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export function Heap() {
  const router = useRouter();
  const products = useStore((s) => s.products);
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(640);
  const [active, setActive] = useState<HeapKind | null>(null);
  const [pointer, setPointer] = useState<{ x: number; y: number } | null>(null);
  const [touch, setTouch] = useState(false);
  const lastTouch = useRef(false);
  const [tagAt, setTagAt] = useState<{ x: number; y: number; below?: boolean } | null>(null); // % of box, for touch and chips
  const [srcs, setSrcs] = useState<Partial<Record<HeapKind, string[]>> | null>(null);
  const masks = useRef<Record<string, Mask | null>>({});
  const [landed, setLanded] = useState(false);
  const frame = useRef(0);

  useEffect(() => {
    setTouch(window.matchMedia('(pointer: coarse)').matches);
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width));
    if (box.current) ro.observe(box.current);
    const t = setTimeout(() => setLanded(true), 900);
    loadManifest().then((m) => {
      const k = m?.kinds;
      // only switch to photos when every kind has one, so the pile never mixes photos and drawings
      if (k && heapKinds.every((x) => (k[x]?.length ?? 0) > 0)) {
        setSrcs(k);
        (Object.values(k).flat() as string[]).forEach((src) => loadMask(src).then((mk) => (masks.current[src] = mk)));
      }
    });
    return () => { ro.disconnect(); clearTimeout(t); };
  }, []);

  const info = useMemo(() => {
    const m = {} as Record<HeapKind, { slug?: string; price?: number; label?: string; urdu?: string; name: string; available: boolean }>;
    for (const k of heapKinds) {
      const p = products.find((x) => x.heapKind === k && x.visible);
      const inStock = p?.variants.filter((v) => v.stock > 0) ?? [];
      const low = inStock.length ? [...inStock].sort((a, b) => a.price - b.price)[0] : p ? lowestVariant(p) : undefined;
      m[k] = { slug: p?.slug, price: low?.price, label: low?.label, urdu: p?.urdu, name: p?.name ?? kindMeta[k].name, available: inStock.length > 0 };
    }
    return m;
  }, [products]);

  const srcFor = (p: Piece, i: number) => { const list = srcs?.[p.kind]; return list?.length ? list[(i * 7 + p.rotation) % list.length] : null; };

  // which piece is under a point (px within the box), front-most first
  const hit = (px: number, py: number): { piece: Piece; i: number } | null => {
    const H = width * AR;
    for (let i = N - 1; i >= 0; i--) {
      const p = pieces[i];
      const s = (p.size / 100) * width;
      const cx = (p.x / 100) * width, cy = (p.y / 100) * H;
      let dx = px - cx, dy = py - cy;
      if (Math.abs(dx) > s / 2 + 1 || Math.abs(dy) > s / 2 + 1) continue;
      const th = (-p.rotation * Math.PI) / 180;
      let u = dx * Math.cos(th) - dy * Math.sin(th);
      const v = dx * Math.sin(th) + dy * Math.cos(th);
      if (p.flip) u = -u;
      const nu = u / s + 0.5, nv = v / s + 0.5;
      if (nu < 0 || nu >= 1 || nv < 0 || nv >= 1) continue;
      const src = srcFor(p, i);
      const mk = src ? masks.current[src] : null;
      if (mk) {
        if (mk.a[Math.floor(nv * mk.h) * mk.w + Math.floor(nu * mk.w)] > 60) return { piece: p, i };
      } else {
        const [ex, ey] = ellipse[p.kind];
        if (((nu - 0.5) / ex) ** 2 + ((nv - 0.5) / ey) ** 2 <= 1) return { piece: p, i };
      }
    }
    return null;
  };

  const open = (k: HeapKind) => info[k].slug && router.push(`/products/${info[k].slug}`);
  const centroid = (k: HeapKind) => {
    const ps = pieces.filter((p) => p.kind === k && p.y < 80);
    const use = ps.length ? ps : pieces.filter((p) => p.kind === k);
    const y = Math.min(...use.map((p) => p.y)) - 2;
    return { x: use.reduce((s, p) => s + p.x, 0) / use.length, y, below: y < 32 };
  };

  const local = (e: React.PointerEvent | React.MouseEvent) => {
    const r = box.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  const isTouch = () => lastTouch.current || touch;
  const tagBelow = isTouch() && !!tagAt?.below;
  const tagPos = pointer && !isTouch() ? { left: pointer.x + 18, top: pointer.y + 14 } : tagAt ? { left: (tagAt.x / 100) * width, top: (tagAt.y / 100) * width * AR } : null;
  const H = width * AR;

  return (
    <div className="relative isolate">
      <div
        ref={box}
        className={clsx('relative w-full select-none touch-manipulation', active && !isTouch() ? 'cursor-pointer' : '')}
        style={{ aspectRatio: `1 / ${AR}` }}
        onPointerDown={(e) => { lastTouch.current = e.pointerType !== 'mouse'; if (lastTouch.current !== touch) setTouch(lastTouch.current); }}
        onPointerMove={(e) => {
          if (e.pointerType !== 'mouse') return;
          const pt = local(e);
          cancelAnimationFrame(frame.current);
          frame.current = requestAnimationFrame(() => {
            setPointer(pt);
            setActive(hit(pt.x, pt.y)?.piece.kind ?? null);
          });
        }}
        onPointerLeave={(e) => { if (e.pointerType === 'mouse') { cancelAnimationFrame(frame.current); setPointer(null); setActive(null); } }}
        onClick={(e) => {
          const h = hit(...(Object.values(local(e)) as [number, number]));
          if (!h) { if (isTouch()) { setActive(null); setTagAt(null); } return; }
          if (isTouch()) {
            if (active === h.piece.kind) open(h.piece.kind);
            else {
              const above = h.piece.y - (h.piece.size * 0.5) / AR;
              setActive(h.piece.kind);
              setTagAt({ x: h.piece.x, y: above < 32 ? h.piece.y + (h.piece.size * 0.5) / AR : above, below: above < 32 });
            }
          } else open(h.piece.kind);
        }}
        aria-hidden
      >
        {/* the dish the pile sits on */}
        <div className="pointer-events-none absolute inset-x-[1%] bottom-[2%] h-[22%] rounded-[50%] bg-oat" />
        <div className="pointer-events-none absolute inset-x-[8%] bottom-[5%] h-[10%] rounded-[50%] bg-[#E3D3BC] blur-lg" />

        {pieces.map((p, i) => {
          const s = (p.size / 100) * width;
          const cx = (p.x / 100) * width, cy = (p.y / 100) * H;
          let nx = 0, ny = 0;
          if (pointer && landed && !isTouch()) {
            const dx = cx - pointer.x, dy = cy - pointer.y, d = Math.hypot(dx, dy), R = 40 + s / 3;
            if (d < R && d > 0.5) { const f = (1 - d / R) * 6; nx = (dx / d) * f; ny = (dy / d) * f; }
          }
          const on = active === p.kind;
          const src = srcFor(p, i);
          return (
            <div
              key={i}
              className={clsx("heap-piece pointer-events-none absolute", !landed && "heap-drop")}
              style={{
                left: `${p.x - p.size / 2}%`,
                top: `${p.y - p.size / AR / 2}%`,
                width: `${p.size}%`,
                aspectRatio: '1',
                zIndex: on ? 1000 + p.z : p.z,
                transform: `translate(${nx}px, ${ny + (on ? -4 : 0)}px) scale(${on ? 1.06 : 1})`,
                animationDelay: landed ? undefined : `${((N - i) / N) * (touch ? 0.25 : 0.42)}s`,
              }}
            >
              <div className="h-full w-full" style={{ transform: `rotate(${p.rotation}deg) scaleX(${p.flip ? -1 : 1})` }}>
                {src ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={src} alt="" draggable={false} decoding="async" className="h-full w-full object-contain" />
                ) : (
                  <FruitArt kind={p.kind} shade={p.shade} className="h-full w-full" />
                )}
              </div>
            </div>
          );
        })}

        {/* one cream veil over the pile; the highlighted kind sits above it */}
        <div className={clsx('pointer-events-none absolute inset-0 bg-paper transition-opacity duration-200', active ? 'opacity-[0.58]' : 'opacity-0')} style={{ zIndex: 999 }} />

        {/* floating tag */}
        {active && tagPos && (
          <div
            className={clsx('absolute z-[2000] w-max max-w-[230px] rounded-card border border-line bg-paper px-3.5 py-2.5 shadow-soft', isTouch() ? clsx('-translate-x-1/2', tagBelow ? 'translate-y-[22px]' : '-translate-y-full') : 'pointer-events-none')}
            style={{ left: Math.min(Math.max(tagPos.left, isTouch() ? 110 : 0), width - (isTouch() ? 110 : 230)), top: tagPos.top }}
            role="status"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="font-semibold leading-5">
              {info[active].name} <span className="font-normal text-bark">· {kindMeta[active].local}</span>
            </p>
            {info[active].urdu && <span className="urdu leading-7" lang="ur">{info[active].urdu}</span>}
            <p className="text-[14px] tabular-nums">
              {info[active].available ? <>from <b className="font-semibold">{rs(info[active].price ?? 0)}</b> / {info[active].label}</> : <span className="text-raisin">Back soon</span>}
            </p>
            {isTouch() ? (
              <button onClick={() => open(active)} className="btn-primary mt-2 h-10 w-full text-[14px]">View <ArrowRight size={16} /></button>
            ) : (
              <p className="mt-0.5 text-[13px] font-semibold text-terracotta">View →</p>
            )}
          </div>
        )}
      </div>

      {/* chip row: same choices for keyboard and screen-reader users */}
      <div className="relative z-10 mt-2 flex flex-wrap justify-center gap-2" role="group" aria-label="Pick a dry fruit" onPointerDown={(e) => { lastTouch.current = e.pointerType !== 'mouse'; }}>
        {heapKinds.map((k) => (
          <button
            key={k}
            type="button"
            onMouseEnter={() => { setActive(k); setPointer(null); setTagAt(centroid(k)); }}
            onMouseLeave={() => { setActive(null); setTagAt(null); }}
            onFocus={() => { if (lastTouch.current) return; setActive(k); setTagAt(centroid(k)); }}
            onBlur={() => { setActive(null); setTagAt(null); }}
            onClick={() => {
              if (isTouch() && active !== k) { setActive(k); setTagAt(centroid(k)); return; }
              open(k);
            }}
            aria-label={`${kindMeta[k].name}, ${info[k].available ? `from ${rs(info[k].price ?? 0)}` : 'back soon'}`}
            className={clsx(
              'flex h-11 items-center gap-1.5 rounded-full border pl-1.5 pr-3.5 text-[14px] font-medium transition-colors duration-150',
              active === k ? 'border-terracotta bg-paper text-terracotta' : 'border-line bg-paper hover:border-bark',
            )}
          >
            {srcs?.[k]?.[0] ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={srcs[k]![0]} alt="" className="h-7 w-7 object-contain" />
            ) : (
              <FruitArt kind={k} className="h-7 w-7" />
            )}
            {kindMeta[k].local}
          </button>
        ))}
      </div>
    </div>
  );
}
