'use client';
import { TextPage, useSettings } from '@/components/TextPage';
import { rs } from '@/lib/store';

export default function Faq() {
  const s = useSettings();
  const qa: [string, string][] = [
    ['Do I need an account?', 'No. You order as a guest with your name, phone number and address. That’s it.'],
    ['How do I pay?', 'Cash on delivery only, for now. Check your bag at the door, then pay the rider.'],
    ['How long does delivery take?', 'Lahore orders usually arrive in 1–2 days. Other cities take 2–4 days.'],
    ['How much is delivery?', `It depends on your city, starting at ${rs(s.deliveryFees.Lahore ?? 200)} in Lahore. Orders over ${rs(s.freeDeliveryAmount)} ship free.`],
    ['How fresh is it?', 'We weigh and seal your order the day you place it. Every bag has the packing date written on the back.'],
    ['Can I send a gift to someone else?', 'Yes. Put their name, phone and address at checkout and write your message in the order notes. We’ll write it on a card.'],
    ['Do you do bulk or wedding orders?', 'Yes. Message us on WhatsApp with quantities and the date, and we’ll send a price.'],
  ];
  return (
    <TextPage title="Questions people ask" kicker="faq">
      <div className="divide-y divide-line border-y border-line">
        {qa.map(([q, a]) => (
          <details key={q} className="group py-4">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
              {q}<span className="text-terracotta transition-transform group-open:rotate-45 text-[24px] leading-none">+</span>
            </summary>
            <p className="mt-2 text-bark">{a}</p>
          </details>
        ))}
      </div>
    </TextPage>
  );
}
