'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { api, DashboardData } from '@/lib/api';
import { Card, StatCard, Badge, LoadingSpinner, ProgressRing, ProgressBar } from '@/components/ui';
import { truncateWallet, getRiskColor, formatDate, credentialLabel, CREDENTIAL_TYPES } from '@/lib/constants';
import {
  Fingerprint, FileCheck, Users, Target, BadgeCheck, Copy, ShieldCheck,
  Check, Circle, ArrowRight, Clock, AlertTriangle, Sparkles,
} from 'lucide-react';

export default function MyIdentityPage() {
  const { user } = useAuth();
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
  const totalPossible = 7;
  const completion = Math.round((summary.verified_credentials / totalPossible) * 100);
  const heldTypes = new Set(data.credentials.map((c) => c.credential_type));
  const missingTypes = CREDENTIAL_TYPES.filter((t) => !heldTypes.has(t.value)).slice(0, 3);

  const verificationLevel =
    summary.verified_credentials >= 4 ? 'Advanced' :
    summary.verified_credentials >= 2 ? 'Verified' :
    summary.verified_credentials >= 1 ? 'Basic' : 'Unverified';

  const lastVerified = verifiedCreds
    .map((c) => c.issued_at)
    .filter(Boolean)
    .sort()
    .reverse()[0];

  const onboarding = [
    { title: 'Create Identity', desc: 'Your Trustellar identity is active.', done: true },
    { title: 'Request First Credential', desc: 'Apply for a proof from a verifier.', done: data.credentials.length > 0 || data.credential_requests.length > 0 },
    { title: 'Wait for Verifier Review', desc: 'A verifier validates your documents.', done: verifiedCreds.length > 0, active: data.credential_requests.some((r) => r.status === 'pending') },
    { title: 'Receive Credential', desc: 'Your proof is anchored on Soroban.', done: verifiedCreds.length > 0 },
    { title: 'Use for Intent Verification', desc: 'Verify a transaction purpose.', done: data.recent_intents.length > 0 },
  ];
  const completedSteps = onboarding.filter((s) => s.done).length;
  const onboardingComplete = completedSteps === onboarding.length;

  function copyWallet() {
    navigator.clipboard?.writeText(data!.user.wallet_address);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  const trustellarId = `TS-${data.user.wallet_address.slice(1, 7).toUpperCase()}`;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="eyebrow"><Fingerprint className="h-3.5 w-3.5" /> My Trustellar Identity</div>
          <h1 className="mt-4 text-3xl font-bold tracking-tight">Welcome back, {data.user.display_name || 'member'}</h1>
          <p className="mt-1.5 text-sm text-[rgb(var(--muted-foreground))]">
            Your private, portable identity for the Stellar ecosystem.
          </p>
        </div>
        <Link href="/app/credentials/request" className="btn-primary"><FileCheck className="h-4 w-4" /> Request Credential</Link>
      </div>

      {/* Next action banner */}
      {!onboardingComplete && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-stellar-400/30 bg-gradient-to-r from-stellar-500/10 to-transparent p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-stellar-500/15 text-stellar-500"><Sparkles className="h-5 w-5" /></div>
            <div>
              <p className="text-sm font-semibold">Next step: {onboarding.find((s) => !s.done)?.title}</p>
              <p className="text-xs text-[rgb(var(--muted-foreground))]">{onboarding.find((s) => !s.done)?.desc}</p>
            </div>
          </div>
          <Link href={verifiedCreds.length === 0 ? '/app/credentials/request' : '/app/intent'} className="btn-secondary !py-2 text-sm">
            Continue <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      )}

      {/* Identity card + progress */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="relative overflow-hidden rounded-3xl border border-stellar-400/30 bg-gradient-to-br from-stellar-700 via-stellar-800 to-navy-900 p-7 text-white shadow-glow-lg">
            <div className="absolute inset-0 bg-grid-pattern bg-[size:26px_26px] opacity-20" />
            <div className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 animate-pulse-glow rounded-full bg-stellar-400/20 blur-3xl" />
            <div className="relative">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/20 bg-white/10 backdrop-blur"><Fingerprint className="h-6 w-6" /></div>
                  <div>
                    <p className="text-xs uppercase tracking-wider text-stellar-200/80">Trustellar ID</p>
                    <p className="font-mono text-lg font-semibold">{trustellarId}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold backdrop-blur">
                  <BadgeCheck className="h-4 w-4" /> {verificationLevel}
                </div>
              </div>
              <div className="mt-7">
                <p className="text-xs uppercase tracking-wider text-stellar-200/70">Wallet Address</p>
                <button onClick={copyWallet} className="group mt-1 flex items-center gap-2 font-mono text-sm">
                  {truncateWallet(data.user.wallet_address, 12)}
                  <Copy className="h-3.5 w-3.5 text-stellar-200/70 transition group-hover:text-white" />
                  {copied && <span className="text-[11px] text-emerald-300">Copied</span>}
                </button>
              </div>
              <div className="mt-7 flex items-end justify-between">
                <div className="flex gap-6">
                  <div><p className="text-2xl font-bold">{summary.verified_credentials}</p><p className="text-[11px] uppercase tracking-wide text-stellar-200/70">Credentials</p></div>
                  <div><p className="text-2xl font-bold">{summary.relationship_proofs}</p><p className="text-[11px] uppercase tracking-wide text-stellar-200/70">Relationships</p></div>
                  <div><p className="text-2xl font-bold capitalize">{summary.risk_level}</p><p className="text-[11px] uppercase tracking-wide text-stellar-200/70">Risk</p></div>
                </div>
                <Link href="/app/identity" className="flex items-center gap-1 text-xs text-stellar-200/80 hover:text-white">Full identity <ArrowRight className="h-3.5 w-3.5" /></Link>
              </div>
            </div>
          </div>
        </div>

        <Card className="flex flex-col items-center justify-center text-center">
          <p className="text-sm font-semibold">Verification Progress</p>
          <div className="my-4"><ProgressRing value={completion} label={`${completion}%`} sublabel="Complete" /></div>
          <p className="text-xs text-[rgb(var(--muted-foreground))]">{summary.verified_credentials} of {totalPossible} core credentials</p>
          {lastVerified && <p className="mt-2 text-[11px] text-[rgb(var(--muted-foreground))]">Last verified {formatDate(lastVerified)}</p>}
        </Card>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Verified Credentials" value={summary.verified_credentials} icon={<FileCheck className="h-5 w-5" />} accent="emerald" trend="On-chain proofs" />
        <StatCard label="Pending Requests" value={summary.pending_requests} icon={<Clock className="h-5 w-5" />} accent="amber" trend="Awaiting verifier" />
        <StatCard label="Relationships" value={summary.relationship_proofs} icon={<Users className="h-5 w-5" />} accent="violet" trend="Proof of Relationship" />
        <StatCard label="Risk Status" value={summary.risk_level.toUpperCase()} icon={<ShieldCheck className="h-5 w-5" />} accent="stellar" trend="Wallet health" />
      </div>

      {/* Onboarding */}
      <Card title="Getting Started" description="Complete these steps to unlock the full protocol">
        <div className="mb-5">
          <div className="mb-1.5 flex justify-between text-xs text-[rgb(var(--muted-foreground))]">
            <span>{completedSteps} of {onboarding.length} steps complete</span>
            <span>{Math.round((completedSteps / onboarding.length) * 100)}%</span>
          </div>
          <ProgressBar value={(completedSteps / onboarding.length) * 100} />
        </div>
        <div className="space-y-2.5">
          {onboarding.map((step, i) => (
            <div key={step.title} className={`flex items-center gap-3 rounded-xl border p-3.5 ${step.active ? 'border-stellar-400/50 bg-stellar-500/5' : 'border-[rgb(var(--border))]'}`}>
              <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${step.done ? 'bg-emerald-500/15 text-emerald-500' : step.active ? 'bg-stellar-500/15 text-stellar-500' : 'bg-[rgb(var(--muted))] text-[rgb(var(--muted-foreground))]'}`}>
                {step.done ? <Check className="h-4 w-4" /> : step.active ? <Clock className="h-4 w-4" /> : <Circle className="h-4 w-4" />}
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium">{i + 1}. {step.title}</p>
                <p className="text-xs text-[rgb(var(--muted-foreground))]">{step.desc}</p>
              </div>
              {step.done && <Badge variant="success">Done</Badge>}
              {step.active && !step.done && <Badge variant="warning">In progress</Badge>}
            </div>
          ))}
        </div>
      </Card>

      {/* Credentials you have / missing */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Public Proof Badges" description="Visible to anyone via wallet lookup" action={<Link href="/app/credentials" className="text-sm font-medium text-stellar-500 hover:underline">Manage</Link>}>
          {verifiedCreds.length === 0 ? (
            <p className="text-sm text-[rgb(var(--muted-foreground))]">No public proofs yet. Verified credentials appear here as badges.</p>
          ) : (
            <div className="flex flex-wrap gap-2.5">
              {verifiedCreds.map((cred) => (
                <div key={cred.id} className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/5 px-4 py-2.5">
                  <BadgeCheck className="h-4 w-4 text-emerald-500" />
                  <span className="text-sm font-medium">{credentialLabel(cred.credential_type)}</span>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card title="Recommended Credentials" description="Add these to strengthen your identity">
          {missingTypes.length === 0 ? (
            <p className="text-sm text-[rgb(var(--muted-foreground))]">You hold all core credentials. Well done.</p>
          ) : (
            <div className="space-y-2.5">
              {missingTypes.map((t) => (
                <Link key={t.value} href="/app/credentials/request" className="flex items-center justify-between rounded-xl border border-[rgb(var(--border))] p-3.5 transition hover:border-stellar-400/50">
                  <span className="text-sm font-medium">{t.label}</span>
                  <span className="flex items-center gap-1 text-xs font-medium text-stellar-500">Request <ArrowRight className="h-3.5 w-3.5" /></span>
                </Link>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Risk + intent activity */}
      <Card title="Recent Intent Checks" description="Verify a transaction purpose before funds move" action={<Link href="/app/intent" className="text-sm font-medium text-stellar-500 hover:underline">New check</Link>}>
        {data.recent_intents.length === 0 ? (
          <p className="text-sm text-[rgb(var(--muted-foreground))]">No intent checks yet. Run your first check before sending a payment.</p>
        ) : (
          <div className="space-y-2.5">
            {data.recent_intents.slice(0, 4).map((intent) => (
              <div key={intent.id} className="flex items-center justify-between rounded-xl border border-[rgb(var(--border))] p-3.5">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-500/10 text-violet-500"><Target className="h-4 w-4" /></div>
                  <div>
                    <p className="text-sm font-medium">{credentialLabel(intent.intent_type)}</p>
                    <p className="font-mono text-xs text-[rgb(var(--muted-foreground))]">{truncateWallet(intent.receiver_wallet)}</p>
                  </div>
                </div>
                <Badge variant={intent.allowed ? 'success' : 'danger'}>{intent.allowed ? 'Allowed' : 'Blocked'}</Badge>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
