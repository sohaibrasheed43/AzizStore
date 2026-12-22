import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/figtree';
import '@fontsource-variable/nunito';
import '@fontsource/poppins/600.css';
import '@fontsource/poppins/800.css';
import '@fontsource/kalam/400.css';
import '@fontsource/kalam/700.css';
import '@fontsource/noto-nastaliq-urdu/400.css';
import './globals.css';
import { Providers } from '@/components/Providers';

export const metadata: Metadata = {
  title: { default: 'Aziz Mart · Pulses, spices and dry fruits', template: '%s · Aziz Mart' },
  description: 'Badam, kaju, pista, khajoor and more from Aziz Mart, packed after you order. Cash on delivery across Pakistan.',
};
export const viewport: Viewport = { themeColor: '#FBF6EE' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
