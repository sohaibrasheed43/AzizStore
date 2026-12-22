'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import { List, MagnifyingGlass, Tote, WhatsappLogo, X } from '@phosphor-icons/react';
import { cartTotals, lowestVariant, rs, useStore, waLink } from '@/lib/store';
import { useHydrated } from './Providers';

export function TopBar() {
  const s = useStore((x) => x.settings);
  return (
    <div className="h-8 bg-walnut text-paper text-[13px] leading-8">
      <div className="wrap flex items-center justify-between gap-4">
        <span className="truncate">{s.topBar}</span>
        <a href={waLink(s.whatsapp)} className="hidden sm:inline-flex items-center gap-1.5 hover:underline shrink-0">
          <WhatsappLogo size={15} /> {s.whatsapp}
        </a>
      </div>
    </div>
  );
}

export function Logo({ className, size = 'md', tagline = false }: { className?: string; size?: 'sm' | 'md' | 'lg'; tagline?: boolean }) {
  const name = useStore((x) => x.settings.storeName);
  const [first, ...rest] = name.split(' ');
  const mark = { sm: 'h-6', md: 'h-8', lg: 'h-11' }[size];
  const word = { sm: 'text-[19px]', md: 'text-[24px]', lg: 'text-[32px]' }[size];
  return (
    <Link href="/" className={clsx('inline-flex items-center gap-2.5', className)} aria-label={`${name} home`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/aziz-mark.svg" alt="" className={clsx(mark, 'w-auto')} />
      <span className="flex flex-col">
        <span className={clsx('font-brand font-extrabold leading-none tracking-tight text-[#111]', word)}>
          {first}{rest.length > 0 && <span className="font-semibold text-bark"> {rest.join(' ')}</span>}
        </span>
        {tagline && <span className="mt-1.5 text-[11px] font-medium uppercase tracking-[0.18em] text-bark">Pulses · Spices · Dry fruits</span>}
      </span>
    </Link>
  );
}

export function Header() {
  const rawCats = useStore((s) => s.categories);
  const categories = [...rawCats].sort((a, b) => a.sort - b.sort);
  const setCartOpen = useStore((s) => s.setCartOpen);
  const bump = useStore((s) => s.cartBump);
  const count = useStore((s) => cartTotals(s).count);
  const hydrated = useHydrated();
  const pathname = usePathname();
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  useEffect(() => { setMenu(false); setSearch(false); }, [pathname]);

  return (
    <header className="sticky top-0 z-40 h-16 border-b border-line bg-paper/95 backdrop-blur-sm">
      <div className="wrap flex h-full items-center gap-4">
        <button className="lg:hidden -ml-2 grid h-11 w-11 place-items-center" aria-label="Open menu" onClick={() => setMenu(true)}>
          <List size={22} />
        </button>
        <Logo />
        <nav className="mx-auto hidden lg:flex items-center gap-7 text-[15px] font-medium" aria-label="Categories">
          {categories.map((c) => (
            <Link key={c.id} href={`/shop/${c.slug}`} className={clsx('py-2 hover:text-terracotta transition-colors', pathname === `/shop/${c.slug}` && 'text-terracotta')}>
              {c.name}
            </Link>
          ))}
        </nav>
        <div className="ml-auto lg:ml-0 flex items-center">
          <button className="grid h-11 w-11 place-items-center rounded-full hover:bg-oat" aria-label="Search" onClick={() => setSearch(true)}>
            <MagnifyingGlass size={21} />
          </button>
          <button id="cart-target" className="relative grid h-11 w-11 place-items-center rounded-full hover:bg-oat" aria-label={`Cart, ${count} items`} onClick={() => setCartOpen(true)}>
            <Tote size={22} />
            {hydrated && count > 0 && (
              <span key={bump} className="absolute right-0.5 top-0.5 grid h-[19px] min-w-[19px] place-items-center rounded-full bg-terracotta px-1 text-[11px] font-bold text-white tabular-nums animate-bump">
                {count}
              </span>
            )}
          </button>
        </div>
      </div>

      {menu && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal aria-label="Menu">
          <div className="absolute inset-0 bg-walnut/40" onClick={() => setMenu(false)} />
          <div className="absolute inset-y-0 left-0 w-[82%] max-w-[340px] bg-paper p-5 shadow-drawer">
            <div className="mb-6 flex items-center justify-between">
              <Logo />
              <button aria-label="Close menu" className="grid h-11 w-11 place-items-center" onClick={() => setMenu(false)}><X size={22} /></button>
            </div>
            <nav className="flex flex-col">
              <Link href="/shop" className="border-b border-line py-3.5 font-semibold">Shop all</Link>
              {categories.map((c) => (
                <Link key={c.id} href={`/shop/${c.slug}`} className="border-b border-line py-3.5">{c.name}</Link>
              ))}
              <Link href="/#deals" className="border-b border-line py-3.5">This week’s deals</Link>
              <Link href="/track" className="border-b border-line py-3.5">Track my order</Link>
              <Link href="/contact" className="py-3.5">Contact</Link>
            </nav>
          </div>
        </div>
      )}
      {search && <SearchOverlay onClose={() => setSearch(false)} />}
    </header>
  );
}

function SearchOverlay({ onClose }: { onClose: () => void }) {
  const products = useStore((s) => s.products).filter((p) => p.visible);
  const [q, setQ] = useState('');
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => { ref.current?.focus(); const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose(); window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [onClose]);
  const term = q.trim().toLowerCase();
  const hits = term ? products.filter((p) => [p.name, p.local, p.slug].some((x) => x.toLowerCase().includes(term))).slice(0, 6) : [];
  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal aria-label="Search">
      <div className="absolute inset-0 bg-walnut/40" onClick={onClose} />
      <div className="relative mx-auto mt-3 w-[calc(100%-24px)] max-w-[620px] rounded-card border border-line bg-paper p-3 shadow-soft">
        <div className="flex items-center gap-2">
          <MagnifyingGlass size={20} className="ml-2 text-bark" />
          <input ref={ref} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search badam, kaju, khajoor…" className="h-12 flex-1 bg-transparent outline-none text-[17px]" />
          <button className="grid h-11 w-11 place-items-center" aria-label="Close search" onClick={onClose}><X size={20} /></button>
        </div>
        {term && (
          <ul className="mt-2 border-t border-line pt-2">
            {hits.length === 0 && <li className="px-3 py-3 text-bark">Nothing found for “{q}”. Try the Urdu name, like “badam”.</li>}
            {hits.map((p) => (
              <li key={p.id}>
                <Link href={`/products/${p.slug}`} onClick={onClose} className="flex items-center justify-between rounded-lg px-3 py-2.5 hover:bg-oat">
                  <span><span className="font-semibold">{p.name}</span> <span className="text-bark">· {p.local}</span></span>
                  <span className="tabular-nums text-bark text-[14px]">from {rs(lowestVariant(p).price)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
