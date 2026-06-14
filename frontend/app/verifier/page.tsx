'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api, VerifierStats, CredentialRequest } from '@/lib/api';
import { PageHeader } from '@/components/portal/PortalShell';
import { Card, StatCard, Badge, LoadingSpinner } from '@/components/ui';
import { credentialLabel, formatDate } from '@/lib/constants';
import {
  Inbox, BadgeCheck, XCircle, Award, Building2, Clock, ArrowRight, ShieldCheck,
} from 'lucide-react';

export default function VerifierDashboard() {
  const [stats, setStats] = useState<VerifierStats | null>(null);
  const [pending, setPending] = useState<CredentialRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.getVerifierStats(), api.getPendingRequests()])
      .then(([s, p]) => { setStats(s); setPending(p); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner size="lg" />;

  return (
    <div>
      <PageHeader eyebrow="Verifier Portal" title="Verifier Dashboard" subtitle="Review credential requests, issue on-chain proofs, and manage revocations." />

      <div className="relative mb-8 overflow-hidden rounded-3xl border border-violet-400/30 bg-gradient-to-br from-violet-700 via-violet-800 to-navy-900 p-6 text-white shadow-glow-lg">
        <div className="absolute inset-0 bg-grid-pattern bg-[size:26px_26px] opacity-20" />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/20 bg-white/10 backdrop-blur"><Building2 className="h-6 w-6" /></div>
            <div>
              <p className="text-xs uppercase tracking-wider text-violet-200/80">Approved Verifier</p>
              <p className="text-lg font-semibold">Stellar Identity Verifiers Ltd.</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold backdrop-blur">
            <Award className="h-4 w-4" /> KYC · Humanity · Business
          </div>
        </div>
      </div>

      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Pending Reviews" value={stats?.pending_reviews ?? 0} icon={<Inbox className="h-5 w-5" />} accent="amber" />
        <StatCard label="Approved Today" value={stats?.approved_today ?? 0} icon={<BadgeCheck className="h-5 w-5" />} accent="emerald" />
        <StatCard label="Rejected Today" value={stats?.rejected_today ?? 0} icon={<XCircle className="h-5 w-5" />} accent="red" />
        <StatCard label="Total Issued" value={stats?.total_issued ?? 0} icon={<Award className="h-5 w-5" />} accent="violet" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2" title="Review Queue" description="Credential requests awaiting your decision" action={<Link href="/verifier/requests" className="text-sm font-medium text-stellar-500 hover:underline">Open queue</Link>}>
          {pending.length === 0 ? (
            <p className="text-sm text-[rgb(var(--muted-foreground))]">No pending requests. You&apos;re all caught up.</p>
          ) : (
            <div className="space-y-2.5">
              {pending.slice(0, 5).map((r) => (
                <div key={r.id} className="flex items-center justify-between rounded-xl border border-[rgb(var(--border))] p-3.5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500/10 text-amber-500"><Clock className="h-4 w-4" /></div>
                    <div><p className="text-sm font-medium">{credentialLabel(r.credential_type)}</p><p className="text-xs text-[rgb(var(--muted-foreground))]">Requested {formatDate(r.created_at)}</p></div>
                  </div>
                  <Link href="/verifier/requests" className="flex items-center gap-1 text-xs font-medium text-stellar-500">Review <ArrowRight className="h-3.5 w-3.5" /></Link>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card title="Verifier SLA">
          <ul className="space-y-3 text-sm text-[rgb(var(--muted-foreground))]">
            <li className="flex items-start gap-2"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-violet-500" /> Review requests within 48 hours.</li>
            <li className="flex items-start gap-2"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-violet-500" /> Always provide a reason on rejection.</li>
            <li className="flex items-start gap-2"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-violet-500" /> Issue proof hashes only after validation.</li>
            <li className="flex items-start gap-2"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-violet-500" /> All actions are recorded in the audit log.</li>
          </ul>
        </Card>
      </div>
    </div>
  );
}
