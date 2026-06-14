'use client';

import { useState } from 'react';
import { api, WalletStatus } from '@/lib/api';
import { Card, Badge, LoadingSpinner, ProgressRing } from '@/components/ui';
import { truncateWallet, getRiskColor, formatDate, credentialLabel } from '@/lib/constants';
import {
  Search, Shield, Award, BadgeCheck, Lock, Fingerprint, Target,
  CheckCircle, XCircle, Clock, Copy, Calendar,
} from 'lucide-react';

const intentCompat = [
  { intent: 'Business Payment', requires: 'proof_of_business' },
  { intent: 'Donation', requires: 'proof_of_charity' },
  { intent: 'School Fees', requires: 'proof_of_education' },
  { intent: 'Family Support', requires: null },
];

export default function WalletLookupPage() {
  const [wallet, setWallet] = useState('');
  const [status, setStatus] = useState<WalletStatus | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  async function handleSearch() {
    if (!wallet) return;
    setLoading(true);
    setError('');
    setStatus(null);
    try {
      setStatus(await api.getWalletStatus(wallet.trim()));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Lookup failed');
    } finally {
      setLoading(false);
    }
  }

  function copyAddr() {
    if (!status) return;
    navigator.clipboard?.writeText(status.wallet_address);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  const verifiedTypes = status?.verified_credentials.map((c) => c.credential_type) ?? [];

  return (
    <div className="relative">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-radial-glow" />
      <div className="section relative py-14">
        <div className="mx-auto max-w-4xl space-y-8">
          <div className="text-center">
            <div className="eyebrow mx-auto"><Search className="h-3.5 w-3.5" /> Public Registry</div>
            <h1 className="mt-5 text-4xl font-bold tracking-tight">Wallet Lookup</h1>
            <p className="mx-auto mt-3 max-w-xl text-[rgb(var(--muted-foreground))]">
              Search any Stellar wallet for public trust information. No private documents are ever exposed.
            </p>
          </div>

          <Card>
            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                value={wallet}
                onChange={(e) => setWallet(e.target.value)}
                placeholder="Enter Stellar wallet address (G...)"
                className="input flex-1 font-mono"
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              />
              <button onClick={handleSearch} disabled={!wallet || loading} className="btn-primary">
                <Search className="h-4 w-4" /> Search
              </button>
            </div>
            <p className="mt-3 text-xs text-[rgb(var(--muted-foreground))]">
              Tip: try <button onClick={() => setWallet('GDEMO7USER7TRUSTELLAR7WALLET7ADDRESS7PREVIEW7MODE')} className="font-mono text-stellar-500 hover:underline">a registered demo wallet</button>.
            </p>
          </Card>

          {loading && <LoadingSpinner />}
          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/5 p-4 text-sm text-red-600 dark:text-red-400">
              <XCircle className="h-4 w-4" /> {error}
            </div>
          )}

          {status && (
            <div className="space-y-6 animate-slide-up">
              <div className="relative overflow-hidden rounded-3xl border border-stellar-400/30 bg-gradient-to-br from-stellar-700 via-stellar-800 to-navy-900 p-7 text-white shadow-glow-lg">
                <div className="absolute inset-0 bg-grid-pattern bg-[size:26px_26px] opacity-20" />
                <div className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 animate-pulse-glow rounded-full bg-stellar-400/20 blur-3xl" />
                <div className="relative">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/20 bg-white/10 backdrop-blur">
                        <Fingerprint className="h-6 w-6" />
                      </div>
                      <div>
                        <p className="text-xs uppercase tracking-wider text-stellar-200/80">{status.is_registered ? 'Registered Identity' : 'Unregistered Wallet'}</p>
                        <p className="text-lg font-semibold">{status.display_name || 'Anonymous Wallet'}</p>
                      </div>
                    </div>
                    {status.trustellar_badge ? (
                      <div className="flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold backdrop-blur">
                        <Award className="h-4 w-4" /> Trustellar Verified
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-3 py-1 text-xs font-medium text-stellar-200/80 backdrop-blur">
                        <Clock className="h-4 w-4" /> Unverified
                      </div>
                    )}
                  </div>
                  <button onClick={copyAddr} className="group mt-6 flex items-center gap-2 font-mono text-sm">
                    {truncateWallet(status.wallet_address, 14)}
                    <Copy className="h-3.5 w-3.5 text-stellar-200/70 transition group-hover:text-white" />
                    {copied && <span className="text-[11px] text-emerald-300">Copied</span>}
                  </button>
                  <div className="mt-6 flex gap-6">
                    <div><p className="text-2xl font-bold">{status.verified_count}</p><p className="text-[11px] uppercase tracking-wide text-stellar-200/70">Credentials</p></div>
                    <div><p className="text-2xl font-bold">{status.relationship_count}</p><p className="text-[11px] uppercase tracking-wide text-stellar-200/70">Relationships</p></div>
                    <div><p className="text-2xl font-bold capitalize">{status.risk_level}</p><p className="text-[11px] uppercase tracking-wide text-stellar-200/70">Risk</p></div>
                  </div>
                </div>
              </div>

              <div className="grid gap-6 lg:grid-cols-3">
                <Card className="flex flex-col items-center justify-center text-center">
                  <p className="text-sm font-semibold">Risk Score</p>
                  <div className="my-4"><ProgressRing value={100 - status.risk_score} label={`${status.risk_score}`} sublabel={status.risk_level} /></div>
                  <span className={`rounded-full px-3 py-1 text-xs font-medium ${getRiskColor(status.risk_level)}`}>{status.risk_level.toUpperCase()} RISK</span>
                </Card>
                <Card className="lg:col-span-2" title="AI Assessment">
                  <div className="flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-stellar-500/10 text-stellar-500"><Shield className="h-4 w-4" /></div>
                    <p className="text-sm text-[rgb(var(--muted-foreground))]">{status.ai_explanation}</p>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {status.trustellar_badge && <Badge variant="success">Trustellar Verified</Badge>}
                    {status.verified_count >= 2 && <Badge variant="info">Multi-Credential</Badge>}
                    {status.relationship_count > 0 && <Badge variant="info">Has Relationships</Badge>}
                    {!status.is_registered && <Badge variant="warning">Not Registered</Badge>}
                  </div>
                </Card>
              </div>

              <Card title={`Public Credentials (${status.verified_count})`} description="Verifiable proofs anchored on Soroban">
                {status.verified_credentials.length === 0 ? (
                  <p className="text-sm text-[rgb(var(--muted-foreground))]">No public verified credentials.</p>
                ) : (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {status.verified_credentials.map((cred, i) => (
                      <div key={i} className="flex items-center justify-between rounded-xl border border-[rgb(var(--border))] p-3.5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-500"><BadgeCheck className="h-4 w-4" /></div>
                          <div>
                            <p className="text-sm font-medium">{credentialLabel(cred.credential_type)}</p>
                            <p className="flex items-center gap-1 text-[11px] text-[rgb(var(--muted-foreground))]"><Calendar className="h-3 w-3" /> {cred.issued_at ? `Verified ${formatDate(cred.issued_at)}` : 'Verified'}</p>
                          </div>
                        </div>
                        <span className="font-mono text-[10px] text-[rgb(var(--muted-foreground))]">{cred.proof_hash.slice(0, 10)}...</span>
                      </div>
                    ))}
                  </div>
                )}
              </Card>

              <Card title="Intent Compatibility" description="Which transaction intents this wallet can receive">
                <div className="grid gap-3 sm:grid-cols-2">
                  {intentCompat.map((row) => {
                    const compatible = !row.requires || verifiedTypes.includes(row.requires);
                    return (
                      <div key={row.intent} className="flex items-center justify-between rounded-xl border border-[rgb(var(--border))] p-3.5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-500/10 text-violet-500"><Target className="h-4 w-4" /></div>
                          <div>
                            <p className="text-sm font-medium">{row.intent}</p>
                            <p className="text-[11px] text-[rgb(var(--muted-foreground))]">{row.requires ? `Requires ${credentialLabel(row.requires)}` : 'No credential required'}</p>
                          </div>
                        </div>
                        {compatible ? <CheckCircle className="h-5 w-5 text-emerald-500" /> : <XCircle className="h-5 w-5 text-red-400" />}
                      </div>
                    );
                  })}
                </div>
              </Card>

              <div className="flex items-start gap-3 rounded-2xl border border-stellar-400/30 bg-stellar-500/5 p-5">
                <Lock className="mt-0.5 h-5 w-5 shrink-0 text-stellar-500" />
                <div>
                  <p className="text-sm font-semibold">Privacy Notice</p>
                  <p className="mt-1 text-sm text-[rgb(var(--muted-foreground))]">
                    Only public verification status and cryptographic proof hashes are shown. Underlying
                    identity documents are stored off-chain, encrypted, and never exposed by Trustellar.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
