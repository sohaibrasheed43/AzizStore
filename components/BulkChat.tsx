'use client';

import { ChatsCircle, WhatsappLogo } from '@phosphor-icons/react';
import clsx from 'clsx';
import { rs, useStore, waLink, type ResolvedLine } from '@/lib/store';

export const kg = (g: number) => (g >= 1000 ? `${+(g / 1000).toFixed(2)}kg` : `${g}g`);

/** Products whose total weight in the cart is above the bulk threshold (deals count by their items). */
export function bulkItems(lines: ResolvedLine[], products: ReturnType<typeof useStore.getState>['products'], from: number) {
  const grams: Record<string, number> = {};
  for (const l of lines)
    for (const u of l.units) {
      const p = products.find((x) => x.variants.some((v) => v.id === u.variantId));
      const v = p?.variants.find((x) => x.id === u.variantId);
      if (p && v) grams[p.id] = (grams[p.id] ?? 0) + v.grams * u.qty * l.qty;
    }
  return Object.entries(grams)
    .filter(([, g]) => g > from)
    .map(([id, g]) => ({ product: products.find((p) => p.id === id)!, grams: g }));
}

/*
  Shown when someone wants more than 1kg of anything: offers a WhatsApp chat with the seller
  to negotiate a bulk price or ask for a custom order. Checkout still works as normal.
*/
export function BulkChat({ items, compact, className }: { items: { name: string; grams: number; price?: number }[]; compact?: boolean; className?: string }) {
  const s = useStore((x) => x.settings);
  if (!items.length) return null;
  const first = s.sellerName.split(' ')[0];
  const list = items.map((i) => `• ${i.name}: ${kg(i.grams)}${i.price ? ` (site price ${rs(i.price)})` : ''}`).join('\n');
  const text = `Assalam o alaikum ${first}, I’m looking at a bulk order from ${s.storeName}:\n${list}\nCan you give me a better price, or a custom order?`;
  return (
    <div className={clsx('rounded-card border border-dashed border-pistachio bg-pistachio/10', compact ? 'p-3' : 'p-4', className)}>
      <div className="flex gap-3">
        <ChatsCircle size={compact ? 22 : 26} className="mt-0.5 shrink-0 text-[#5E6B33]" />
        <div className="min-w-0">
          <p className="font-semibold leading-5">Buying more than {kg(s.bulkFromGrams)}?</p>
          <p className="mt-0.5 text-[14px] leading-5 text-bark">
            Chat with {s.sellerName} on WhatsApp for a bulk price or a custom order{items.length === 1 ? ` of ${items[0].name.toLowerCase()}` : ''}.
          </p>
          <a href={waLink(s.whatsapp, text)} target="_blank" rel="noopener" className="btn btn-sm mt-2.5 h-10 bg-[#25D366] text-[#0B3B1E] hover:bg-[#1FBF5A]">
            <WhatsappLogo size={18} weight="fill" /> Chat with {first}
          </a>
        </div>
      </div>
    </div>
  );
}
