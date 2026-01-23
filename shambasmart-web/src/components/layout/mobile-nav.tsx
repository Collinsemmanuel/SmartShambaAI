'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, BookOpen, User, Settings } from 'lucide-react';
import { useAuthStore } from '@/lib/stores/auth-store';
import { useSettingsStore } from '@/lib/stores/settings-store';
import { cn } from '@/lib/utils';

const navItems = [
  { name: 'Home', nameSwahili: 'Nyumbani', href: '/', icon: Home },
  { name: 'Courses', nameSwahili: 'Kozi', href: '/courses', icon: BookOpen },
  { name: 'Profile', nameSwahili: 'Wasifu', href: '/profile', icon: User, requiresAuth: true },
  { name: 'Settings', nameSwahili: 'Mipangilio', href: '/settings', icon: Settings },
];

export function MobileNav() {
  const pathname = usePathname();
  const { isAuthenticated } = useAuthStore();
  const { language } = useSettingsStore();

  // Filter items based on auth status
  const visibleItems = navItems.filter((item) => !item.requiresAuth || isAuthenticated);

  // Replace profile with login if not authenticated
  const items = visibleItems.map((item) => {
    if (item.href === '/profile' && !isAuthenticated) {
      return { ...item, name: 'Login', nameSwahili: 'Ingia', href: '/login' };
    }
    return item;
  });

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t bg-background md:hidden">
      <div className="flex items-center justify-around h-16">
        {items.slice(0, 4).map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex flex-col items-center justify-center w-full h-full gap-1 text-xs transition-colors',
                isActive ? 'text-primary' : 'text-muted-foreground'
              )}
            >
              <Icon className={cn('h-5 w-5', isActive && 'text-primary')} />
              <span>{language === 'sw' ? item.nameSwahili : item.name}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
