'use client';

import { useState } from 'react';
import { Card, Badge } from '@/components/ui';
import { API_URL } from '@/lib/constants';
import { KeyRound, Plus, Copy, Check, Gauge, ShieldCheck } from 'lucide-react';

const initialKeys = [
  { id: '1', name: 'Production', prefix: 'tsk_live_', env: 'mainnet', created: 'Jun 2026', lastUsed: '2 hours ago' },
  { id: '2', name: 'Test', prefix: 'tsk_test_', env: 'testnet', created: 'Jun 2026', lastUsed: '5 minutes ago' },
];

export default function ApiKeysPage() {
  const [keys] = useState(initialKeys);
  const [copied, setCopied] = useState('');

  function copy(text: string, id: string) {
    navigator.clipboard?.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(''), 1500);
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="eyebrow"><KeyRound className="h-3.5 w-3.5" /> API Keys</div>
          <h1 className="mt-4 text-3xl font-bold tracking-tight">Manage API Keys</h1>
          <p className="mt-1.5 text-sm text-[rgb(var(--muted-foreground))]">Keys authenticate server-to-server requests. Treat them like passwords.</p>
        </div>
        <button className="btn-primary"><Plus className="h-4 w-4" /> Create Key</button>
      </div>

      <Card>
        <div className="space-y-3">
          {keys.map((k) => (
            <div key={k.id} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[rgb(var(--border))] p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-stellar-500/10 text-stellar-500"><KeyRound className="h-5 w-5" /></div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-semibold">{k.name}</p>
                    <Badge variant={k.env === 'mainnet' ? 'success' : 'info'}>{k.env}</Badge>
                  </div>
                  <div className="mt-1 flex items-center gap-2">
                    <code className="font-mono text-xs text-[rgb(var(--muted-foreground))]">{k.prefix}••••••••••••</code>
                    <button onClick={() => copy(`${k.prefix}xxxxxxxxxxxx`, k.id)} className="text-[rgb(var(--muted-foreground))] hover:text-stellar-500">
                      {copied === k.id ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                </div>
              </div>
              <div className="text-right text-xs text-[rgb(var(--muted-foreground))]">
                <p>Created {k.created}</p>
                <p>Last used {k.lastUsed}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <div className="grid gap-6 sm:grid-cols-2">
        <Card title="Usage">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-stellar-500" />
            <p className="text-sm text-[rgb(var(--muted-foreground))]">
              Send your key as <code className="font-mono">Authorization: Bearer tsk_live_...</code> against{' '}
              <code className="font-mono">{API_URL}</code>. Never expose keys in client-side code.
            </p>
          </div>
        </Card>
        <Card title="Rate Limits">
          <div className="flex items-start gap-3">
            <Gauge className="mt-0.5 h-5 w-5 shrink-0 text-stellar-500" />
            <div className="text-sm text-[rgb(var(--muted-foreground))]">
              <p>Free: <span className="font-semibold text-[rgb(var(--foreground))]">60 req/min</span> · Pro: <span className="font-semibold text-[rgb(var(--foreground))]">600 req/min</span></p>
              <p className="mt-1">Per-key limits are enforced and visible in response headers.</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
