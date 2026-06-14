'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api, DashboardData } from '@/lib/api';
import { PageHeader } from '@/components/portal/PortalShell';
import { Card, Badge, LoadingSpinner } from '@/components/ui';
import { truncateWallet, getRiskColor, formatDate, credentialLabel } from '@/lib/constants';
import {
  Fingerprint, BadgeCheck, Copy, Check, ShieldCheck, ExternalLink, Lock, Users,
} from 'lucide-react';

export default function IdentityDetailPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    api.getDashboard().then(setData).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner size="lg" />;
  if (!data) return null;

  const { verification_summary: summary } = data;
  const verifiedCreds = data.credentials.filter((c) => c.status === 'verified');
  const trustellarId = `TS-${data.user.wallet_address.slice(1, 7).toUpperCase()}`;
  const level = summary.verified_credentials >= 4 ? 'Advanced' : summary.verified_credentials >= 2 ? 'Verified' : summary.verified_credentials >= 1 ? 'Basic' : 'Unverified';

  const timeline = [
    { label: 'Identity created', date: formatDate(data.user.created_at), done: true },
    ...verifiedCreds.map((c) => ({ label: `${credentialLabel(c.credential_type)} issued`, date: c.issued_at ? formatDate(c.issued_at) : '', done: true })),
  ];

  function copyWallet() {
    navigator.clipboard?.writeText(data!.user.wallet_address);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div>
      <PageHeader
        eyebrow="Identity"
        title="My Trustellar Identity"
        subtitle="Your complete identity record, verification history, and public profile."
        action={<Link href={`/wallet-lookup`} className="btn-secondary !py-2 text-sm"><ExternalLink className="h-4 w-4" /> View public profile</Link>}
      />

      <div className="space-y-6">
        <div className="relative overflow-hidden rounded-3xl border border-stellar-400/30 bg-gradient-to-br from-stellar-700 via-stellar-800 to-navy-900 p-7 text-white shadow-glow-lg">
          <div className="absolute inset-0 bg-grid-pattern bg-[size:26px_26px] opacity-20" />
          <div className="relative grid gap-6 sm:grid-cols-2">
            <div>
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/20 bg-white/10 backdrop-blur"><Fingerprint className="h-6 w-6" /></div>
                <div>
                  <p className="text-xs uppercase tracking-wider text-stellar-200/80">Trustellar ID</p>
                  <p className="font-mono text-lg font-semibold">{trustellarId}</p>
                </div>
              </div>
              <p className="mt-5 text-xs uppercase tracking-wider text-stellar-200/70">Wallet</p>
              <button onClick={copyWallet} className="group mt-1 flex items-center gap-2 font-mono text-sm">
                {truncateWallet(data.user.wallet_address, 12)}
                <Copy className="h-3.5 w-3.5 text-stellar-200/70 group-hover:text-white" />
                {copied && <span className="text-[11px] text-emerald-300">Copied</span>}
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-white/15 bg-white/5 p-3 backdrop-blur"><p className="text-2xl font-bold">{level}</p><p className="text-[11px] text-stellar-200/70">Verification Level</p></div>
              <div className="rounded-xl border border-white/15 bg-white/5 p-3 backdrop-blur"><p className="text-2xl font-bold capitalize">{summary.risk_level}</p><p className="text-[11px] text-stellar-200/70">Risk Status</p></div>
              <div className="rounded-xl border border-white/15 bg-white/5 p-3 backdrop-blur"><p className="text-2xl font-bold">{summary.verified_credentials}</p><p className="text-[11px] text-stellar-200/70">Credentials</p></div>
              <div className="rounded-xl border border-white/15 bg-white/5 p-3 backdrop-blur"><p className="text-2xl font-bold">{summary.relationship_proofs}</p><p className="text-[11px] text-stellar-200/70">Relationships</p></div>
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card title="Public Proof Badges" description="What others see when they look up your wallet">
            {verifiedCreds.length === 0 ? (
              <p className="text-sm text-[rgb(var(--muted-foreground))]">No public badges yet.</p>
            ) : (
              <div className="flex flex-wrap gap-2.5">
                {verifiedCreds.map((c) => (
                  <div key={c.id} className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/5 px-4 py-2.5">
                    <BadgeCheck className="h-4 w-4 text-emerald-500" /><span className="text-sm font-medium">{credentialLabel(c.credential_type)}</span>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card title="Verification Timeline" description="Your on-chain identity history">
            <div className="space-y-4">
              {timeline.map((t, i) => (
                <div key={i} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-stellar-500/15 text-stellar-500"><Check className="h-3.5 w-3.5" /></div>
                    {i < timeline.length - 1 && <div className="mt-1 h-full w-px flex-1 bg-[rgb(var(--border))]" />}
                  </div>
                  <div className="pb-2">
                    <p className="text-sm font-medium">{t.label}</p>
                    <p className="text-xs text-[rgb(var(--muted-foreground))]">{t.date}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="flex items-start gap-3 rounded-2xl border border-stellar-400/30 bg-stellar-500/5 p-5">
          <Lock className="mt-0.5 h-5 w-5 shrink-0 text-stellar-500" />
          <p className="text-sm text-[rgb(var(--muted-foreground))]">
            Your identity is anchored to your Stellar wallet via the <span className="font-mono text-xs">IdentityRegistryContract</span>.
            Only proof hashes and verification status are public — your documents remain private.
          </p>
        </div>
      </div>
    </div>
  );
}
