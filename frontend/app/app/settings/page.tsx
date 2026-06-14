'use client';

import { useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api';
import { PageHeader } from '@/components/portal/PortalShell';
import { Card, Badge } from '@/components/ui';
import { truncateWallet, roleLabel } from '@/lib/constants';
import { User as UserIcon, Lock, Bell, LogOut, Check, ShieldCheck } from 'lucide-react';

export default function SettingsPage() {
  const { user, logout, refreshUser } = useAuth();
  const [name, setName] = useState(user?.display_name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notif, setNotif] = useState({ risk: true, credential: true, intent: false });

  async function handleSave() {
    setSaving(true);
    try {
      await api.updateProfile({ display_name: name, email });
      await refreshUser();
      setSaved(true);
      setTimeout(() => setSaved(false), 1800);
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <PageHeader eyebrow="Account" title="Settings" subtitle="Manage your profile, notifications, and session." />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2" title="Profile" description="How you appear inside Trustellar">
          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[rgb(var(--muted-foreground))]">Display name</label>
              <input value={name} onChange={(e) => setName(e.target.value)} className="input" />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[rgb(var(--muted-foreground))]">Email (optional)</label>
              <input value={email} onChange={(e) => setEmail(e.target.value)} className="input" placeholder="you@example.com" />
            </div>
            <button onClick={handleSave} disabled={saving} className="btn-primary">
              {saving ? <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" /> : saved ? <><Check className="h-4 w-4" /> Saved</> : 'Save Changes'}
            </button>
          </div>
        </Card>

        <Card title="Identity">
          <div className="space-y-3 text-sm">
            <div className="flex items-center gap-3"><div className="flex h-9 w-9 items-center justify-center rounded-lg bg-stellar-500/10 text-stellar-500"><UserIcon className="h-4 w-4" /></div><div><p className="font-medium">{user?.display_name || 'Member'}</p><Badge variant="info">{roleLabel(user?.role)}</Badge></div></div>
            <div><p className="text-xs text-[rgb(var(--muted-foreground))]">Wallet</p><p className="font-mono text-xs">{truncateWallet(user?.wallet_address || '', 10)}</p></div>
          </div>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card title="Notifications" description="Choose what we alert you about">
          {[
            { key: 'risk' as const, icon: ShieldCheck, label: 'Risk alerts', desc: 'Suspicious activity on your wallet' },
            { key: 'credential' as const, icon: Check, label: 'Credential updates', desc: 'Approvals, rejections, expirations' },
            { key: 'intent' as const, icon: Bell, label: 'Intent checks', desc: 'Summaries of verification activity' },
          ].map((n) => (
            <div key={n.key} className="flex items-center justify-between border-b border-[rgb(var(--border))] py-3 last:border-0">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[rgb(var(--muted))]"><n.icon className="h-4 w-4" /></div>
                <div><p className="text-sm font-medium">{n.label}</p><p className="text-xs text-[rgb(var(--muted-foreground))]">{n.desc}</p></div>
              </div>
              <button onClick={() => setNotif((s) => ({ ...s, [n.key]: !s[n.key] }))} className={`relative h-6 w-11 rounded-full transition ${notif[n.key] ? 'bg-stellar-500' : 'bg-[rgb(var(--muted))]'}`}>
                <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition ${notif[n.key] ? 'left-[22px]' : 'left-0.5'}`} />
              </button>
            </div>
          ))}
        </Card>

        <Card title="Security">
          <div className="space-y-3">
            <div className="flex items-center gap-3 rounded-xl border border-[rgb(var(--border))] p-3.5">
              <Lock className="h-5 w-5 text-emerald-500" />
              <div><p className="text-sm font-medium">Passwordless wallet login</p><p className="text-xs text-[rgb(var(--muted-foreground))]">Secured by Ed25519 signatures via Freighter</p></div>
            </div>
            <div className="rounded-xl border border-red-500/30 bg-red-500/5 p-3.5">
              <p className="text-sm font-medium">Sign out</p>
              <p className="mt-0.5 text-xs text-[rgb(var(--muted-foreground))]">End your session on this device.</p>
              <button onClick={() => { logout(); window.location.href = '/'; }} className="mt-3 inline-flex items-center gap-2 rounded-lg border border-red-500/40 px-3 py-1.5 text-sm font-medium text-red-500 transition hover:bg-red-500/10">
                <LogOut className="h-4 w-4" /> Sign Out
              </button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
