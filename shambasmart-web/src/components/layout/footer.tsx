'use client';

import Link from 'next/link';
import Image from 'next/image';
import { MessageCircle } from 'lucide-react';
import { useSettingsStore } from '@/lib/stores/settings-store';

// WhatsApp bot number (Twilio number from env)
const WHATSAPP_BOT_NUMBER = '254783081863';

export function Footer() {
  const { language } = useSettingsStore();

  const t = (en: string, sw: string) => (language === 'sw' ? sw : en);

  return (
    <footer className="border-t bg-muted/30">
      <div className="container px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div>
            <div className="mb-3">
              <Image
                src="/ShambasmartLogo.png"
                alt="ShambaSmart"
                width={140}
                height={35}
                className="h-9 w-auto"
              />
            </div>
            <p className="text-sm text-muted-foreground">
              {t(
                'Free agricultural courses and facilities for Nakuru County farmers.',
                'Kozi za kilimo na vituo vya bure kwa wakulima wa Kaunti ya Nakuru.'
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
                <Link href="/map" className="text-muted-foreground hover:text-primary">
                  {t('Facilities Map', 'Ramani ya Vituo')}
                </Link>
              </li>
              <li>
                <Link href="/map/cooperatives" className="text-muted-foreground hover:text-primary">
                  {t('Cooperatives', 'Vyama vya Ushirika')}
                </Link>
              </li>
              <li>
                <Link href="/map/extension" className="text-muted-foreground hover:text-primary">
                  {t('Extension Officers', 'Maafisa wa Ugani')}
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="text-muted-foreground hover:text-primary">
                  {t('Pricing & Plans', 'Bei na Mipango')}
                </Link>
              </li>
              <li>
                <Link href="/news" className="text-muted-foreground hover:text-primary">
                  {t('News & Updates', 'Habari na Sasisho')}
                </Link>
              </li>
              <li>
                <Link href="/policy" className="text-muted-foreground hover:text-primary">
                  {t('Agroecology Policy', 'Sera ya Kilimo Endelevu')}
                </Link>
              </li>
            </ul>
          </div>

          {/* WhatsApp Bot */}
          <div>
            <h3 className="font-semibold mb-3">{t('WhatsApp Bot', 'Bot ya WhatsApp')}</h3>
            <p className="text-sm text-muted-foreground mb-3">
              {t(
                'Get farming advice and find facilities via WhatsApp!',
                'Pata ushauri wa kilimo na upate vituo kupitia WhatsApp!'
              )}
            </p>
            <a
              href={`https://wa.me/${WHATSAPP_BOT_NUMBER}?text=${encodeURIComponent(t('Hello ShambaSmart!', 'Habari ShambaSmart!'))}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
            >
              <MessageCircle className="h-4 w-4" />
              {t('Chat on WhatsApp', 'Soga WhatsApp')}
            </a>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-semibold mb-3">{t('Contact', 'Wasiliana')}</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>{t('Nakuru County, Kenya', 'Kaunti ya Nakuru, Kenya')}</li>
              <li>
                <a href={`tel:+${WHATSAPP_BOT_NUMBER}`} className="hover:text-primary">
                  +{WHATSAPP_BOT_NUMBER.replace(/(\d{3})(\d{3})(\d{6})/, '$1 $2 $3')}
                </a>
              </li>
              <li>
                <a
                  href={`https://wa.me/${WHATSAPP_BOT_NUMBER}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-green-600 flex items-center gap-1"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  WhatsApp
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
