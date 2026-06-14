'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTheme } from 'next-themes';
import { useAuth } from '@/lib/auth-context';
import { roleHome, truncateWallet } from '@/lib/constants';
import { Fingerprint, Sun, Moon, Menu, X, LayoutDashboard } from 'lucide-react';
import { useState, useEffect } from 'react';

const navLinks = [
  { href: '/', label: 'Home' },
  { href: '/wallet-lookup', label: 'Wallet Lookup' },
  { href: '/developers', label: 'Developers' },
  { href: '/docs', label: 'Docs' },
  { href: '/about', label: 'About' },
];

export function PublicNav() {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const { isAuthenticated, user } = useAuth();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href));

  return (
    <nav className={`sticky top-0 z-50 border-b transition-all ${scrolled ? 'border-[rgb(var(--border))] bg-[rgb(var(--background))]/80 backdrop-blur-xl' : 'border-transparent bg-[rgb(var(--background))]/60 backdrop-blur-md'}`}>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-stellar-500 to-stellar-700 shadow-glow">
            <Fingerprint className="h-5 w-5 text-white" />
          </div>
          <span className="text-lg font-bold tracking-tight">Trustellar</span>
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${isActive(link.href) ? 'text-stellar-500' : 'text-[rgb(var(--muted-foreground))] hover:bg-[rgb(var(--muted))] hover:text-[rgb(var(--foreground))]'}`}
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="rounded-lg p-2 text-[rgb(var(--muted-foreground))] transition hover:bg-[rgb(var(--muted))]"
            aria-label="Toggle theme"
          >
            {!mounted ? <Moon className="h-5 w-5" /> : theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>

          {isAuthenticated && user ? (
            <Link href={roleHome(user.role)} className="btn-primary !py-2 !px-4 text-sm">
              <LayoutDashboard className="h-4 w-4" /> <span className="hidden sm:inline">My Portal</span>
              <span className="ml-1 hidden font-mono text-xs opacity-80 lg:inline">{truncateWallet(user.wallet_address)}</span>
            </Link>
          ) : (
            <Link href="/login" className="btn-primary !py-2 !px-4 text-sm">Connect Wallet</Link>
          )}

          <button className="rounded-lg p-2 md:hidden" onClick={() => setOpen(!open)}>
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-[rgb(var(--border))] bg-[rgb(var(--card))] px-4 py-3 md:hidden">
          {navLinks.map((link) => (
            <Link key={link.href} href={link.href} className="block rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-[rgb(var(--muted))]" onClick={() => setOpen(false)}>
              {link.label}
            </Link>
          ))}
        </div>
      )}
    </nav>
  );
}
