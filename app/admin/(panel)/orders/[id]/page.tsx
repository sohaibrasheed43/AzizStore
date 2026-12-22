'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, Printer, WhatsappLogo } from '@phosphor-icons/react';
import { rs, useStore, waLink } from '@/lib/store';
import type { OrderStatus } from '@/lib/types';
import { PageHead, Panel, StatusBadge, fmtDateTime, statusLabel } from '@/components/admin/AdminShell';

export default function OrderDetail() {
  const { id } = useParams<{ id: string }>();
  const s = useStore();
  const o = s.orders.find((x) => x.id === id);
  if (!o) return <p className="text-bark">Order not found. <Link className="text-terracotta underline" href="/admin/orders">Back to orders</Link></p>;
  const set = (st: OrderStatus) => {
    if (st === 'cancelled' && !confirm(`Cancel ${o.number}? Stock will go back on the shelf.`)) return;
    s.setOrderStatus(o.id, st);
  };
  const wa = waLink(o.phone, `Assalam o alaikum ${o.name.split(' ')[0]}, this is ${s.settings.storeName} about your order ${o.number}.`);
  const next: { st: OrderStatus; label: string } | null = o.status === 'pending' ? { st: 'confirmed', label: 'Confirm order' } : o.status === 'confirmed' ? { st: 'shipped', label: 'Mark shipped' } : o.status === 'shipped' ? { st: 'delivered', label: 'Mark delivered' } : null;

  return (
    <>
      <Link href="/admin/orders" className="mb-3 inline-flex items-center gap-1.5 text-[14px] text-bark hover:text-walnut print:hidden"><ArrowLeft size={16} /> Orders</Link>
      <PageHead
        title={`Order ${o.number}`}
        sub={`Placed ${fmtDateTime(o.createdAt)}`}
        actions={
          <div className="flex flex-wrap gap-2 print:hidden">
            {next && <button onClick={() => set(next.st)} className="btn-primary btn-sm">{next.label}</button>}
            <a href={wa} target="_blank" className="btn-secondary btn-sm"><WhatsappLogo size={18} /> WhatsApp</a>
            <button onClick={() => window.print()} className="btn-secondary btn-sm"><Printer size={18} /> Invoice</button>
            {o.status !== 'cancelled' && o.status !== 'delivered' && <button onClick={() => set('cancelled')} className="btn btn-sm border border-raisin/40 text-raisin hover:bg-raisin/5">Cancel</button>}
          </div>
        }
      />
      <div className="grid gap-4 xl:grid-cols-[1.5fr_1fr]">
        <Panel>
          <div className="flex items-center justify-between border-b border-line px-5 py-3"><p className="font-semibold">Items</p><StatusBadge status={o.status} /></div>
          <table className="w-full text-[15px]">
            <tbody className="divide-y divide-line">
              {o.items.map((it, i) => (
                <tr key={i}><td className="px-5 py-3">{it.name}{it.dealId && <span className="ml-2 font-hand text-terracotta">deal</span>}<span className="block text-[13px] text-bark">{it.weight}</span></td><td className="px-5 py-3 text-right tabular-nums text-bark">{rs(it.price)} × {it.qty}</td><td className="px-5 py-3 text-right tabular-nums">{rs(it.price * it.qty)}</td></tr>
              ))}
            </tbody>
          </table>
          <dl className="space-y-1 border-t border-line px-5 py-4 text-[15px]">
            <div className="flex justify-between"><dt className="text-bark">Subtotal</dt><dd className="tabular-nums">{rs(o.subtotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-bark">Coupon {o.coupon ?? '(none)'}</dt><dd className="tabular-nums">{o.discount ? `− ${rs(o.discount)}` : '—'}</dd></div>
            <div className="flex justify-between"><dt className="text-bark">Delivery</dt><dd className="tabular-nums">{o.deliveryFee ? rs(o.deliveryFee) : 'Free'}</dd></div>
            <div className="flex justify-between pt-1 text-[17px] font-semibold"><dt>Collect in cash</dt><dd className="tabular-nums">{rs(o.total)}</dd></div>
          </dl>
        </Panel>
        <div className="space-y-4">
          <Panel className="p-5">
            <p className="label mb-2">Customer</p>
            <p className="font-semibold">{o.name}</p>
            <p className="tabular-nums">{o.phone}</p>
            {o.email && <p className="text-bark">{o.email}</p>}
            <p className="label mb-1 mt-4">Address</p>
            <p>{o.address}{o.landmark ? <><br /><span className="text-bark">Near {o.landmark}</span></> : null}<br />{o.city}</p>
            {o.notes && <><p className="label mb-1 mt-4">Notes</p><p className="rounded-lg bg-apricot/15 px-3 py-2">{o.notes}</p></>}
          </Panel>
          <Panel className="p-5">
            <p className="label mb-3">Timeline</p>
            <ol className="space-y-3 border-l-2 border-line pl-4">
              {o.events.map((e, i) => (
                <li key={i} className="relative"><span className="absolute -left-[23px] top-1.5 h-3 w-3 rounded-full border-2 border-paper bg-terracotta" /><b className="font-semibold">{statusLabel[e.status]}</b><span className="block text-[13px] text-bark">{fmtDateTime(e.at)}</span></li>
              ))}
            </ol>
          </Panel>
        </div>
      </div>
    </>
  );
}
