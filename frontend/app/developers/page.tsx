import Link from 'next/link';
import { Card, CodeBlock } from '@/components/ui';
import { API_URL } from '@/lib/constants';
import {
  Webhook, Boxes, KeyRound, Terminal, ArrowRight, BookOpen, Code2, Zap,
} from 'lucide-react';

const quickLinks = [
  { href: '/developers/docs', icon: BookOpen, title: 'API Reference', desc: '7 REST endpoints with examples' },
  { href: '/developers/sdk', icon: Terminal, title: 'TypeScript SDK', desc: 'Type-safe client for Node and browsers' },
  { href: '/developers/contracts', icon: Boxes, title: 'Soroban Contracts', desc: '4 on-chain verification modules' },
  { href: '/developers/api-keys', icon: KeyRound, title: 'API Keys', desc: 'Create and manage keys' },
  { href: '/developers/examples', icon: Code2, title: 'Examples', desc: 'Integration recipes and snippets' },
];

export default function DeveloperOverview() {
  return (
    <div className="space-y-8">
      <div className="relative overflow-hidden rounded-3xl border border-stellar-400/30 bg-gradient-to-br from-stellar-700 via-stellar-800 to-navy-900 p-8 text-white shadow-glow-lg">
        <div className="absolute inset-0 bg-grid-pattern bg-[size:26px_26px] opacity-20" />
        <div className="relative">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold backdrop-blur">
            <Zap className="h-3.5 w-3.5" /> Developer Portal
          </div>
          <h1 className="mt-5 text-3xl font-bold tracking-tight">Build trust into your Stellar app</h1>
          <p className="mt-2 max-w-xl text-sm text-stellar-100/85">
            Verify wallets, check transaction intent, and assess risk with a clean REST API, a TypeScript
            SDK, and four Soroban contracts — without ever touching private user data.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/developers/docs" className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-stellar-700 transition hover:bg-stellar-50">
              Read the API docs <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/developers/api-keys" className="inline-flex items-center gap-2 rounded-xl border border-white/30 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10">
              Get an API key
            </Link>
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {quickLinks.map((q) => (
          <Link key={q.href} href={q.href} className="card-glow group">
            <div className="flex items-center justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-stellar-500/10 text-stellar-500"><q.icon className="h-5 w-5" /></div>
              <ArrowRight className="h-4 w-4 text-[rgb(var(--muted-foreground))] transition group-hover:translate-x-0.5 group-hover:text-stellar-500" />
            </div>
            <h3 className="mt-4 font-semibold">{q.title}</h3>
            <p className="mt-1 text-sm text-[rgb(var(--muted-foreground))]">{q.desc}</p>
          </Link>
        ))}
      </div>

      <Card title="Quickstart" description="Verify a wallet in one request">
        <CodeBlock filename="cURL" code={`curl ${API_URL}/api/wallet/GXXXX...XXXX/status`} />
        <div className="mt-4 flex items-center gap-2 rounded-xl bg-[rgb(var(--muted))] p-3 text-xs">
          <Webhook className="h-4 w-4 text-stellar-500" />
          <span className="text-[rgb(var(--muted-foreground))]">Base URL: <code className="font-mono">{API_URL}</code></span>
        </div>
      </Card>
    </div>
  );
}
