'use client';
import { TextPage, useSettings } from '@/components/TextPage';
import { rs } from '@/lib/store';

export default function Delivery() {
  const s = useSettings();
  return (
    <TextPage title="Delivery & returns" kicker="the fine print, in plain words">
      <h2>Delivery fees</h2>
      <p>Free on orders over {rs(s.freeDeliveryAmount)}. Otherwise:</p>
      <table className="w-full text-[16px]">
        <tbody>
          {Object.entries(s.deliveryFees).map(([c, f]) => (
            <tr key={c} className="border-b border-line"><td className="py-2">{c === 'Other' ? 'Other cities' : c}</td><td className="py-2 text-right tabular-nums">{rs(f)}</td></tr>
          ))}
        </tbody>
      </table>
      <h2>Delivery times</h2>
      <p>Lahore: 1–2 days. Other cities: 2–4 days. We’ll call before the rider leaves.</p>
      <h2>Returns</h2>
      <p>Check your order at the door. If anything is wrong, damaged or not fresh, don’t pay for that item, or WhatsApp us within 48 hours with a photo and we’ll replace it or refund you. Because it’s food, we can’t take back opened bags for a change of mind.</p>
    </TextPage>
  );
}
