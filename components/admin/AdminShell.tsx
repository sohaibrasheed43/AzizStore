'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import clsx from 'clsx';
import { ChartLineUp, ChatCircleText, Gear, List, Package, Receipt, SignOut, SquaresFour, Ticket, Users, X, Storefront } from '@phosphor-icons/react';
import { useStore } from '@/lib/store';
import { useHydrated } from '../Providers';
import type { OrderStatus } from '@/lib/types';

const nav = [
  { href: '/admin', label: 'Dashboard', icon: ChartLineUp },
  { href: '/admin/orders', label: 'Orders', icon: Receipt },
  { href: '/admin/products', label: 'Products', icon: Package },
  { href: '/admin/categories', label: 'Categories', icon: SquaresFour },
  { href: '/admin/coupons', label: 'Coupons', icon: Ticket },
  { href: '/admin/customers', label: 'Customers', icon: Users },
  { href: '/admin/reviews', label: 'Reviews', icon: ChatCircleText },
  { href: '/admin/settings', label: 'Settings', icon: Gear },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const hydrated = useHydrated();
  const admin = useStore((s) => s.admin);
  const logout = useStore((s) => s.logout);
  const pending = useStore((s) => s.orders.filter((o) => o.status === 'pending').length);
  const waiting = useStore((s) => s.reviews.filter((r) => !r.approved).length);
  const name = useStore((s) => s.settings.storeName);
  const router = useRouter();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => { if (hydrated && !admin) router.replace('/admin/login'); }, [hydrated, admin, router]);
  useEffect(() => setOpen(false), [path]);
  if (!hydrated || !admin) return <div className="grid min-h-screen place-items-center text-bark">Loading…</div>;

  const isOn = (href: string) => (href === '/admin' ? path === '/admin' : path.startsWith(href));
  const side = (
    <nav className="flex h-full flex-col gap-1 p-3">
      <div className="mb-4 flex items-center gap-2 px-3 pt-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/aziz-mark.svg" alt="" className="h-6 w-auto" />
        <span className="font-brand text-[19px] font-extrabold">{name}</span><span className="font-hand text-[14px] text-terracotta">admin</span>
      </div>
      {nav.map((n) => (
        <Link key={n.href} href={n.href} className={clsx('flex h-11 items-center gap-3 rounded-lg px-3 text-[15px] font-medium', isOn(n.href) ? 'bg-walnut text-paper' : 'hover:bg-oat')}>
          <n.icon size={20} /> {n.label}
          {n.href === '/admin/orders' && pending > 0 && <span className="ml-auto rounded-full bg-apricot px-2 text-[12px] font-bold text-walnut">{pending}</span>}
          {n.href === '/admin/reviews' && waiting > 0 && <span className="ml-auto rounded-full bg-apricot px-2 text-[12px] font-bold text-walnut">{waiting}</span>}
        </Link>
      ))}
      <div className="mt-auto space-y-1 border-t border-line pt-3">
        <Link href="/" className="flex h-11 items-center gap-3 rounded-lg px-3 text-[15px] hover:bg-oat"><Storefront size={20} /> View shop</Link>
        <button onClick={() => { logout(); router.push('/admin/login'); }} className="flex h-11 w-full items-center gap-3 rounded-lg px-3 text-[15px] hover:bg-oat"><SignOut size={20} /> Sign out</button>
        <p className="truncate px-3 pt-1 text-[12px] text-bark">{admin.email}</p>
      </div>
    </nav>
  );

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[240px_1fr]">
      <aside className="print:hidden sticky top-0 hidden h-screen border-r border-line bg-paper lg:block">{side}</aside>
      <header className="print:hidden sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-line bg-paper px-3 lg:hidden">
        <button aria-label="Menu" onClick={() => setOpen(true)} className="grid h-11 w-11 place-items-center"><List size={22} /></button>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/aziz-mark.svg" alt="" className="h-5 w-auto" />
        <span className="font-brand text-[17px] font-extrabold">{name}</span><span className="font-hand text-[14px] text-terracotta">admin</span>
      </header>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-walnut/40" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-[260px] bg-paper shadow-drawer">
            <button aria-label="Close" onClick={() => setOpen(false)} className="absolute right-2 top-2 grid h-11 w-11 place-items-center"><X size={20} /></button>
            {side}
          </div>
        </div>
      )}
      <main className="min-w-0 bg-[#F8F3EA] p-4 pb-16 lg:p-8">{children}</main>
    </div>
  );
}

export function PageHead({ title, sub, actions }: { title: string; sub?: string; actions?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="font-display text-[28px] font-extrabold leading-9">{title}</h1>
        {sub && <p className="text-bark">{sub}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export const Panel = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <div className={clsx('rounded-card border border-line bg-white', className)}>{children}</div>
);

const statusStyle: Record<OrderStatus, string> = {
  pending: 'bg-apricot/30 text-walnut border-apricot',
  confirmed: 'bg-walnut/10 text-walnut border-walnut/40',
  shipped: 'bg-walnut text-paper border-walnut',
  delivered: 'bg-pistachio/20 text-[#4E5A2C] border-pistachio',
  cancelled: 'bg-raisin/10 text-raisin border-raisin/40',
};
export const statusLabel: Record<OrderStatus, string> = { pending: 'Pending', confirmed: 'Confirmed', shipped: 'Shipped', delivered: 'Delivered', cancelled: 'Cancelled' };
export function StatusBadge({ status }: { status: OrderStatus }) {
  return <span className={clsx('inline-flex h-6 items-center rounded-full border px-2.5 text-[12px] font-semibold', statusStyle[status])}>{statusLabel[status]}</span>;
}

export const th = 'px-4 py-3 text-left text-[12px] font-semibold uppercase tracking-wider text-bark';
export const td = 'px-4 py-3 align-middle';
export const fmtDate = (iso: string) => new Date(iso).toLocaleDateString('en-PK', { day: 'numeric', month: 'short' });
export const fmtDateTime = (iso: string) => new Date(iso).toLocaleString('en-PK', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
