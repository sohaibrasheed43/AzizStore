'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { WhatsappLogo } from '@phosphor-icons/react';
import { useStore, waLink } from '@/lib/store';
import { OrderProgress, OrderSummary } from '@/components/OrderProgress';
import { useHydrated } from '@/components/Providers';

export default function Confirmation() {
  const { number } = useParams<{ number: string }>();
  const s = useStore();
  const hydrated = useHydrated();
  const order = s.orders.find((o) => o.number === number);
  if (!order) return <div className="wrap py-24 text-center text-bark">{hydrated ? <>We couldn’t find that order on this device. <Link className="text-terracotta underline" href="/track">Track it with your phone number</Link>.</> : 'Loading…'}</div>;
  const wa = waLink(s.settings.whatsapp, `Assalam o alaikum, about my order ${order.number}`);
  return (
    <div className="wrap max-w-[760px] pb-20 pt-10 lg:pt-14">
      <p className="font-hand text-[22px] text-terracotta -rotate-1">Shukriya, {order.name.split(' ')[0]}!</p>
      <h1 className="h1">Your order is in.</h1>
      <p className="mt-6 label uppercase tracking-wider">Order number</p>
      <p className="font-display text-[48px] font-black leading-none tracking-tight lg:text-[64px]">{order.number}</p>
      <p className="mt-3 text-bark">We’ll call {order.phone} to confirm, then pack it the same day. Keep this number to track your order.</p>
      <div className="my-10"><OrderProgress order={order} /></div>
      <OrderSummary order={order} />
      <p className="mt-4 text-[14px] text-bark">Delivering to: {order.address}{order.landmark ? `, near ${order.landmark}` : ''}, {order.city}</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <a href={wa} className="btn-primary"><WhatsappLogo size={20} /> Message us on WhatsApp</a>
        <Link href="/shop" className="btn-secondary">Keep shopping</Link>
      </div>
    </div>
  );
}
