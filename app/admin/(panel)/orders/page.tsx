'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import clsx from 'clsx';
import { MagnifyingGlass } from '@phosphor-icons/react';
import { rs, useStore } from '@/lib/store';
import type { OrderStatus } from '@/lib/types';
import { PageHead, Panel, StatusBadge, fmtDate, statusLabel, td, th } from '@/components/admin/AdminShell';

const tabs: (OrderStatus | 'all')[] = ['all', 'pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];

export default function Orders() {
  const orders = useStore((s) => s.orders);
  const [status, setStatus] = useState<OrderStatus | 'all'>('all');
  const [range, setRange] = useState<'7' | '30' | 'all'>('all');
  const [q, setQ] = useState('');
  useEffect(() => { const p = new URLSearchParams(window.location.search).get('status'); if (p) setStatus(p as OrderStatus); }, []);

  const list = useMemo(() => {
    const since = range === 'all' ? 0 : Date.now() - Number(range) * 86400000;
    const term = q.trim().toLowerCase().replace(/\s/g, '');
    return orders.filter((o) => (status === 'all' || o.status === status) && new Date(o.createdAt).getTime() >= since && (!term || o.number.toLowerCase().includes(term) || o.phone.includes(term) || o.name.toLowerCase().replace(/\s/g, '').includes(term)));
  }, [orders, status, range, q]);

  return (
    <>
      <PageHead title="Orders" sub={`${list.length} shown`} />
      <div className="mb-3 flex gap-1 overflow-x-auto [scrollbar-width:none]">
        {tabs.map((t) => (
          <button key={t} onClick={() => setStatus(t)} className={clsx('h-9 shrink-0 rounded-full border px-3.5 text-[14px] font-medium', status === t ? 'border-walnut bg-walnut text-paper' : 'border-line bg-white hover:border-bark')}>
            {t === 'all' ? 'All' : statusLabel[t]} <span className="opacity-70 tabular-nums">{t === 'all' ? orders.length : orders.filter((o) => o.status === t).length}</span>
          </button>
        ))}
      </div>
      <div className="mb-4 flex flex-wrap gap-2">
        <label className="relative min-w-[220px] flex-1">
          <span className="sr-only">Search orders</span>
          <MagnifyingGlass size={18} className="absolute left-3 top-3.5 text-bark" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Order number, phone or name" className="input bg-white pl-10" />
        </label>
        <select value={range} onChange={(e) => setRange(e.target.value as typeof range)} className="input w-auto bg-white">
          <option value="all">Any date</option><option value="7">Last 7 days</option><option value="30">Last 30 days</option>
        </select>
      </div>

      {/* table on desktop, cards on phone */}
      <Panel className="hidden overflow-x-auto md:block">
        <table className="w-full text-[15px]">
          <thead className="border-b border-line"><tr><th className={th}>Order</th><th className={th}>Customer</th><th className={th}>Phone</th><th className={th}>City</th><th className={`${th} text-right`}>Total</th><th className={th}>Status</th><th className={th}>Date</th></tr></thead>
          <tbody className="divide-y divide-line">
            {list.map((o) => (
              <tr key={o.id} className="cursor-pointer hover:bg-oat/40" onClick={() => (window.location.href = `/admin/orders/${o.id}`)}>
                <td className={td}><Link href={`/admin/orders/${o.id}`} className="font-semibold hover:underline">{o.number}</Link></td>
                <td className={td}>{o.name}</td><td className={`${td} tabular-nums`}>{o.phone}</td><td className={td}>{o.city}</td>
                <td className={`${td} text-right tabular-nums`}>{rs(o.total)}</td><td className={td}><StatusBadge status={o.status} /></td><td className={`${td} text-bark`}>{fmtDate(o.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {list.length === 0 && <p className="p-8 text-center text-bark">No orders match.</p>}
      </Panel>
      <ul className="space-y-2 md:hidden">
        {list.map((o) => (
          <li key={o.id}>
            <Link href={`/admin/orders/${o.id}`} className="block rounded-card border border-line bg-white p-4">
              <div className="flex items-center justify-between"><b className="font-semibold">{o.number}</b><StatusBadge status={o.status} /></div>
              <p className="mt-1">{o.name} · {o.city}</p>
              <div className="flex justify-between text-[14px] text-bark"><span>{fmtDate(o.createdAt)}</span><span className="tabular-nums font-semibold text-walnut">{rs(o.total)}</span></div>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
