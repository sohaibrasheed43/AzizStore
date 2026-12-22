'use client';
import { TextPage, useSettings } from '@/components/TextPage';
import { unsplashWide } from '@/lib/seed';

export default function About() {
  const s = useSettings();
  return (
    <TextPage title="A small shop that went online" kicker="about us" photo={{ src: unsplashWide('1710857397974-f0617001c39e'), alt: 'A display of dried fruits and nuts for sale' }}>
      <p>{s.storeName} started as a counter in a Lahore market where families came every winter for badam, akhrot and chilgoza. People kept asking if we could send their order home, so now we do.</p>
      <p>We still buy the same way: we taste every new lot before it goes on the shelf, and we weigh your order on the shop scale the day you place it. If a batch isn’t good, we don’t sell it.</p>
      <h2>What we sell</h2>
      <p>Nuts, dried fruits, seeds, our own mixes, and gift boxes for Eid and weddings. Most things come in 250g, 500g and 1kg packs so you can try a little before you buy a lot.</p>
      <h2>Come and see us</h2>
      <p>{s.address}. Open every day except Friday afternoon.</p>
    </TextPage>
  );
}
