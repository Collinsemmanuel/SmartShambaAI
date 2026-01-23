'use client';

import Link from 'next/link';
import { useSettingsStore } from '@/lib/stores/settings-store';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { language } = useSettingsStore();
  const t = (en: string, sw: string) => (language === 'sw' ? sw : en);

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-green-50 to-background">
      {/* Simple header */}
      <header className="py-4 px-4">
        <Link href="/" className="flex items-center gap-2 w-fit">
          <span className="text-2xl">🌱</span>
          <span className="font-bold text-xl text-primary">ShambaSmart</span>
        </Link>
      </header>

      {/* Main content */}
      <main className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-md">
          {children}
        </div>
      </main>

      {/* Simple footer */}
      <footer className="py-4 text-center text-sm text-muted-foreground">
        <p>
          {t(
            '© 2024 ShambaSmart. Free for Nakuru farmers.',
            '© 2024 ShambaSmart. Bure kwa wakulima wa Nakuru.'
          )}
        </p>
      </footer>
    </div>
  );
}
