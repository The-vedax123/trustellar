'use client';

import Link from 'next/link';
import { Fingerprint, Github, Twitter, Globe } from 'lucide-react';

const footerLinks = {
  Protocol: [
    { label: 'Wallet Lookup', href: '/wallet-lookup' },
    { label: 'My Portal', href: '/app' },
    { label: 'Documentation', href: '/docs' },
    { label: 'About', href: '/about' },
  ],
  Developers: [
    { label: 'API Documentation', href: '/developers/docs' },
    { label: 'Smart Contracts', href: '/developers/contracts' },
    { label: 'SDK', href: '/developers/sdk' },
    { label: 'Examples', href: '/developers/examples' },
  ],
  Company: [
    { label: 'About', href: '/about' },
    { label: 'Privacy Policy', href: '#' },
    { label: 'Terms of Service', href: '#' },
    { label: 'Security', href: '#' },
  ],
};

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-[rgb(var(--border))] bg-[rgb(var(--card))]/40">
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-64 bg-radial-glow opacity-50" />
      <div className="section relative py-16">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-5">
          <div className="col-span-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-stellar-500 to-stellar-700 shadow-glow">
                <Fingerprint className="h-5 w-5 text-white" />
              </div>
              <span className="text-lg font-bold">Trustellar</span>
            </div>
            <p className="mt-4 max-w-xs text-sm text-[rgb(var(--muted-foreground))]">
              Verify Everything. Reveal Nothing. The privacy-preserving verification protocol for Stellar.
            </p>
            <div className="mt-5 flex gap-3">
              {[Github, Twitter, Globe].map((Icon, i) => (
                <a key={i} href="#" className="flex h-9 w-9 items-center justify-center rounded-lg border border-[rgb(var(--border))] text-[rgb(var(--muted-foreground))] transition hover:border-stellar-400 hover:text-stellar-500">
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>
          {Object.entries(footerLinks).map(([title, links]) => (
            <div key={title}>
              <h3 className="text-sm font-semibold">{title}</h3>
              <ul className="mt-4 space-y-2.5">
                {links.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className="text-sm text-[rgb(var(--muted-foreground))] transition hover:text-stellar-500">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-[rgb(var(--border))] pt-8 text-sm text-[rgb(var(--muted-foreground))] sm:flex-row">
          <p>&copy; {new Date().getFullYear()} Trustellar. Built on Stellar &amp; Soroban.</p>
          <p className="flex items-center gap-2">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
            All systems operational
          </p>
        </div>
      </div>
    </footer>
  );
}
