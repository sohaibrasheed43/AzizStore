'use client';

import Link from 'next/link';
import { useMemo } from 'react';
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { rs, useStore } from '@/lib/store';
import { PageHead, Panel, StatusBadge, fmtDate } from '@/components/admin/AdminShell';

export default function Dashboard() {
  const s = useStore();
  const data = useMemo(() => {
    const live = s.orders.filter((o) => o.status !== 'cancelled');
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
    const revToday = live.filter((o) => new Date(o.createdAt) >= today).reduce((a, o) => a + o.total, 0);
    const pending = s.orders.filter((o) => o.status === 'pending').length;
    const month = s.orders.filter((o) => new Date(o.createdAt) >= monthStart).length;
    const low = s.products.flatMap((p) => p.variants.map((v) => ({ p, v }))).filter(({ v }) => v.stock < 10);
    const days = Array.from({ length: 30 }, (_, i) => {
      const d = new Date(today); d.setDate(d.getDate() - 29 + i);
      const n = new Date(d); n.setDate(n.getDate() + 1);
      return { day: d.toLocaleDateString('en-PK', { day: 'numeric', month: 'short' }), revenue: live.filter((o) => { const t = new Date(o.createdAt); return t >= d && t < n; }).reduce((a, o) => a + o.total, 0) };
    });
    const byProduct: Record<string, number> = {};
    live.forEach((o) => o.items.forEach((it) => (byProduct[it.name] = (byProduct[it.name] ?? 0) + it.price * it.qty)));
    const top = Object.entries(byProduct).sort((a, b) => b[1] - a[1]).slice(0, 5);
    return { revToday, pending, month, low, days, top };
  }, [s.orders, s.products]);

  const stats = [
    { label: 'Revenue today', value: rs(data.revToday), href: '/admin/orders' },
    { label: 'Waiting to confirm', value: data.pending, href: '/admin/orders?status=pending', hot: data.pending > 0 },
    { label: 'Orders this month', value: data.month, href: '/admin/orders' },
    { label: 'Low-stock variants', value: data.low.length, href: '/admin/products', hot: data.low.length > 0 },
  ];
  const maxTop = data.top[0]?.[1] ?? 1;

  return (
    <>
      <PageHead title="Dashboard" sub={new Date().toLocaleDateString('en-PK', { weekday: 'long', day: 'numeric', month: 'long' })} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        {stats.map((x) => (
          <Link key={x.label} href={x.href} className="rounded-card border border-line bg-white p-4 hover:border-bark lg:p-5">
            <p className="label">{x.label}</p>
            <p className={`mt-1 font-display text-[28px] font-extrabold tabular-nums ${x.hot ? 'text-terracotta' : ''}`}>{x.value}</p>
          </Link>
        ))}
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        <Panel className="p-4 lg:p-5">
          <p className="font-semibold">Revenue, last 30 days</p>
          <p className="text-[13px] text-bark">Cancelled orders left out</p>
          <div className="mt-4 h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.days} margin={{ left: 4, right: 8, top: 8 }}>
                <CartesianGrid stroke="#E6DACB" vertical={false} />
                <XAxis dataKey="day" tick={{ fill: '#7A6656', fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#E6DACB' }} interval={6} />
                <YAxis tick={{ fill: '#7A6656', fontSize: 12 }} tickLine={false} axisLine={false} width={56} tickFormatter={(v) => (v >= 1000 ? `${Math.round(v / 1000)}k` : v)} />
                <Tooltip formatter={(v) => [rs(Number(v ?? 0)), 'Revenue']} contentStyle={{ borderRadius: 12, border: '1px solid #E6DACB', fontFamily: 'inherit' }} />
                <Line type="monotone" dataKey="revenue" stroke="#B5562B" strokeWidth={2.5} dot={false} activeDot={{ r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Panel>
        <Panel className="p-4 lg:p-5">
          <p className="font-semibold">Top products by revenue</p>
          <ol className="mt-4 space-y-3">
            {data.top.map(([name, v], i) => (
              <li key={name}>
                <div className="flex justify-between text-[14px]"><span>{i + 1}. {name}</span><span className="tabular-nums text-bark">{rs(v)}</span></div>
                <div className="mt-1 h-2 rounded-full bg-oat"><div className="h-full rounded-full bg-terracotta" style={{ width: `${(v / maxTop) * 100}%` }} /></div>
              </li>
            ))}
          </ol>
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <Panel>
          <div className="flex items-center justify-between border-b border-line px-4 py-3"><p className="font-semibold">Waiting to be confirmed</p><Link href="/admin/orders" className="text-[14px] text-terracotta">All orders</Link></div>
          <ul className="divide-y divide-line">
            {s.orders.filter((o) => o.status === 'pending').slice(0, 6).map((o) => (
              <li key={o.id}><Link href={`/admin/orders/${o.id}`} className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-oat/50"><span><b className="font-semibold">{o.number}</b> · {o.name} · {o.city}</span><span className="flex items-center gap-3 tabular-nums">{rs(o.total)} <StatusBadge status={o.status} /></span></Link></li>
            ))}
            {data.pending === 0 && <li className="px-4 py-6 text-center text-bark">All caught up.</li>}
          </ul>
        </Panel>
        <Panel>
          <div className="flex items-center justify-between border-b border-line px-4 py-3"><p className="font-semibold">Low stock (under 10)</p><Link href="/admin/products" className="text-[14px] text-terracotta">Products</Link></div>
          <ul className="divide-y divide-line">
            {data.low.slice(0, 8).map(({ p, v }) => (
              <li key={v.id}><Link href={`/admin/products/${p.id}`} className="flex justify-between px-4 py-3 hover:bg-oat/50"><span>{p.name} · {v.label}</span><span className={`tabular-nums font-semibold ${v.stock === 0 ? 'text-raisin' : 'text-walnut'}`}>{v.stock === 0 ? 'Out' : `${v.stock} left`}</span></Link></li>
            ))}
          </ul>
        </Panel>
      </div>
      <p className="mt-6 text-[13px] text-bark">Latest order: {s.orders[0] ? `${s.orders[0].number}, ${fmtDate(s.orders[0].createdAt)}` : 'none yet'}</p>
    </>
  );
}
