'use client';

import { useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { PageHeader } from '@/components/portal/PortalShell';
import { Card, Badge } from '@/components/ui';
import { CREDENTIAL_TYPES } from '@/lib/constants';
import { Building2, Check, LogOut } from 'lucide-react';

export default function VerifierSettingsPage() {
  const { logout } = useAuth();
  const [org, setOrg] = useState('Stellar Identity Verifiers Ltd.');
  const [contact, setContact] = useState('verifier@trustellar.local');
  const [scopes, setScopes] = useState<string[]>(['proof_of_kyc', 'proof_of_humanity', 'proof_of_business']);

  function toggle(v: string) {
    setScopes((s) => (s.includes(v) ? s.filter((x) => x !== v) : [...s, v]));
  }

  return (
    <div>
      <PageHeader eyebrow="Account" title="Verifier Settings" subtitle="Manage your organization profile and the credential types you are authorized to issue." />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Organization Profile">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500/10 text-violet-500"><Building2 className="h-5 w-5" /></div>
              <Badge variant="success">Approved Verifier</Badge>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[rgb(var(--muted-foreground))]">Organization name</label>
              <input value={org} onChange={(e) => setOrg(e.target.value)} className="input" />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[rgb(var(--muted-foreground))]">Contact email</label>
              <input value={contact} onChange={(e) => setContact(e.target.value)} className="input" />
            </div>
            <button className="btn-primary"><Check className="h-4 w-4" /> Save</button>
          </div>
        </Card>

        <Card title="Authorized Credential Types" description="Credentials this organization can issue">
          <div className="space-y-2">
            {CREDENTIAL_TYPES.map((t) => (
              <label key={t.value} className="flex cursor-pointer items-center justify-between rounded-xl border border-[rgb(var(--border))] p-3">
                <span className="text-sm">{t.label}</span>
                <input type="checkbox" checked={scopes.includes(t.value)} onChange={() => toggle(t.value)} className="h-4 w-4 accent-violet-500" />
              </label>
            ))}
          </div>
          <button onClick={() => { logout(); window.location.href = '/'; }} className="mt-5 inline-flex items-center gap-2 rounded-lg border border-red-500/40 px-3 py-2 text-sm font-medium text-red-500 transition hover:bg-red-500/10">
            <LogOut className="h-4 w-4" /> Sign Out
          </button>
        </Card>
      </div>
    </div>
  );
}
