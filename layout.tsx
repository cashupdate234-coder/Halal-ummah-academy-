import './globals.css';
import type { Metadata } from 'next';
import { Inter, Amiri } from 'next/font/google';
import Link from 'next/link';
import { SiteHeader } from '@/components/site-header';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const amiri = Amiri({ subsets: ['arabic'], weight: ['400', '700'], variable: '--font-amiri' });

export const metadata: Metadata = {
  title: {
    default: 'Halal Ummah Academy - Halal Earning is Fard',
    template: '%s | Halal Ummah Academy',
  },
  description:
    'Learn how to build 1000 halal branches without riba, free mixing, music. Brotherhood economy, find halal merchant, Mudarabah skill-for-equity, Waqf and Kitabah.',
  keywords: [
    'halal earning',
    'waqf',
    'mudarabah',
    'no riba',
    'brotherhood economy',
    'halal business Nigeria',
  ],
  manifest: '/manifest.json',
  icons: { icon: '/icon.svg' },
  viewport: 'width=device-width, initial-scale=1',
};

function SiteFooter() {
  return (
    <footer className="royal-gradient text-primary-foreground/80 mt-16">
      <div className="max-w-6xl mx-auto px-4 py-12 grid gap-8 md:grid-cols-3 text-sm">
        <div>
          <p className="gold-text font-bold text-lg mb-2">Halal Ummah Academy</p>
          <p>Brother to Brother. Building 1000 halal branches without riba, free mixing, or music.</p>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Link href="/lectures" className="hover:text-white">Lectures</Link>
          <Link href="/brotherhood" className="hover:text-white">Brotherhood</Link>
          <Link href="/merchants" className="hover:text-white">Merchants</Link>
          <Link href="/waqf" className="hover:text-white">Waqf</Link>
          <Link href="/kitabah" className="hover:text-white">Kitabah</Link>
          <Link href="/admin" className="hover:text-white">Admin</Link>
        </div>
        <div>
          <p className="font-arabic text-2xl text-amber-400" dir="rtl">هَذَا وَقْفٌ لِلَّهِ</p>
          <p className="mt-2">This is a Waqf for Allah.</p>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs">
        © {new Date().getFullYear()} Halal Ummah Academy. Halal Earning is Fard.
      </div>
    </footer>
  );
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${amiri.variable}`}>
      <body className="min-h-screen flex flex-col">
        <SiteHeader />
        <main className="flex-1 pt-24">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
