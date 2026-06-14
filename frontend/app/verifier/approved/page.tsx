'use client';

import { useEffect, useState } from 'react';
import { api, Credential } from '@/lib/api';
import { PageHeader } from '@/components/portal/PortalShell';
import { Card, Badge, LoadingSpinner, EmptyState } from '@/components/ui';
import { credentialLabel, formatDate } from '@/lib/constants';
import { BadgeCheck, Ban } from 'lucide-react';

export default function ApprovedCredentialsPage() {
  const [creds, setCreds] = useState<Credential[]>([]);
  const [loading, setLoading] = useState(true);
  const [revoked, setRevoked] = useState<Set<string>>(new Set());

  useEffect(() => {
    api.getCredentials().then((c) => setCreds(c.filter((x) => x.status === 'verified'))).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner size="lg" />;

  return (
    <div>
      <PageHeader eyebrow="Issued" title="Approved Credentials" subtitle="Credentials your organization has issued. You can revoke a credential if it becomes invalid." />
      {creds.length === 0 ? (
        <Card><EmptyState icon={<BadgeCheck className="h-6 w-6" />} title="No issued credentials" description="Approved credentials will appear here once you issue them." /></Card>
      ) : (
        <Card>
          <div className="space-y-2.5">
            {creds.map((c) => {
              const isRevoked = revoked.has(c.id);
              return (
                <div key={c.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[rgb(var(--border))] p-4">
                  <div className="flex items-center gap-3">
                    <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${isRevoked ? 'bg-red-500/10 text-red-500' : 'bg-emerald-500/10 text-emerald-500'}`}><BadgeCheck className="h-5 w-5" /></div>
                    <div>
                      <p className="font-medium">{credentialLabel(c.credential_type)}</p>
                      <p className="font-mono text-xs text-[rgb(var(--muted-foreground))]">{c.proof_hash.slice(0, 22)}... · {c.issued_at ? formatDate(c.issued_at) : ''}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={isRevoked ? 'danger' : 'success'}>{isRevoked ? 'Revoked' : 'Active'}</Badge>
                    {!isRevoked && (
                      <button onClick={() => setRevoked((s) => new Set(s).add(c.id))} className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/40 px-3 py-1.5 text-sm font-medium text-red-500 transition hover:bg-red-500/10"><Ban className="h-4 w-4" /> Revoke</button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}
    </div>
  );
}
