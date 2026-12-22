'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useStore } from '@/lib/store';
import { Field } from '@/components/ui';
import { USE_SUPABASE } from '@/lib/api';

export default function Login() {
  const s = useStore();
  const router = useRouter();
  const [email, setEmail] = useState('owner@azizmart.pk');
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');
  return (
    <div className="grid min-h-screen place-items-center bg-oat px-5">
      <form
        className="w-full max-w-[380px] space-y-5 rounded-card border border-line bg-paper p-7"
        onSubmit={async (e) => { e.preventDefault(); setErr(''); if (await s.login(email, pw)) router.push('/admin'); else setErr('Wrong email or password.'); }}
      >
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/aziz-logo.png" alt={s.settings.storeName} className="mx-auto mb-2 h-36 w-36 rounded-card" />
          <p className="text-center font-brand text-[22px] font-extrabold">{s.settings.storeName} <span className="font-hand text-[16px] font-normal text-terracotta">admin</span></p>
          <p className="text-center text-bark">Sign in to manage orders and products.</p>
        </div>
        <Field label="Email" htmlFor="ad-email"><input id="ad-email" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
        <Field label="Password" htmlFor="ad-pw" error={err}><input id="ad-pw" type="password" className="input" value={pw} onChange={(e) => setPw(e.target.value)} /></Field>
        <button className="btn-primary w-full">Sign in</button>
        {!USE_SUPABASE && <p className="rounded-lg bg-oat px-3 py-2 text-[13px] text-bark">Local demo mode: use any email and password <b className="text-walnut">admin123</b>.</p>}
      </form>
    </div>
  );
}
