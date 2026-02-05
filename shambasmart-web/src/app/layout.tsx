import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Providers } from '@/lib/providers';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { MobileNav } from '@/components/layout/mobile-nav';
import { ShambaBot } from '@/components/support/shamba-bot';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
});

export const metadata: Metadata = {
  title: {
    default: 'ShambaSmart - Learn Smart Farming',
    template: '%s | ShambaSmart',
  },
  description: 'Free agricultural courses for Nakuru County farmers. Jifunze kilimo bora.',
  keywords: ['agriculture', 'farming', 'courses', 'Nakuru', 'Kenya', 'LMS', 'kilimo'],
  authors: [{ name: 'ShambaSmart' }],
  openGraph: {
    type: 'website',
    locale: 'en_KE',
    url: 'https://shambasmart.co.ke',
    siteName: 'ShambaSmart',
    title: 'ShambaSmart - Learn Smart Farming',
    description: 'Free agricultural courses for Nakuru County farmers.',
  },
  manifest: '/manifest.json',
};

export const viewport: Viewport = {
  themeColor: '#1F7A4D', // ShambaSmart Deep Green
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
        <Providers>
          <div className="flex min-h-screen flex-col">
            <Header />
            <main className="flex-1 pb-16 md:pb-0">{children}</main>
            <Footer />
            <MobileNav />
            <ShambaBot />
          </div>
        </Providers>
      </body>
    </html>
  );
}
