'use client';

import Link from 'next/link';
import { Fragment, useMemo, useState } from 'react';
import { CaretDown } from '@phosphor-icons/react';
import { rs, useStore } from '@/lib/store';
import { PageHead, Panel, StatusBadge, fmtDate, td, th } from '@/components/admin/AdminShell';

export default function Customers() {
  const orders = useStore((s) => s.orders);
  const [open, setOpen] = useState<string | null>(null);
  // built from orders, grouped by phone number
  const customers = useMemo(() => {
    const m = new Map<string, { phone: string; name: string; city: string; count: number; spent: number; last: string; orders: typeof orders }>();
    for (const o of orders) {
      const c = m.get(o.phone) ?? { phone: o.phone, name: o.name, city: o.city, count: 0, spent: 0, last: o.createdAt, orders: [] };
      c.count++; if (o.status !== 'cancelled') c.spent += o.total; if (o.createdAt > c.last) c.last = o.createdAt; c.orders.push(o);
      m.set(o.phone, c);
    }
    return [...m.values()].sort((a, b) => b.last.localeCompare(a.last));
  }, [orders]);

  return (
    <>
      <PageHead title="Customers" sub={`${customers.length} people, grouped by phone number`} />
      <Panel className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-[15px]">
          <thead className="border-b border-line"><tr><th className={th}>Name</th><th className={th}>Phone</th><th className={th}>City</th><th className={`${th} text-right`}>Orders</th><th className={`${th} text-right`}>Spent</th><th className={th}>Last order</th></tr></thead>
          <tbody>
            {customers.map((c) => (
              <Fragment key={c.phone}>
                <tr key={c.phone} className="cursor-pointer border-t border-line hover:bg-oat/40" onClick={() => setOpen(open === c.phone ? null : c.phone)}>
                  <td className={td}><span className="inline-flex items-center gap-1.5 font-semibold"><CaretDown size={14} className={open === c.phone ? '' : '-rotate-90'} />{c.name}</span></td>
                  <td className={`${td} tabular-nums`}>{c.phone}</td><td className={td}>{c.city}</td>
                  <td className={`${td} text-right tabular-nums`}>{c.count}</td><td className={`${td} text-right tabular-nums`}>{rs(c.spent)}</td><td className={`${td} text-bark`}>{fmtDate(c.last)}</td>
                </tr>
                {open === c.phone && (
                  <tr key={c.phone + '-o'} className="bg-oat/30"><td colSpan={6} className="px-4 pb-3">
                    <ul className="divide-y divide-line rounded-lg border border-line bg-white">
                      {c.orders.map((o) => <li key={o.id}><Link href={`/admin/orders/${o.id}`} className="flex items-center justify-between px-3 py-2 hover:bg-oat/40"><span>{o.number} · {fmtDate(o.createdAt)}</span><span className="flex items-center gap-3 tabular-nums">{rs(o.total)} <StatusBadge status={o.status} /></span></Link></li>)}
                    </ul>
                  </td></tr>
                )}
              </Fragment>
            ))}
          </tbody>
        </table>
      </Panel>
    </>
  );
}
