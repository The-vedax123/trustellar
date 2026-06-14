'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { PublicNav } from '@/components/PublicNav';
import { clsx } from 'clsx';
import {
  Rocket, BookOpen, KeyRound, Terminal, Boxes, Code2,
} from 'lucide-react';

const devNav = [
  { href: '/developers', label: 'Overview', icon: Rocket },
  { href: '/developers/docs', label: 'API Reference', icon: BookOpen },
  { href: '/developers/api-keys', label: 'API Keys', icon: KeyRound },
  { href: '/developers/sdk', label: 'SDK', icon: Terminal },
  { href: '/developers/contracts', label: 'Soroban Contracts', icon: Boxes },
  { href: '/developers/examples', label: 'Examples', icon: Code2 },
];

export default function DevelopersLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <div className="flex min-h-screen flex-col">
      <PublicNav />
      <div className="section flex w-full flex-1 gap-8 py-8">
        <aside className="hidden w-56 shrink-0 lg:block">
          <div className="sticky top-24">
            <p className="px-3 pb-3 text-[10px] font-semibold uppercase tracking-wider text-[rgb(var(--muted-foreground))]">Developer Portal</p>
            <nav className="space-y-1">
              {devNav.map((item) => {
                const active = pathname === item.href;
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={clsx(
                      'group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all',
                      active ? 'bg-stellar-500/10 text-stellar-600 dark:text-stellar-400' : 'text-[rgb(var(--muted-foreground))] hover:bg-[rgb(var(--muted))] hover:text-[rgb(var(--foreground))]'
                    )}
                  >
                    {active && <span className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-stellar-500" />}
                    <Icon className={clsx('h-[18px] w-[18px]', active && 'text-stellar-500')} /> {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>
        </aside>
        <main className="min-w-0 flex-1 animate-fade-in">{children}</main>
      </div>
    </div>
  );
}
