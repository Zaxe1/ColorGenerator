import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { AuthProvider } from '@/components/auth/auth-context';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  metadataBase: new URL('https://chroma-color-studio.vercel.app'),
  title: 'Chroma — Color Studio',
  description: 'Generate beautiful color palettes, fine-tune with RGB/HSL sliders, check WCAG contrast, and save your favorites.',
  openGraph: {
    title: 'Chroma — Color Studio',
    description: 'Generate, tune, and save beautiful accessible color palettes.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} bg-zinc-950 text-white antialiased`}>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
