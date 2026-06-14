'use client';

import { useEffect, useState } from 'react';
import { api, RelationshipProof } from '@/lib/api';
import { PageHeader } from '@/components/portal/PortalShell';
import { Card, Badge, LoadingSpinner, EmptyState } from '@/components/ui';
import { RELATIONSHIP_TYPES, RELATIONSHIP_META, formatDate, getStatusBadge, truncateWallet, prettify } from '@/lib/constants';
import { Users, Link2, Lock, ArrowRight, Plus } from 'lucide-react';

export default function RelationshipsPage() {
  const [proofs, setProofs] = useState<RelationshipProof[]>([]);
  const [loading, setLoading] = useState(true);
  const [counterparty, setCounterparty] = useState('');
  const [type, setType] = useState(RELATIONSHIP_TYPES[0].value as string);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.getRelationships().then(setProofs).catch(console.error).finally(() => setLoading(false));
  }, []);

  async function handleCreate() {
    if (!counterparty) return;
    setSubmitting(true);
    try {
      const created = await api.createRelationship({ counterparty_wallet: counterparty.trim(), relationship_type: type });
      setProofs((p) => [created, ...p]);
      setCounterparty('');
    } catch (e) {
      console.error(e);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <PageHeader eyebrow="Relationship Proofs" title="Relationship Proofs" subtitle="Prove a verified link to another wallet — family, employment, or supply chain — without exposing private records." />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2" title="My Relationship Proofs">
          {loading ? <LoadingSpinner /> : proofs.length === 0 ? (
            <EmptyState icon={<Users className="h-6 w-6" />} title="No relationship proofs yet" description="Create a proof to establish a verified link between your wallet and another party." />
          ) : (
            <div className="space-y-3">
              {proofs.map((p) => (
                <div key={p.id} className="rounded-xl border border-[rgb(var(--border))] p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-500/10 text-violet-500"><Link2 className="h-5 w-5" /></div>
                      <div>
                        <p className="font-medium">{RELATIONSHIP_META[p.relationship_type]?.label ?? prettify(p.relationship_type)}</p>
                        <p className="text-xs text-[rgb(var(--muted-foreground))]">Created {formatDate(p.created_at)}</p>
                      </div>
                    </div>
                    <span className={getStatusBadge(p.status)}>{p.status}</span>
                  </div>
                  <p className="mt-3 font-mono text-xs text-[rgb(var(--muted-foreground))]">{p.proof_hash.slice(0, 28)}...</p>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card title="Create Proof" description="Request a co-signed relationship">
          <label className="mb-1.5 block text-xs font-medium text-[rgb(var(--muted-foreground))]">Relationship type</label>
          <select value={type} onChange={(e) => setType(e.target.value)} className="input mb-4">
            {RELATIONSHIP_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
          <label className="mb-1.5 block text-xs font-medium text-[rgb(var(--muted-foreground))]">Counterparty wallet</label>
          <input value={counterparty} onChange={(e) => setCounterparty(e.target.value)} placeholder="G..." className="input mb-2 font-mono" />
          <p className="mb-4 text-xs text-[rgb(var(--muted-foreground))]">{RELATIONSHIP_META[type]?.description}</p>
          <button onClick={handleCreate} disabled={!counterparty || submitting} className="btn-primary w-full">
            {submitting ? <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" /> : <><Plus className="h-4 w-4" /> Create Proof</>}
          </button>
        </Card>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Card title="Supported Relationship Types">
          <div className="space-y-2.5">
            {RELATIONSHIP_TYPES.map((t) => (
              <div key={t.value} className="flex items-center justify-between rounded-xl border border-[rgb(var(--border))] p-3.5">
                <div>
                  <p className="text-sm font-medium">{t.label}</p>
                  <p className="text-xs text-[rgb(var(--muted-foreground))]">{RELATIONSHIP_META[t.value]?.description}</p>
                </div>
                <ArrowRight className="h-4 w-4 text-[rgb(var(--muted-foreground))]" />
              </div>
            ))}
          </div>
        </Card>
        <Card title="Privacy by Design">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-emerald-500">Public</p>
              <ul className="mt-2 space-y-1 text-xs text-[rgb(var(--muted-foreground))]">
                <li>Relationship type</li><li>Verification status</li><li>Proof hash</li>
              </ul>
            </div>
            <div className="rounded-xl border border-[rgb(var(--border))] p-4">
              <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide"><Lock className="h-3.5 w-3.5" /> Private</p>
              <ul className="mt-2 space-y-1 text-xs text-[rgb(var(--muted-foreground))]">
                <li>Legal documents</li><li>Personal identities</li><li>Contract details</li>
              </ul>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
