'use client';

import { motion, useReducedMotion } from 'framer-motion';

// A small jar outline that fills to match the chosen weight (¼, ½, full).
export function ScoopJar({ fraction, color = '#C98A4E', label }: { fraction: number; color?: string; label: string }) {
  const reduce = useReducedMotion();
  const H = 62; // inner height
  const h = Math.max(0.08, Math.min(1, fraction)) * H;
  return (
    <div className="flex items-center gap-3" aria-label={`Jar ${Math.round(fraction * 100)}% full for ${label}`}>
      <svg viewBox="0 0 64 90" className="h-[72px] w-[52px]" aria-hidden>
        <defs>
          <clipPath id="jar-inside">
            <path d="M10 24 C10 20 14 18 18 18 L46 18 C50 18 54 20 54 24 L54 80 C54 84 50 86 46 86 L18 86 C14 86 10 84 10 80Z" />
          </clipPath>
        </defs>
        <g clipPath="url(#jar-inside)">
          <motion.rect x="8" width="48" fill={color} initial={false} animate={{ y: 86 - h, height: h }} transition={{ duration: reduce ? 0 : 0.35, ease: 'easeOut' }} />
          {/* little lumps on the surface so it reads as nuts, not liquid */}
          <motion.g initial={false} animate={{ y: 86 - h }} transition={{ duration: reduce ? 0 : 0.35, ease: 'easeOut' }}>
            {[14, 22, 30, 38, 46].map((x, i) => <ellipse key={i} cx={x} cy={1 + (i % 2) * 1.5} rx="5" ry="3.5" fill={color} />)}
          </motion.g>
        </g>
        <path d="M10 24 C10 20 14 18 18 18 L46 18 C50 18 54 20 54 24 L54 80 C54 84 50 86 46 86 L18 86 C14 86 10 84 10 80Z" fill="none" stroke="#3B2A1E" strokeWidth="2" />
        <rect x="14" y="6" width="36" height="10" rx="3" fill="#F3EADB" stroke="#3B2A1E" strokeWidth="2" />
        <path d="M16 30 L16 70" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.5" />
      </svg>
      <div className="text-[13px] leading-5 text-bark">
        <p className="font-hand text-[17px] text-walnut">{fraction >= 1 ? 'a full jar' : fraction >= 0.5 ? 'half a jar' : 'a quarter jar'}</p>
        <p>{label}</p>
      </div>
    </div>
  );
}
