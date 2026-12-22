'use client';

import Link from 'next/link';
import { FacebookLogo, InstagramLogo, TiktokLogo, WhatsappLogo } from '@phosphor-icons/react';
import { useStore, waLink } from '@/lib/store';
import { AlmondDoodle } from './ui';
import { Logo } from './Header';

export function Footer() {
  const s = useStore();
  const cats = [...s.categories].sort((a, b) => a.sort - b.sort);
  return (
    <footer className="mt-10 border-t border-line bg-oat">
      <div className="wrap grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div className="space-y-3">
          <Logo size="lg" tagline />
          <p className="max-w-[280px] text-bark">Pulses, spices and dry fruits from our shop in Lahore, now taking orders online. We weigh and pack after you order.</p>
          <AlmondDoodle className="h-14 w-10 -rotate-12" />
        </div>
        <div>
          <h3 className="label mb-3 uppercase tracking-wider">Shop</h3>
          <ul className="space-y-2">
            <li><Link href="/shop" className="hover:text-terracotta">Shop all</Link></li>
            {cats.map((c) => <li key={c.id}><Link href={`/shop/${c.slug}`} className="hover:text-terracotta">{c.name}</Link></li>)}
          </ul>
        </div>
        <div>
          <h3 className="label mb-3 uppercase tracking-wider">Help</h3>
          <ul className="space-y-2">
            <li><Link href="/track" className="hover:text-terracotta">Track order</Link></li>
            <li><Link href="/delivery" className="hover:text-terracotta">Delivery & returns</Link></li>
            <li><Link href="/faq" className="hover:text-terracotta">FAQ</Link></li>
            <li><Link href="/about" className="hover:text-terracotta">About us</Link></li>
            <li><Link href="/contact" className="hover:text-terracotta">Contact</Link></li>
          </ul>
        </div>
        <div className="space-y-3">
          <h3 className="label mb-3 uppercase tracking-wider">Visit or message</h3>
          <a className="flex items-center gap-2 font-semibold hover:text-terracotta" href={waLink(s.settings.whatsapp)}>
            <WhatsappLogo size={20} /> {s.settings.whatsapp}
          </a>
          <p className="text-bark">{s.settings.address}</p>
          <div className="flex gap-1 pt-1">
            {[InstagramLogo, FacebookLogo, TiktokLogo].map((I, i) => (
              <a key={i} href="#" aria-label={['Instagram', 'Facebook', 'TikTok'][i]} className="grid h-11 w-11 place-items-center rounded-full hover:bg-paper"><I size={20} /></a>
            ))}
          </div>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="wrap flex flex-wrap items-center justify-between gap-2 py-4 text-[13px] text-bark">
          <span>© {new Date().getFullYear()} {s.settings.storeName}. Prices in PKR.</span>
          <span>Photos: Unsplash (free licence), placeholders until our own shoot.</span>
        </div>
      </div>
    </footer>
  );
}
