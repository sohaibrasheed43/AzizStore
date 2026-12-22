'use client';
import { Phone, WhatsappLogo, MapPin } from '@phosphor-icons/react';
import { TextPage, useSettings } from '@/components/TextPage';
import { waLink } from '@/lib/store';

export default function Contact() {
  const s = useSettings();
  const wa = waLink(s.whatsapp);
  return (
    <TextPage title="Talk to us" kicker="contact">
      <p>WhatsApp {s.sellerName} directly, it’s the quickest. We reply between 10am and 10pm, usually within the hour.</p>
      <ul className="space-y-3 !text-[17px] [&_a]:!no-underline">
        <li><a href={wa} className="btn-primary !text-white"><WhatsappLogo size={20} /> WhatsApp {s.whatsapp}</a></li>
        <li className="flex items-center gap-3"><Phone size={20} /> <a href={`tel:${s.phone.replace(/\s/g, '')}`}>{s.phone}</a></li>
        <li className="flex items-center gap-3"><MapPin size={20} /> {s.address}</li>
      </ul>
      <div className="overflow-hidden rounded-card border border-line">
        <iframe title="Shop location map" className="h-[320px] w-full" loading="lazy" src={`https://www.google.com/maps?q=${encodeURIComponent(s.address)}&output=embed`} />
      </div>
    </TextPage>
  );
}
