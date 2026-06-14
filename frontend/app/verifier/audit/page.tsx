'use client';

import { PageHeader } from '@/components/portal/PortalShell';
import { Card, Badge } from '@/components/ui';
import { BadgeCheck, XCircle, Ban, ScrollText } from 'lucide-react';

const entries = [
  { id: 'a1', action: 'credential_approved', detail: 'Proof of KYC issued', actor: 'You', time: 'Today, 14:22', variant: 'success' as const, icon: BadgeCheck },
  { id: 'a2', action: 'credential_rejected', detail: 'Proof of Business — incomplete documents', actor: 'You', time: 'Today, 11:05', variant: 'danger' as const, icon: XCircle },
  { id: 'a3', action: 'credential_revoked', detail: 'Proof of Business — license expired', actor: 'You', time: 'Jun 8, 2026', variant: 'danger' as const, icon: Ban },
  { id: 'a4', action: 'credential_approved', detail: 'Proof of Humanity issued', actor: 'You', time: 'Jun 7, 2026', variant: 'success' as const, icon: BadgeCheck },
];

export default function VerifierAuditPage() {
  return (
    <div>
      <PageHeader eyebrow="Account" title="Audit History" subtitle="Every review decision your organization makes is permanently recorded here." />
      <Card>
        <div className="space-y-2.5">
          {entries.map((e) => (
            <div key={e.id} className="flex items-center justify-between rounded-xl border border-[rgb(var(--border))] p-3.5">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[rgb(var(--muted))]"><e.icon className="h-4 w-4" /></div>
                <div>
                  <p className="flex items-center gap-2 text-sm font-medium">{e.action.replace(/_/g, ' ')} <Badge variant={e.variant}>{e.variant === 'success' ? 'approved' : 'flagged'}</Badge></p>
                  <p className="text-xs text-[rgb(var(--muted-foreground))]">{e.detail}</p>
                </div>
              </div>
              <div className="text-right text-xs text-[rgb(var(--muted-foreground))]"><p>{e.actor}</p><p>{e.time}</p></div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
