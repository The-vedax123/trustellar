'use client';

import { useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { PageHeader } from '@/components/portal/PortalShell';
import { Card } from '@/components/ui';
import { Check, LogOut, Globe, ShieldCheck, Brain, Gauge } from 'lucide-react';

export default function AdminSettingsPage() {
  const { logout } = useAuth();
  const [toggles, setToggles] = useState({ registration: true, autoRisk: true, requireKyc: false, maintenance: false });
  const [network, setNetwork] = useState('testnet');
  const [rateLimit, setRateLimit] = useState('60');

  const settingsList = [
    { key: 'registration' as const, icon: Globe, label: 'Open registration', desc: 'Allow new wallets to create identities' },
    { key: 'autoRisk' as const, icon: Brain, label: 'Automated risk scoring', desc: 'Run AI fraud intelligence on every check' },
    { key: 'requireKyc' as const, icon: ShieldCheck, label: 'Require KYC for high-value intents', desc: 'Enforce KYC above threshold amounts' },
    { key: 'maintenance' as const, icon: Gauge, label: 'Maintenance mode', desc: 'Temporarily pause write operations' },
  ];

  return (
    <div>
      <PageHeader eyebrow="System" title="System Settings" subtitle="Configure protocol-wide behavior. Changes are recorded in the audit log." />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Protocol Toggles">
          {settingsList.map((s) => (
            <div key={s.key} className="flex items-center justify-between border-b border-[rgb(var(--border))] py-3 last:border-0">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[rgb(var(--muted))]"><s.icon className="h-4 w-4" /></div>
                <div><p className="text-sm font-medium">{s.label}</p><p className="text-xs text-[rgb(var(--muted-foreground))]">{s.desc}</p></div>
              </div>
              <button onClick={() => setToggles((t) => ({ ...t, [s.key]: !t[s.key] }))} className={`relative h-6 w-11 rounded-full transition ${toggles[s.key] ? 'bg-stellar-500' : 'bg-[rgb(var(--muted))]'}`}>
                <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition ${toggles[s.key] ? 'left-[22px]' : 'left-0.5'}`} />
              </button>
            </div>
          ))}
        </Card>

        <Card title="Network & Limits">
          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[rgb(var(--muted-foreground))]">Stellar network</label>
              <select value={network} onChange={(e) => setNetwork(e.target.value)} className="input">
                <option value="testnet">Testnet</option>
                <option value="mainnet">Mainnet</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[rgb(var(--muted-foreground))]">Default API rate limit (req/min)</label>
              <input value={rateLimit} onChange={(e) => setRateLimit(e.target.value)} className="input" />
            </div>
            <button className="btn-primary"><Check className="h-4 w-4" /> Save Settings</button>
          </div>
          <div className="mt-5 rounded-xl border border-red-500/30 bg-red-500/5 p-3.5">
            <p className="text-sm font-medium">Admin session</p>
            <button onClick={() => { logout(); window.location.href = '/'; }} className="mt-2 inline-flex items-center gap-2 rounded-lg border border-red-500/40 px-3 py-1.5 text-sm font-medium text-red-500 transition hover:bg-red-500/10"><LogOut className="h-4 w-4" /> Sign Out</button>
          </div>
        </Card>
      </div>
    </div>
  );
}
