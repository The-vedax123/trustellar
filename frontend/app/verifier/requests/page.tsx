'use client';

import { useEffect, useState } from 'react';
import { api, CredentialRequest } from '@/lib/api';
import { PageHeader } from '@/components/portal/PortalShell';
import { Card, Badge, LoadingSpinner, EmptyState } from '@/components/ui';
import { credentialLabel, CREDENTIAL_META, formatDate } from '@/lib/constants';
import { Inbox, Check, X, FileText, ShieldCheck } from 'lucide-react';

export default function VerifierRequestsPage() {
  const [requests, setRequests] = useState<CredentialRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [rejecting, setRejecting] = useState<string | null>(null);
  const [reason, setReason] = useState('');
  const [working, setWorking] = useState(false);

  useEffect(() => {
    api.getPendingRequests().then(setRequests).catch(console.error).finally(() => setLoading(false));
  }, []);

  async function decide(id: string, status: 'verified' | 'rejected') {
    setWorking(true);
    try {
      await api.reviewRequest(id, { status, rejection_reason: status === 'rejected' ? reason : undefined });
      setRequests((rs) => rs.filter((r) => r.id !== id));
      setRejecting(null);
      setReason('');
      setExpanded(null);
    } catch (e) {
      console.error(e);
    } finally {
      setWorking(false);
    }
  }

  if (loading) return <LoadingSpinner size="lg" />;

  return (
    <div>
      <PageHeader eyebrow="Review" title="Pending Requests" subtitle="Validate submitted information, then approve to issue an on-chain proof or reject with a reason." />

      {requests.length === 0 ? (
        <Card><EmptyState icon={<Inbox className="h-6 w-6" />} title="Queue is empty" description="There are no credential requests awaiting review right now." /></Card>
      ) : (
        <div className="space-y-4">
          {requests.map((r) => (
            <Card key={r.id}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500/10 text-violet-500"><ShieldCheck className="h-5 w-5" /></div>
                  <div>
                    <p className="font-semibold">{credentialLabel(r.credential_type)}</p>
                    <p className="text-xs text-[rgb(var(--muted-foreground))]">Requested {formatDate(r.created_at)} · {CREDENTIAL_META[r.credential_type]?.issuer}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="warning">Pending</Badge>
                  <button onClick={() => setExpanded(expanded === r.id ? null : r.id)} className="btn-ghost !py-1.5 text-sm">{expanded === r.id ? 'Hide' : 'Review'}</button>
                </div>
              </div>

              {expanded === r.id && (
                <div className="mt-4 border-t border-[rgb(var(--border))] pt-4">
                  <div className="rounded-xl border border-[rgb(var(--border))] p-4">
                    <p className="flex items-center gap-2 text-sm font-medium"><FileText className="h-4 w-4 text-stellar-500" /> Submitted documents</p>
                    <p className="mt-1 text-xs text-[rgb(var(--muted-foreground))]">{CREDENTIAL_META[r.credential_type]?.description}</p>
                    <p className="mt-2 font-mono text-[11px] text-[rgb(var(--muted-foreground))]">document_hash: 0x{r.id.replace(/-/g, '').slice(0, 24)}</p>
                  </div>

                  {rejecting === r.id ? (
                    <div className="mt-4">
                      <label className="mb-1.5 block text-xs font-medium text-[rgb(var(--muted-foreground))]">Rejection reason</label>
                      <textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={2} className="input" placeholder="Explain why this request is being rejected..." />
                      <div className="mt-2 flex gap-2">
                        <button onClick={() => decide(r.id, 'rejected')} disabled={!reason || working} className="inline-flex items-center gap-1.5 rounded-lg bg-red-500 px-3 py-2 text-sm font-medium text-white disabled:opacity-50"><X className="h-4 w-4" /> Confirm Reject</button>
                        <button onClick={() => { setRejecting(null); setReason(''); }} className="btn-ghost !py-2 text-sm">Cancel</button>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-4 flex gap-2">
                      <button onClick={() => decide(r.id, 'verified')} disabled={working} className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"><Check className="h-4 w-4" /> Approve &amp; Issue Proof</button>
                      <button onClick={() => setRejecting(r.id)} className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/40 px-4 py-2 text-sm font-medium text-red-500"><X className="h-4 w-4" /> Reject</button>
                    </div>
                  )}
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
