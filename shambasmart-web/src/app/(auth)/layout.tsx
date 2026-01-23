'use client';

import { useSettingsStore } from '@/lib/stores/settings-store';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { language } = useSettingsStore();
  const t = (en: string, sw: string) => (language === 'sw' ? sw : en);

  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center bg-gradient-to-b from-green-50 to-background px-4 py-8">
      <div className="w-full max-w-md">
        {children}
      </div>

      {/* Simple footer */}
      <p className="mt-8 text-center text-sm text-muted-foreground">
        {t(
          '© 2024 ShambaSmart. Free for Nakuru farmers.',
          '© 2024 ShambaSmart. Bure kwa wakulima wa Nakuru.'
        )}
      </p>
    </div>
  );
}
