'use client';

import { useEffect, useState } from 'react';
import { api, IntentRule } from '@/lib/api';
import { PageHeader } from '@/components/portal/PortalShell';
import { Card, Badge, LoadingSpinner } from '@/components/ui';
import { credentialLabel, prettify } from '@/lib/constants';
import { SlidersHorizontal, Target } from 'lucide-react';

export default function ProtocolRulesPage() {
  const [rules, setRules] = useState<IntentRule[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getIntentRules().then(setRules).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner size="lg" />;

  return (
    <div>
      <PageHeader eyebrow="Protocol" title="Protocol Rules" subtitle="Intent verification rules map each transaction purpose to the credentials it requires. Enforced on-chain by the IntentVerificationContract." />
      <div className="mb-6 flex items-center gap-3 rounded-2xl border border-stellar-400/30 bg-stellar-500/5 p-4">
        <SlidersHorizontal className="h-5 w-5 text-stellar-500" />
        <p className="text-sm text-[rgb(var(--muted-foreground))]">{rules.length} active intent rules. Changes are versioned and recorded in the audit log.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {rules.map((r) => (
          <Card key={r.intent_type}>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/10 text-violet-500"><Target className="h-5 w-5" /></div>
              <div>
                <p className="font-semibold">{prettify(r.intent_type)}</p>
                {r.description && <p className="text-xs text-[rgb(var(--muted-foreground))]">{r.description}</p>}
              </div>
            </div>
            <div className="mt-4 space-y-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[rgb(var(--muted-foreground))]">Sender must hold</p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {r.required_sender_credentials.length === 0 ? <span className="text-xs text-[rgb(var(--muted-foreground))]">None</span> : r.required_sender_credentials.map((c) => <Badge key={c} variant="neutral">{credentialLabel(c)}</Badge>)}
                </div>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[rgb(var(--muted-foreground))]">Receiver must hold</p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {r.required_receiver_credentials.length === 0 ? <span className="text-xs text-[rgb(var(--muted-foreground))]">None</span> : r.required_receiver_credentials.map((c) => <Badge key={c} variant="info">{credentialLabel(c)}</Badge>)}
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
