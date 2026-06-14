'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { api } from '@/lib/api';
import { PageHeader } from '@/components/portal/PortalShell';
import { Card } from '@/components/ui';
import { CREDENTIAL_TYPES, CREDENTIAL_META } from '@/lib/constants';
import { ArrowLeft, CheckCircle, ShieldCheck, Upload, Lock, Check } from 'lucide-react';

export default function RequestCredentialPage() {
  const router = useRouter();
  const [selected, setSelected] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit() {
    if (!selected) return;
    setSubmitting(true);
    setError('');
    try {
      await api.createCredentialRequest({ credential_type: selected, document_hash: `0x${Math.random().toString(16).slice(2, 18)}` });
      setDone(true);
      setTimeout(() => router.push('/app/credentials'), 1800);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Request failed');
    } finally {
      setSubmitting(false);
    }
  }

  const meta = selected ? CREDENTIAL_META[selected] : null;

  if (done) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-500"><CheckCircle className="h-8 w-8" /></div>
        <h2 className="mt-6 text-2xl font-bold tracking-tight">Request submitted</h2>
        <p className="mt-2 max-w-md text-sm text-[rgb(var(--muted-foreground))]">A verifier will review your request. You&apos;ll be notified once a decision is made.</p>
      </div>
    );
  }

  return (
    <div>
      <Link href="/app/credentials" className="mb-4 inline-flex items-center gap-1.5 text-sm text-[rgb(var(--muted-foreground))] hover:text-stellar-500"><ArrowLeft className="h-4 w-4" /> Back to credentials</Link>
      <PageHeader eyebrow="Request" title="Request a Credential" subtitle="Choose a credential type. Your documents are encrypted and only shared with an approved verifier." />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card title="1. Select credential type">
            <div className="grid gap-3 sm:grid-cols-2">
              {CREDENTIAL_TYPES.map((t) => {
                const active = selected === t.value;
                return (
                  <button
                    key={t.value}
                    onClick={() => setSelected(t.value)}
                    className={`flex items-start gap-3 rounded-xl border p-4 text-left transition ${active ? 'border-stellar-500 bg-stellar-500/5' : 'border-[rgb(var(--border))] hover:border-stellar-400/50'}`}
                  >
                    <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${active ? 'bg-stellar-500 text-white' : 'bg-stellar-500/10 text-stellar-500'}`}>
                      {active ? <Check className="h-4 w-4" /> : <ShieldCheck className="h-4 w-4" />}
                    </div>
                    <div>
                      <p className="text-sm font-medium">{t.label}</p>
                      <p className="mt-0.5 text-xs text-[rgb(var(--muted-foreground))]">{CREDENTIAL_META[t.value]?.description}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </Card>

          <Card title="2. Supporting documents">
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[rgb(var(--border))] py-10 text-center">
              <Upload className="h-8 w-8 text-[rgb(var(--muted-foreground))]" />
              <p className="mt-3 text-sm font-medium">Upload encrypted documents</p>
              <p className="mt-1 max-w-xs text-xs text-[rgb(var(--muted-foreground))]">In demo mode, documents are simulated. Files are encrypted client-side; only a hash is recorded.</p>
            </div>
          </Card>

          {error && <p className="text-sm text-red-500">{error}</p>}

          <button onClick={handleSubmit} disabled={!selected || submitting} className="btn-primary w-full">
            {submitting ? <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" /> : 'Submit Request'}
          </button>
        </div>

        <div className="space-y-6">
          <Card title="Summary">
            {meta ? (
              <div className="space-y-3 text-sm">
                <div><p className="text-xs text-[rgb(var(--muted-foreground))]">Credential</p><p className="font-medium">{meta.label}</p></div>
                <div><p className="text-xs text-[rgb(var(--muted-foreground))]">Issued by</p><p className="font-medium">{meta.issuer}</p></div>
                <div><p className="text-xs text-[rgb(var(--muted-foreground))]">What it proves</p><p className="text-[rgb(var(--muted-foreground))]">{meta.description}</p></div>
              </div>
            ) : (
              <p className="text-sm text-[rgb(var(--muted-foreground))]">Select a credential to see details.</p>
            )}
          </Card>
          <div className="flex items-start gap-3 rounded-2xl border border-stellar-400/30 bg-stellar-500/5 p-4">
            <Lock className="mt-0.5 h-5 w-5 shrink-0 text-stellar-500" />
            <p className="text-xs text-[rgb(var(--muted-foreground))]">Your raw documents never touch the blockchain. Trustellar stores only a cryptographic proof hash on Soroban.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
