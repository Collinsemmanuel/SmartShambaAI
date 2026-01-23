'use client';

import Link from 'next/link';
import { useSettingsStore } from '@/lib/stores/settings-store';

export function Footer() {
  const { language } = useSettingsStore();

  const t = (en: string, sw: string) => (language === 'sw' ? sw : en);

  return (
    <footer className="border-t bg-muted/30">
      <div className="container px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="text-2xl">🌱</span>
              <span className="font-bold text-lg">ShambaSmart</span>
            </div>
            <p className="text-sm text-muted-foreground">
              {t(
                'Free agricultural courses for Nakuru County farmers.',
                'Kozi za kilimo za bure kwa wakulima wa Kaunti ya Nakuru.'
              )}
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold mb-3">{t('Quick Links', 'Viungo vya Haraka')}</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/courses" className="text-muted-foreground hover:text-primary">
                  {t('All Courses', 'Kozi Zote')}
                </Link>
              </li>
              <li>
                <Link href="/institutions" className="text-muted-foreground hover:text-primary">
                  {t('Institutions', 'Taasisi')}
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-muted-foreground hover:text-primary">
                  {t('About Us', 'Kuhusu Sisi')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-semibold mb-3">{t('Contact', 'Wasiliana')}</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>{t('Nakuru County, Kenya', 'Kaunti ya Nakuru, Kenya')}</li>
              <li>
                <a href="tel:+254700000000" className="hover:text-primary">
                  +254 700 000 000
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t mt-8 pt-6 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} ShambaSmart. {t('All rights reserved.', 'Haki zote zimehifadhiwa.')}
          </p>
          <p className="text-sm text-muted-foreground">
            {t('Built for Nakuru Farmers', 'Imejengwa kwa Wakulima wa Nakuru')} 🇰🇪
          </p>
        </div>
      </div>
    </footer>
  );
}
