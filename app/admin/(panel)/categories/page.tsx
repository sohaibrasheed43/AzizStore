'use client';

import { useState } from 'react';
import { ArrowDown, ArrowUp, Plus } from '@phosphor-icons/react';
import { useStore } from '@/lib/store';
import type { Category } from '@/lib/types';
import { ProductImage } from '@/components/ui';
import { PageHead, Panel } from '@/components/admin/AdminShell';

export default function Categories() {
  const s = useStore();
  const list = [...s.categories].sort((a, b) => a.sort - b.sort);
  const [edit, setEdit] = useState<Category | null>(null);
  const count = (id: string) => s.products.filter((p) => p.categoryId === id).length;

  return (
    <>
      <PageHead title="Categories" sub="The order here is the order on the home page and in the menu." actions={<button onClick={() => setEdit({ id: `c-${Date.now()}`, slug: '', name: '', blurb: '', image: '', sort: list.length + 1 })} className="btn-primary btn-sm"><Plus size={18} /> Add category</button>} />
      <Panel>
        <ul className="divide-y divide-line">
          {list.map((c, i) => (
            <li key={c.id} className="flex items-center gap-3 px-4 py-3">
              <div className="flex flex-col">
                <button aria-label="Move up" disabled={i === 0} onClick={() => s.moveCategory(c.id, -1)} className="grid h-7 w-8 place-items-center rounded hover:bg-oat disabled:opacity-30"><ArrowUp size={16} /></button>
                <button aria-label="Move down" disabled={i === list.length - 1} onClick={() => s.moveCategory(c.id, 1)} className="grid h-7 w-8 place-items-center rounded hover:bg-oat disabled:opacity-30"><ArrowDown size={16} /></button>
              </div>
              <ProductImage src={c.image} alt="" kind="almond" className="h-14 w-14 shrink-0 rounded-lg border border-line" />
              <div className="min-w-0 flex-1"><p className="font-semibold">{c.name} {i === 0 && <span className="ml-1 text-[12px] font-normal text-bark">(big tile)</span>}</p><p className="truncate text-[14px] text-bark">{c.blurb} · {count(c.id)} products</p></div>
              <button onClick={() => setEdit(c)} className="btn-secondary btn-sm h-9">Edit</button>
            </li>
          ))}
        </ul>
      </Panel>

      {edit && (
        <div className="fixed inset-0 z-50 grid place-items-center p-4" role="dialog" aria-modal aria-label="Edit category">
          <div className="absolute inset-0 bg-walnut/40" onClick={() => setEdit(null)} />
          <form
            className="relative w-full max-w-[460px] space-y-4 rounded-card bg-paper p-6 shadow-drawer"
            onSubmit={(e) => { e.preventDefault(); if (!edit.name.trim()) return; s.upsertCategory({ ...edit, slug: edit.slug || edit.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') }); setEdit(null); }}
          >
            <p className="font-display text-[22px] font-extrabold">{edit.name || 'New category'}</p>
            <label className="block"><span className="mb-1 block text-[14px] font-semibold">Name</span><input className="input" value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} required /></label>
            <label className="block"><span className="mb-1 block text-[14px] font-semibold">One-line description</span><input className="input" value={edit.blurb} onChange={(e) => setEdit({ ...edit, blurb: e.target.value })} /></label>
            <label className="block"><span className="mb-1 block text-[14px] font-semibold">Photo URL</span><input className="input" value={edit.image} onChange={(e) => setEdit({ ...edit, image: e.target.value })} /></label>
            <div className="flex justify-end gap-2"><button type="button" onClick={() => setEdit(null)} className="btn-secondary btn-sm">Cancel</button><button className="btn-primary btn-sm">Save</button></div>
          </form>
        </div>
      )}
    </>
  );
}
