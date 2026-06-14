'use client';

import { PageHeader } from '@/components/portal/PortalShell';
import { Card, Badge } from '@/components/ui';
import { credentialLabel } from '@/lib/constants';
import { Ban, AlertTriangle } from 'lucide-react';

const revocations = [
  { id: 'r1', type: 'proof_of_business', wallet: 'GBUSINESS7EXPIRED7LICENSE7WALLET', reason: 'Business license expired', date: 'Jun 8, 2026' },
  { id: 'r2', type: 'proof_of_kyc', wallet: 'GKYC7DOCUMENTS7OUTDATED7WALLETXX', reason: 'KYC documents no longer valid', date: 'May 30, 2026' },
];

export default function RevocationsPage() {
  return (
    <div>
      <PageHeader eyebrow="Issued" title="Revocations" subtitle="Credentials your organization has revoked. Revocations are recorded on-chain and in the audit log." />
      <div className="mb-6 flex items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/5 p-4">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
        <p className="text-sm text-[rgb(var(--muted-foreground))]">Revoking a credential immediately invalidates its proof hash across the Stellar ecosystem. This action cannot be undone.</p>
      </div>
      <Card>
        <div className="space-y-2.5">
          {revocations.map((r) => (
            <div key={r.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-500/30 bg-red-500/5 p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-500/10 text-red-500"><Ban className="h-5 w-5" /></div>
                <div>
                  <p className="font-medium">{credentialLabel(r.type)}</p>
                  <p className="font-mono text-xs text-[rgb(var(--muted-foreground))]">{r.wallet.slice(0, 18)}... · {r.date}</p>
                  <p className="mt-0.5 text-xs text-[rgb(var(--muted-foreground))]">Reason: {r.reason}</p>
                </div>
              </div>
              <Badge variant="danger">Revoked</Badge>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
