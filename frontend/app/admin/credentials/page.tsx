'use client';

import { useState } from 'react';
import { PageHeader } from '@/components/portal/PortalShell';
import { Card, Badge } from '@/components/ui';
import { CREDENTIAL_TYPES, CREDENTIAL_META } from '@/lib/constants';
import { FileCheck, ShieldCheck } from 'lucide-react';

const issuedCounts: Record<string, number> = {
  proof_of_humanity: 342, proof_of_kyc: 418, proof_of_business: 231,
  proof_of_age: 96, proof_of_residency: 73, proof_of_education: 134, proof_of_relationship: 88,
};

export default function AdminCredentialTypesPage() {
  const [enabled, setEnabled] = useState<Record<string, boolean>>(
    Object.fromEntries(CREDENTIAL_TYPES.map((t) => [t.value, true]))
  );

  return (
    <div>
      <PageHeader eyebrow="Protocol" title="Credential Types" subtitle="Configure which credential types are available across the protocol and who can issue them." />
      <div className="grid gap-4 sm:grid-cols-2">
        {CREDENTIAL_TYPES.map((t) => {
          const meta = CREDENTIAL_META[t.value];
          const on = enabled[t.value];
          return (
            <Card key={t.value}>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-stellar-500/10 text-stellar-500"><ShieldCheck className="h-5 w-5" /></div>
                  <div>
                    <p className="font-semibold">{t.label}</p>
                    <p className="text-xs text-[rgb(var(--muted-foreground))]">{meta?.issuer}</p>
                  </div>
                </div>
                <button onClick={() => setEnabled((s) => ({ ...s, [t.value]: !s[t.value] }))} className={`relative h-6 w-11 rounded-full transition ${on ? 'bg-stellar-500' : 'bg-[rgb(var(--muted))]'}`}>
                  <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition ${on ? 'left-[22px]' : 'left-0.5'}`} />
                </button>
              </div>
              <p className="mt-3 text-sm text-[rgb(var(--muted-foreground))]">{meta?.description}</p>
              <div className="mt-3 flex items-center gap-2">
                <FileCheck className="h-4 w-4 text-[rgb(var(--muted-foreground))]" />
                <span className="text-xs text-[rgb(var(--muted-foreground))]">{issuedCounts[t.value] ?? 0} issued</span>
                <Badge variant={on ? 'success' : 'neutral'}>{on ? 'Enabled' : 'Disabled'}</Badge>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
