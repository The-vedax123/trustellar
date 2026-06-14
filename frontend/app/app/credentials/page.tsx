'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api, Credential, CredentialRequest } from '@/lib/api';
import { PageHeader } from '@/components/portal/PortalShell';
import { Card, StatCard, Badge, LoadingSpinner, ProgressBar, EmptyState } from '@/components/ui';
import { CREDENTIAL_TYPES, CREDENTIAL_META, formatDate, getStatusBadge, credentialLabel } from '@/lib/constants';
import {
  FileCheck, Clock, BadgeCheck, XCircle, Plus, Copy, Check, ShieldCheck, ArrowRight,
} from 'lucide-react';

export default function CredentialsPage() {
  const [credentials, setCredentials] = useState<Credential[]>([]);
  const [requests, setRequests] = useState<CredentialRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState('');

  useEffect(() => {
    Promise.all([api.getCredentials(), api.getCredentialRequests()])
      .then(([c, r]) => { setCredentials(c); setRequests(r); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner size="lg" />;

  const verified = credentials.filter((c) => c.status === 'verified');
  const pending = requests.filter((r) => r.status === 'pending');
  const rejected = requests.filter((r) => r.status === 'rejected');
  const heldTypes = new Set(credentials.map((c) => c.credential_type));

  function copyHash(hash: string, id: string) {
    navigator.clipboard?.writeText(hash);
    setCopied(id);
    setTimeout(() => setCopied(''), 1500);
  }

  return (
    <div>
      <PageHeader
        eyebrow="Credentials"
        title="Credentials"
        subtitle="Request and manage private proof credentials. Documents stay encrypted off-chain — only proof hashes go on-chain."
        action={<Link href="/app/credentials/request" className="btn-primary"><Plus className="h-4 w-4" /> Request Credential</Link>}
      />

      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Verified" value={verified.length} icon={<BadgeCheck className="h-5 w-5" />} accent="emerald" />
        <StatCard label="Pending" value={pending.length} icon={<Clock className="h-5 w-5" />} accent="amber" />
        <StatCard label="Rejected" value={rejected.length} icon={<XCircle className="h-5 w-5" />} accent="red" />
        <StatCard label="Available Types" value={CREDENTIAL_TYPES.length} icon={<FileCheck className="h-5 w-5" />} accent="stellar" />
      </div>

      <div className="space-y-8">
        {/* My credentials */}
        <Card title="My Credentials" description="Proofs issued to your wallet">
          {verified.length === 0 ? (
            <EmptyState
              icon={<FileCheck className="h-6 w-6" />}
              title="No verified credentials yet"
              description="Request your first credential. A verifier will review it and issue an on-chain proof."
              action={<Link href="/app/credentials/request" className="btn-primary"><Plus className="h-4 w-4" /> Request Credential</Link>}
            />
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {verified.map((cred) => (
                <div key={cred.id} className="rounded-xl border border-[rgb(var(--border))] p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-500"><BadgeCheck className="h-5 w-5" /></div>
                      <div>
                        <p className="font-medium">{credentialLabel(cred.credential_type)}</p>
                        <p className="text-xs text-[rgb(var(--muted-foreground))]">{CREDENTIAL_META[cred.credential_type]?.issuer}</p>
                      </div>
                    </div>
                    <span className={getStatusBadge(cred.status)}>{cred.status}</span>
                  </div>
                  <div className="mt-3 space-y-1.5 text-xs text-[rgb(var(--muted-foreground))]">
                    {cred.issued_at && <p>Issued {formatDate(cred.issued_at)}</p>}
                    {cred.expires_at && <p>Expires {formatDate(cred.expires_at)}</p>}
                    <button onClick={() => copyHash(cred.proof_hash, cred.id)} className="flex items-center gap-1.5 font-mono hover:text-stellar-500">
                      {cred.proof_hash.slice(0, 20)}...
                      {copied === cred.id ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Pending requests timeline */}
        {pending.length > 0 && (
          <Card title="In Review" description="Awaiting verifier decision">
            <div className="space-y-3">
              {pending.map((req) => (
                <div key={req.id} className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4">
                  <div className="flex items-center justify-between">
                    <p className="font-medium">{credentialLabel(req.credential_type)}</p>
                    <Badge variant="warning">Pending</Badge>
                  </div>
                  <p className="mt-1 text-xs text-[rgb(var(--muted-foreground))]">Requested {formatDate(req.created_at)}</p>
                  <div className="mt-3">
                    <ProgressBar value={50} />
                    <p className="mt-1.5 text-[11px] text-[rgb(var(--muted-foreground))]">Submitted → <span className="font-medium text-amber-500">Under review</span> → Issued</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Rejected */}
        {rejected.length > 0 && (
          <Card title="Needs Attention">
            <div className="space-y-3">
              {rejected.map((req) => (
                <div key={req.id} className="rounded-xl border border-red-500/30 bg-red-500/5 p-4">
                  <div className="flex items-center justify-between">
                    <p className="font-medium">{credentialLabel(req.credential_type)}</p>
                    <Badge variant="danger">Rejected</Badge>
                  </div>
                  {req.rejection_reason && <p className="mt-1 text-sm text-[rgb(var(--muted-foreground))]">Reason: {req.rejection_reason}</p>}
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Catalog */}
        <Card title="Credential Catalog" description="Every proof type you can request">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {CREDENTIAL_TYPES.map((t) => {
              const meta = CREDENTIAL_META[t.value];
              const held = heldTypes.has(t.value);
              return (
                <div key={t.value} className="flex flex-col rounded-xl border border-[rgb(var(--border))] p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-stellar-500/10 text-stellar-500"><ShieldCheck className="h-4 w-4" /></div>
                    {held && <Badge variant="success">Held</Badge>}
                  </div>
                  <p className="mt-3 font-medium">{t.label}</p>
                  <p className="mt-1 flex-1 text-xs text-[rgb(var(--muted-foreground))]">{meta?.description}</p>
                  <p className="mt-2 text-[11px] text-[rgb(var(--muted-foreground))]">Issued by {meta?.issuer}</p>
                  {!held && (
                    <Link href="/app/credentials/request" className="mt-3 flex items-center gap-1 text-xs font-medium text-stellar-500 hover:underline">Request <ArrowRight className="h-3 w-3" /></Link>
                  )}
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </div>
  );
}
