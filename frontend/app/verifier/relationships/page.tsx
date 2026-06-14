'use client';

import { useEffect, useState } from 'react';
import { api, RelationshipProof } from '@/lib/api';
import { PageHeader } from '@/components/portal/PortalShell';
import { Card, Badge, LoadingSpinner, EmptyState } from '@/components/ui';
import { RELATIONSHIP_META, formatDate, getStatusBadge, prettify } from '@/lib/constants';
import { Users, Check, X, Link2 } from 'lucide-react';

export default function VerifierRelationshipsPage() {
  const [proofs, setProofs] = useState<RelationshipProof[]>([]);
  const [loading, setLoading] = useState(true);
  const [decided, setDecided] = useState<Record<string, string>>({});

  useEffect(() => {
    api.getRelationships().then(setProofs).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner size="lg" />;

  const pending = proofs.filter((p) => p.status === 'pending' && !decided[p.id]);

  return (
    <div>
      <PageHeader eyebrow="Review" title="Relationship Requests" subtitle="Verify proposed relationship proofs between two wallets without exposing private records." />
      {proofs.length === 0 ? (
        <Card><EmptyState icon={<Users className="h-6 w-6" />} title="No relationship requests" description="Relationship proofs awaiting verification will appear here." /></Card>
      ) : (
        <Card>
          <div className="space-y-3">
            {proofs.map((p) => {
              const decision = decided[p.id];
              return (
                <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[rgb(var(--border))] p-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-500/10 text-violet-500"><Link2 className="h-5 w-5" /></div>
                    <div>
                      <p className="font-medium">{RELATIONSHIP_META[p.relationship_type]?.label ?? prettify(p.relationship_type)}</p>
                      <p className="text-xs text-[rgb(var(--muted-foreground))]">Submitted {formatDate(p.created_at)}</p>
                    </div>
                  </div>
                  {decision ? (
                    <Badge variant={decision === 'verified' ? 'success' : 'danger'}>{decision === 'verified' ? 'Verified' : 'Rejected'}</Badge>
                  ) : p.status === 'pending' ? (
                    <div className="flex gap-2">
                      <button onClick={() => setDecided((d) => ({ ...d, [p.id]: 'verified' }))} className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 text-sm font-medium text-white"><Check className="h-4 w-4" /> Verify</button>
                      <button onClick={() => setDecided((d) => ({ ...d, [p.id]: 'rejected' }))} className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/40 px-3 py-1.5 text-sm font-medium text-red-500"><X className="h-4 w-4" /> Reject</button>
                    </div>
                  ) : (
                    <span className={getStatusBadge(p.status)}>{p.status}</span>
                  )}
                </div>
              );
            })}
          </div>
          {pending.length === 0 && proofs.length > 0 && <p className="mt-4 text-center text-xs text-[rgb(var(--muted-foreground))]">No further action needed.</p>}
        </Card>
      )}
    </div>
  );
}
