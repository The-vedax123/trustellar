'use client';

import { ReactNode, useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTheme } from 'next-themes';
import { useAuth } from '@/lib/auth-context';
import { truncateWallet, roleLabel } from '@/lib/constants';
import { clsx } from 'clsx';
import {
  Fingerprint, Sun, Moon, LogOut, Menu, X, ChevronDown, Home,
} from 'lucide-react';

export interface PortalNavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

export interface PortalNavGroup {
  title?: string;
  items: PortalNavItem[];
}

interface PortalShellProps {
  portalName: string;
  portalTagline: string;
  accent?: 'stellar' | 'violet' | 'amber';
  groups: PortalNavGroup[];
  children: ReactNode;
}

const accentRing: Record<string, string> = {
  stellar: 'from-stellar-500 to-stellar-700',
  violet: 'from-violet-500 to-violet-700',
  amber: 'from-amber-500 to-amber-600',
};

export function PortalShell({ portalName, portalTagline, accent = 'stellar', groups, children }: PortalShellProps) {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const isActive = (href: string) => pathname === href;

  const SidebarBody = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 border-b border-[rgb(var(--border))] px-5 py-5">
        <div className={clsx('flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br shadow-glow', accentRing[accent])}>
          <Fingerprint className="h-5 w-5 text-white" />
        </div>
        <div>
          <p className="text-sm font-semibold leading-tight">{portalName}</p>
          <p className="text-[10px] uppercase tracking-wider text-[rgb(var(--muted-foreground))]">{portalTagline}</p>
        </div>
      </div>

      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
        {groups.map((group, gi) => (
          <div key={group.title ?? gi}>
            {group.title && (
              <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-wider text-[rgb(var(--muted-foreground))]">{group.title}</p>
            )}
            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={clsx(
                      'group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all',
                      active
                        ? 'bg-stellar-500/10 text-stellar-600 dark:text-stellar-400'
                        : 'text-[rgb(var(--muted-foreground))] hover:bg-[rgb(var(--muted))] hover:text-[rgb(var(--foreground))]'
                    )}
                  >
                    {active && <span className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-stellar-500" />}
                    <Icon className={clsx('h-[18px] w-[18px] transition-transform group-hover:scale-110', active && 'text-stellar-500')} />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-[rgb(var(--border))] p-4">
        <Link href="/" className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-[rgb(var(--muted-foreground))] transition hover:bg-[rgb(var(--muted))] hover:text-[rgb(var(--foreground))]">
          <Home className="h-4 w-4" /> Public website
        </Link>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-[rgb(var(--border))] bg-[rgb(var(--card))]/60 lg:block">
        <div className="sticky top-0 h-screen">{SidebarBody}</div>
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <aside className="absolute left-0 top-0 h-full w-64 border-r border-[rgb(var(--border))] bg-[rgb(var(--card))]">{SidebarBody}</aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-[rgb(var(--border))] bg-[rgb(var(--background))]/80 px-4 backdrop-blur-xl lg:px-8">
          <div className="flex items-center gap-3">
            <button className="rounded-lg p-2 lg:hidden" onClick={() => setMobileOpen(true)}>
              <Menu className="h-5 w-5" />
            </button>
            <span className="flex items-center gap-2 rounded-full border border-[rgb(var(--border))] px-3 py-1 text-xs font-semibold">
              <span className={clsx('h-2 w-2 rounded-full bg-gradient-to-br', accentRing[accent])} />
              {portalName}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="rounded-lg p-2 text-[rgb(var(--muted-foreground))] transition hover:bg-[rgb(var(--muted))]"
              aria-label="Toggle theme"
            >
              {!mounted ? <Moon className="h-5 w-5" /> : theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
            <div className="relative">
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="flex items-center gap-2 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--card))] px-3 py-2 text-sm font-medium transition hover:border-stellar-400"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-stellar-500 to-stellar-700 text-[10px] font-bold text-white">
                  {(user?.display_name || 'T').charAt(0).toUpperCase()}
                </span>
                <span className="hidden font-mono text-xs sm:inline">{truncateWallet(user?.wallet_address || '')}</span>
                <ChevronDown className="h-4 w-4" />
              </button>
              {menuOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
                  <div className="absolute right-0 z-20 mt-2 w-56 overflow-hidden rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--card))] py-1.5 shadow-glow">
                    <div className="border-b border-[rgb(var(--border))] px-4 py-2.5">
                      <p className="text-sm font-semibold">{user?.display_name || 'Member'}</p>
                      <p className="font-mono text-[11px] text-[rgb(var(--muted-foreground))]">{truncateWallet(user?.wallet_address || '')}</p>
                      <span className="mt-1.5 inline-block rounded-full bg-stellar-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-stellar-500">
                        {roleLabel(user?.role)}
                      </span>
                    </div>
                    <button
                      onClick={() => { logout(); setMenuOpen(false); window.location.href = '/'; }}
                      className="flex w-full items-center gap-2.5 px-4 py-2 text-sm text-red-500 hover:bg-[rgb(var(--muted))]"
                    >
                      <LogOut className="h-4 w-4" /> Sign Out
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-auto">
          <div className="mx-auto max-w-6xl animate-fade-in p-5 lg:p-8">{children}</div>
        </main>
      </div>
    </div>
  );
}

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  action?: ReactNode;
}

export function PageHeader({ title, subtitle, eyebrow, action }: PageHeaderProps) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h1 className={clsx('text-3xl font-bold tracking-tight', eyebrow && 'mt-4')}>{title}</h1>
        {subtitle && <p className="mt-1.5 max-w-2xl text-sm text-[rgb(var(--muted-foreground))]">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
