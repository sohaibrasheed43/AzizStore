'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Copy, Eye, EyeSlash, PencilSimple, Plus } from '@phosphor-icons/react';
import { lowestVariant, rs, useStore } from '@/lib/store';
import { ProductImage, fallbackKind } from '@/components/ui';
import { PageHead, Panel, td, th } from '@/components/admin/AdminShell';

export default function Products() {
  const s = useStore();
  const router = useRouter();
  const [q, setQ] = useState('');
  const list = s.products.filter((p) => !q || `${p.name} ${p.local}`.toLowerCase().includes(q.toLowerCase()));
  const cat = (id: string) => s.categories.find((c) => c.id === id)?.name ?? '—';
  const toggle = (id: string) => { const p = s.products.find((x) => x.id === id)!; s.upsertProduct({ ...p, visible: !p.visible }); };

  return (
    <>
      <PageHead title="Products" sub={`${s.products.length} products, ${s.products.filter((p) => p.visible).length} on the site`} actions={<Link href="/admin/products/new" className="btn-primary btn-sm"><Plus size={18} /> Add product</Link>} />
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products" className="input mb-4 max-w-[360px] bg-white" aria-label="Search products" />
      <Panel className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-[15px]">
          <thead className="border-b border-line"><tr><th className={th}>Product</th><th className={th}>Category</th><th className={`${th} text-right`}>From</th><th className={`${th} text-right`}>Stock</th><th className={th}>On site</th><th className={th}><span className="sr-only">Actions</span></th></tr></thead>
          <tbody className="divide-y divide-line">
            {list.map((p) => {
              const stock = p.variants.reduce((a, v) => a + v.stock, 0);
              const low = p.variants.some((v) => v.stock < 10);
              return (
                <tr key={p.id} className={p.visible ? '' : 'opacity-60'}>
                  <td className={td}>
                    <Link href={`/admin/products/${p.id}`} className="flex items-center gap-3">
                      <ProductImage src={p.images[0]?.src} alt="" kind={fallbackKind(p.categoryId, p.heapKind)} className="h-11 w-11 shrink-0 rounded-lg border border-line" />
                      <span className="leading-5"><b className="font-semibold hover:underline">{p.name}</b><span className="block text-[13px] text-bark">{p.local}</span></span>
                    </Link>
                  </td>
                  <td className={td}>{cat(p.categoryId)}</td>
                  <td className={`${td} text-right tabular-nums`}>{rs(lowestVariant(p).price)}</td>
                  <td className={`${td} text-right tabular-nums ${low ? 'font-semibold text-raisin' : ''}`}>{stock}</td>
                  <td className={td}><span className={p.visible ? 'text-[#4E5A2C]' : 'text-bark'}>{p.visible ? 'Yes' : 'Hidden'}</span></td>
                  <td className={`${td} whitespace-nowrap text-right`}>
                    <Link href={`/admin/products/${p.id}`} aria-label="Edit" className="inline-grid h-9 w-9 place-items-center rounded-lg hover:bg-oat"><PencilSimple size={18} /></Link>
                    <button onClick={() => toggle(p.id)} aria-label={p.visible ? 'Hide' : 'Show'} className="inline-grid h-9 w-9 place-items-center rounded-lg hover:bg-oat">{p.visible ? <EyeSlash size={18} /> : <Eye size={18} />}</button>
                    <button onClick={() => router.push(`/admin/products/${s.duplicateProduct(p.id)}`)} aria-label="Duplicate" className="inline-grid h-9 w-9 place-items-center rounded-lg hover:bg-oat"><Copy size={18} /></button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Panel>
    </>
  );
}
