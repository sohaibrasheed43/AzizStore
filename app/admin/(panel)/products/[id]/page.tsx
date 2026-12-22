'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ArrowLeft, DotsSixVertical, Plus, Trash, UploadSimple } from '@phosphor-icons/react';
import { useStore } from '@/lib/store';
import type { HeapKind, Product, Variant } from '@/lib/types';
import { heapKinds, kindMeta } from '@/components/FruitArt';
import { Field, ProductImage, fallbackKind } from '@/components/ui';
import { PageHead, Panel } from '@/components/admin/AdminShell';

const blank = (): Product => ({
  id: `p-${Date.now()}`, slug: '', name: '', local: '', urdu: '', categoryId: 'c-nuts', description: '', origin: '', taste: '', uses: '',
  nutrition: ['Energy', 'Protein', 'Fat', 'Carbohydrate', 'Fibre'].map((label) => ({ label, value: '' })), storage: '', images: [],
  variants: [{ id: 'new-250g', label: '250g', grams: 250, price: 0, stock: 0, sku: '', compareAt: null }], heapKind: null, badge: null, visible: false, popularity: 50, createdAt: new Date().toISOString(),
});
const slugify = (t: string) => t.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export default function ProductEditor() {
  const { id } = useParams<{ id: string }>();
  const s = useStore();
  const router = useRouter();
  const existing = s.products.find((p) => p.id === id);
  const [p, setP] = useState<Product>(() => existing ?? blank());
  const [url, setUrl] = useState('');
  const [drag, setDrag] = useState<number | null>(null);
  const [saved, setSaved] = useState('');
  const [errors, setErrors] = useState<string[]>([]);
  useEffect(() => { if (existing) setP(existing); }, [existing?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const up = (patch: Partial<Product>) => setP((x) => ({ ...x, ...patch }));
  const upV = (i: number, patch: Partial<Variant>) => setP((x) => ({ ...x, variants: x.variants.map((v, k) => (k === i ? { ...v, ...patch } : v)) }));
  const heapTaken = (k: HeapKind) => s.products.find((x) => x.heapKind === k && x.id !== p.id);

  const save = () => {
    const errs: string[] = [];
    if (!p.name.trim()) errs.push('Name is required.');
    const slug = p.slug.trim() || slugify(p.name);
    if (s.products.some((x) => x.slug === slug && x.id !== p.id)) errs.push('Another product already uses that slug.');
    if (p.variants.some((v) => !v.label.trim() || v.price <= 0)) errs.push('Every variant needs a weight and a price above 0.');
    setErrors(errs);
    if (errs.length) return;
    const fixed: Product = { ...p, slug, variants: p.variants.map((v) => ({ ...v, id: v.id.startsWith('new-') ? `${slug}-${v.label}-${Date.now() % 10000}` : v.id, sku: v.sku || `${slug.slice(0, 4).toUpperCase()}-${v.label.toUpperCase()}` })) };
    // a heap kind belongs to one product
    if (fixed.heapKind) { const other = heapTaken(fixed.heapKind); if (other) s.upsertProduct({ ...other, heapKind: null }); }
    s.upsertProduct(fixed);
    setP(fixed);
    setSaved('Saved');
    setTimeout(() => setSaved(''), 1800);
    if (id === 'new') router.replace(`/admin/products/${fixed.id}`);
  };

  const onFiles = (files: FileList | null) => {
    if (!files) return;
    Array.from(files).forEach((f) => {
      const r = new FileReader();
      // stored as data URLs locally; Supabase Storage (product-images bucket) replaces this
      r.onload = () => setP((x) => ({ ...x, images: [...x.images, { src: String(r.result), alt: x.name }] }));
      r.readAsDataURL(f);
    });
  };

  return (
    <>
      <Link href="/admin/products" className="mb-3 inline-flex items-center gap-1.5 text-[14px] text-bark hover:text-walnut"><ArrowLeft size={16} /> Products</Link>
      <PageHead
        title={existing ? p.name || 'Untitled' : 'New product'}
        actions={<>
          {saved && <span className="self-center font-semibold text-[#4E5A2C]">{saved}</span>}
          {existing && <a href={`/products/${p.slug}`} target="_blank" className="btn-secondary btn-sm">Preview on site</a>}
          <button onClick={save} className="btn-primary btn-sm">Save</button>
        </>}
      />
      {errors.length > 0 && <div className="mb-4 rounded-card border border-raisin/30 bg-raisin/5 p-3 text-raisin" role="alert">{errors.map((e) => <p key={e}>{e}</p>)}</div>}

      <div className="grid gap-4 xl:grid-cols-[1.5fr_1fr]">
        <div className="space-y-4">
          <Panel className="space-y-4 p-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Name (English)" htmlFor="pe-name"><input id="pe-name" className="input" value={p.name} onChange={(e) => up({ name: e.target.value })} /></Field>
              <Field label="Local name" htmlFor="pe-local" hint="e.g. Badam"><input id="pe-local" className="input" value={p.local} onChange={(e) => up({ local: e.target.value })} /></Field>
              <Field label="Urdu name" htmlFor="pe-urdu"><input id="pe-urdu" dir="rtl" className="input font-urdu" value={p.urdu} onChange={(e) => up({ urdu: e.target.value })} /></Field>
              <Field label="Slug" htmlFor="pe-slug" hint={`/products/${p.slug || slugify(p.name) || '…'}`}><input id="pe-slug" className="input" value={p.slug} onChange={(e) => up({ slug: slugify(e.target.value) })} /></Field>
              <Field label="Category" htmlFor="pe-cat"><select id="pe-cat" className="input" value={p.categoryId} onChange={(e) => up({ categoryId: e.target.value })}>{s.categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
              <Field label="Badge" htmlFor="pe-badge"><select id="pe-badge" className="input" value={p.badge ?? ''} onChange={(e) => up({ badge: (e.target.value || null) as Product['badge'] })}><option value="">None</option><option>Best seller</option><option>New</option><option>Sale</option></select></Field>
            </div>
            <Field label="Description" htmlFor="pe-desc"><textarea id="pe-desc" rows={3} className="input h-auto py-3" value={p.description} onChange={(e) => up({ description: e.target.value })} /></Field>
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Origin" htmlFor="pe-origin"><input id="pe-origin" className="input" value={p.origin} onChange={(e) => up({ origin: e.target.value })} /></Field>
              <Field label="Taste" htmlFor="pe-taste"><input id="pe-taste" className="input" value={p.taste} onChange={(e) => up({ taste: e.target.value })} /></Field>
              <Field label="Uses" htmlFor="pe-uses"><input id="pe-uses" className="input" value={p.uses} onChange={(e) => up({ uses: e.target.value })} /></Field>
            </div>
            <Field label="Storage" htmlFor="pe-storage"><textarea id="pe-storage" rows={2} className="input h-auto py-3" value={p.storage} onChange={(e) => up({ storage: e.target.value })} /></Field>
          </Panel>

          <Panel className="p-5">
            <div className="mb-3 flex items-center justify-between"><p className="font-semibold">Variants</p><button onClick={() => up({ variants: [...p.variants, { id: `new-${Date.now()}`, label: '', grams: 0, price: 0, stock: 0, sku: '', compareAt: null }] })} className="btn-secondary btn-sm h-9"><Plus size={16} /> Add weight</button></div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-[14px]">
                <thead><tr className="text-left text-[12px] uppercase tracking-wider text-bark"><th className="pb-2">Weight</th><th className="pb-2">Grams</th><th className="pb-2">Price (Rs)</th><th className="pb-2">Compare-at</th><th className="pb-2">Stock</th><th className="pb-2">SKU</th><th /></tr></thead>
                <tbody>
                  {p.variants.map((v, i) => (
                    <tr key={v.id}>
                      <td className="pr-2 pb-2"><input aria-label="Weight label" className="input h-10" value={v.label} onChange={(e) => upV(i, { label: e.target.value })} /></td>
                      <td className="pr-2 pb-2"><input aria-label="Grams" type="number" className="input h-10" value={v.grams} onChange={(e) => upV(i, { grams: +e.target.value })} /></td>
                      <td className="pr-2 pb-2"><input aria-label="Price" type="number" className="input h-10" value={v.price} onChange={(e) => upV(i, { price: +e.target.value })} /></td>
                      <td className="pr-2 pb-2"><input aria-label="Compare-at price" type="number" className="input h-10" value={v.compareAt ?? ''} onChange={(e) => upV(i, { compareAt: e.target.value ? +e.target.value : null })} /></td>
                      <td className="pr-2 pb-2"><input aria-label="Stock" type="number" className="input h-10" value={v.stock} onChange={(e) => upV(i, { stock: +e.target.value })} /></td>
                      <td className="pr-2 pb-2"><input aria-label="SKU" className="input h-10" value={v.sku} onChange={(e) => upV(i, { sku: e.target.value })} /></td>
                      <td className="pb-2"><button aria-label="Remove variant" disabled={p.variants.length === 1} onClick={() => up({ variants: p.variants.filter((_, k) => k !== i) })} className="grid h-10 w-10 place-items-center rounded-lg text-bark hover:bg-oat disabled:opacity-30"><Trash size={18} /></button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>

          <Panel className="p-5">
            <p className="mb-3 font-semibold">Nutrition per 100g</p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              {p.nutrition.map((n, i) => (
                <Field key={n.label} label={n.label} htmlFor={`pe-n${i}`}><input id={`pe-n${i}`} className="input h-10" value={n.value} onChange={(e) => up({ nutrition: p.nutrition.map((x, k) => (k === i ? { ...x, value: e.target.value } : x)) })} /></Field>
              ))}
            </div>
          </Panel>
        </div>

        <div className="space-y-4">
          <Panel className="space-y-3 p-5">
            <label className="flex items-center justify-between gap-3"><span className="font-semibold">Visible on site</span><input type="checkbox" className="h-5 w-5 accent-terracotta" checked={p.visible} onChange={(e) => up({ visible: e.target.checked })} /></label>
            <Field label="Heap kind" htmlFor="pe-heap" hint="Which pieces of the home page pile open this product.">
              <select id="pe-heap" className="input" value={p.heapKind ?? ''} onChange={(e) => up({ heapKind: (e.target.value || null) as HeapKind | null })}>
                <option value="">Not in the heap</option>
                {heapKinds.map((k) => <option key={k} value={k}>{kindMeta[k].name}{heapTaken(k) ? ` (now: ${heapTaken(k)!.name})` : ''}</option>)}
              </select>
            </Field>
          </Panel>

          <Panel className="p-5">
            <p className="mb-1 font-semibold">Photos</p>
            <p className="mb-3 text-[13px] text-bark">Drag to reorder. The first photo is the main one. Write alt text for each.</p>
            <ul className="space-y-2">
              {p.images.map((im, i) => (
                <li key={i} draggable onDragStart={() => setDrag(i)} onDragOver={(e) => e.preventDefault()} onDrop={() => { if (drag === null) return; const arr = [...p.images]; const [m] = arr.splice(drag, 1); arr.splice(i, 0, m); up({ images: arr }); setDrag(null); }} className="flex items-center gap-2 rounded-lg border border-line bg-paper p-2">
                  <DotsSixVertical size={18} className="cursor-grab text-bark" />
                  <ProductImage src={im.src} alt="" kind={fallbackKind(p.categoryId, p.heapKind)} className="h-12 w-12 shrink-0 rounded-md" />
                  <input aria-label="Alt text" className="input h-10 flex-1" value={im.alt} onChange={(e) => up({ images: p.images.map((x, k) => (k === i ? { ...x, alt: e.target.value } : x)) })} />
                  <button aria-label="Remove photo" onClick={() => up({ images: p.images.filter((_, k) => k !== i) })} className="grid h-10 w-10 place-items-center rounded-lg text-bark hover:bg-oat"><Trash size={18} /></button>
                </li>
              ))}
            </ul>
            <label onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); onFiles(e.dataTransfer.files); }} className="mt-3 flex cursor-pointer flex-col items-center gap-1 rounded-card border-2 border-dashed border-line p-5 text-center text-bark hover:border-bark">
              <UploadSimple size={22} />
              <span>Drop photos here or <u>choose files</u></span>
              <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => onFiles(e.target.files)} />
            </label>
            <div className="mt-3 flex gap-2">
              <input aria-label="Photo URL" placeholder="…or paste an image URL" className="input h-10" value={url} onChange={(e) => setUrl(e.target.value)} />
              <button onClick={() => { if (url.trim()) { up({ images: [...p.images, { src: url.trim(), alt: p.name }] }); setUrl(''); } }} className="btn-secondary btn-sm h-10">Add</button>
            </div>
          </Panel>
        </div>
      </div>
    </>
  );
}
