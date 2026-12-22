'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useEffect, useState } from 'react';
import type { HeapKind } from '@/lib/types';
import { FruitArt } from './FruitArt';

// Add-to-cart flight: a small cut-out of the fruit arcs from the button into the cart icon.
type Flight = { id: number; kind: HeapKind; from: { x: number; y: number }; to: { x: number; y: number } };

export function flyToCart(el: HTMLElement | null, kind: HeapKind) {
  if (!el || typeof window === 'undefined') return;
  const r = el.getBoundingClientRect();
  window.dispatchEvent(new CustomEvent('fly-to-cart', { detail: { kind, x: r.left + r.width / 2, y: r.top + r.height / 2 } }));
}

export function FlyLayer() {
  const [flights, setFlights] = useState<Flight[]>([]);
  const reduce = useReducedMotion();
  useEffect(() => {
    const on = (e: Event) => {
      if (reduce) return;
      const { kind, x, y } = (e as CustomEvent).detail;
      const target = document.getElementById('cart-target');
      if (!target) return;
      const t = target.getBoundingClientRect();
      const id = Date.now() + Math.random();
      setFlights((f) => [...f, { id, kind, from: { x, y }, to: { x: t.left + t.width / 2, y: t.top + t.height / 2 } }]);
      setTimeout(() => setFlights((f) => f.filter((x) => x.id !== id)), 700);
    };
    window.addEventListener('fly-to-cart', on);
    return () => window.removeEventListener('fly-to-cart', on);
  }, [reduce]);

  return (
    <div className="pointer-events-none fixed inset-0 z-[80]" aria-hidden>
      <AnimatePresence>
        {flights.map((f) => {
          const peak = Math.min(f.from.y, f.to.y) - 120;
          return (
            <motion.div
              key={f.id}
              className="absolute left-0 top-0 h-9 w-9"
              initial={{ x: f.from.x - 18, y: f.from.y - 18, scale: 1, rotate: 0, opacity: 1 }}
              animate={{
                x: [f.from.x - 18, (f.from.x + f.to.x) / 2 - 18, f.to.x - 18],
                y: [f.from.y - 18, peak, f.to.y - 18],
                scale: [1, 1.1, 0.45],
                rotate: [0, 160, 300],
                opacity: [1, 1, 0.9],
              }}
              transition={{ duration: 0.6, ease: 'easeInOut', times: [0, 0.45, 1] }}
            >
              <FruitArt kind={f.kind} />
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
