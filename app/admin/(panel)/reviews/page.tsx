'use client';

import { useState } from 'react';
import clsx from 'clsx';
import { useStore } from '@/lib/store';
import { Stars } from '@/components/ui';
import { PageHead, Panel, fmtDate } from '@/components/admin/AdminShell';

export default function Reviews() {
  const s = useStore();
  const [tab, setTab] = useState<'waiting' | 'approved'>('waiting');
  const list = s.reviews.filter((r) => (tab === 'waiting' ? !r.approved : r.approved));
  const pname = (id: string) => s.products.find((p) => p.id === id)?.name ?? 'Unknown product';
  return (
    <>
      <PageHead title="Reviews" sub="New reviews stay hidden until you approve them." />
      <div className="mb-4 flex gap-1">
        {(['waiting', 'approved'] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)} className={clsx('h-9 rounded-full border px-4 text-[14px] font-medium', tab === t ? 'border-walnut bg-walnut text-paper' : 'border-line bg-white')}>
            {t === 'waiting' ? 'Waiting' : 'Approved'} <span className="opacity-70">{s.reviews.filter((r) => (t === 'waiting' ? !r.approved : r.approved)).length}</span>
          </button>
        ))}
      </div>
      <div className="space-y-3">
        {list.length === 0 && <Panel className="p-8 text-center text-bark">{tab === 'waiting' ? 'Nothing waiting. All reviews have been read.' : 'No approved reviews yet.'}</Panel>}
        {list.map((r) => (
          <Panel key={r.id} className="flex flex-wrap items-start gap-4 p-4 lg:p-5">
            <div className="min-w-[240px] flex-1">
              <div className="flex flex-wrap items-center gap-3"><Stars value={r.stars} /><span className="text-[14px] text-bark">on <b className="text-walnut">{pname(r.productId)}</b> · {fmtDate(r.createdAt)}</span></div>
              <p className="mt-2">“{r.text}”</p>
              <p className="mt-1 text-[14px] text-bark">{r.name}, {r.city}</p>
            </div>
            <div className="flex gap-2">
              {r.approved ? <button onClick={() => s.setReview(r.id, { approved: false })} className="btn-secondary btn-sm h-9">Hide</button> : <button onClick={() => s.setReview(r.id, { approved: true })} className="btn-primary btn-sm h-9">Approve</button>}
              <button onClick={() => confirm('Delete this review?') && s.deleteReview(r.id)} className="btn btn-sm h-9 border border-raisin/40 text-raisin">Delete</button>
            </div>
          </Panel>
        ))}
      </div>
    </>
  );
}
