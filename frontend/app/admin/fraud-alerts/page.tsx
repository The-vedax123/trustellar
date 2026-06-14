'use client';

import { useEffect, useState } from 'react';
import { api, FraudAlert } from '@/lib/api';
import { PageHeader } from '@/components/portal/PortalShell';
import { Card, Badge, LoadingSpinner, EmptyState } from '@/components/ui';
import { truncateWallet, formatDate, prettify } from '@/lib/constants';
import { AlertTriangle, ShieldCheck, Check } from 'lucide-react';

export default function AdminFraudAlertsPage() {
  const [alerts, setAlerts] = useState<FraudAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [resolved, setResolved] = useState<Set<string>>(new Set());

  useEffect(() => {
    api.getFraudAlerts().then(setAlerts).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner size="lg" />;

  const sev = (s: string) => (s === 'critical' || s === 'high' ? 'danger' : s === 'medium' ? 'warning' : 'info') as 'danger' | 'warning' | 'info';

  return (
    <div>
      <PageHeader eyebrow="Protocol" title="Fraud Alerts" subtitle="AI and rule-based detections flagged across the network. Resolve alerts after investigation." />
      {alerts.length === 0 ? (
        <Card><EmptyState icon={<ShieldCheck className="h-6 w-6" />} title="No fraud alerts" description="The network is healthy. New detections will appear here." /></Card>
      ) : (
        <div className="space-y-3">
          {alerts.map((a) => {
            const isResolved = a.is_resolved || resolved.has(a.id);
            return (
              <Card key={a.id}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${isResolved ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'}`}><AlertTriangle className="h-5 w-5" /></div>
                    <div>
                      <p className="flex items-center gap-2 font-semibold">{prettify(a.alert_type)} <Badge variant={sev(a.severity)}>{a.severity}</Badge></p>
                      <p className="mt-0.5 text-sm text-[rgb(var(--muted-foreground))]">{a.description}</p>
                      <p className="mt-1 font-mono text-xs text-[rgb(var(--muted-foreground))]">{truncateWallet(a.wallet_address)} · {formatDate(a.created_at)}</p>
                    </div>
                  </div>
                  {isResolved ? (
                    <Badge variant="success">Resolved</Badge>
                  ) : (
                    <button onClick={() => setResolved((s) => new Set(s).add(a.id))} className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-medium text-white"><Check className="h-3.5 w-3.5" /> Resolve</button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
