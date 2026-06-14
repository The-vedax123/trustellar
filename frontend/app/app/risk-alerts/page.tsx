'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { api, FraudAlert, RiskAssessment } from '@/lib/api';
import { PageHeader } from '@/components/portal/PortalShell';
import { Card, Badge, LoadingSpinner, ProgressRing, ProgressBar, EmptyState } from '@/components/ui';
import { getRiskColor, formatDate, prettify, credentialLabel } from '@/lib/constants';
import { ShieldCheck, AlertTriangle, Brain, ShieldAlert, Lightbulb } from 'lucide-react';

export default function RiskAlertsPage() {
  const { user } = useAuth();
  const [alerts, setAlerts] = useState<FraudAlert[]>([]);
  const [risk, setRisk] = useState<RiskAssessment | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    Promise.all([api.getDashboard(), api.getWalletRisk(user.wallet_address)])
      .then(([d, r]) => { setAlerts(d.risk_alerts); setRisk(r); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [user]);

  if (loading) return <LoadingSpinner size="lg" />;

  const sev = (s: string) => (s === 'critical' || s === 'high' ? 'danger' : s === 'medium' ? 'warning' : 'info') as 'danger' | 'warning' | 'info';

  return (
    <div>
      <PageHeader eyebrow="Risk Alerts" title="Risk Alerts" subtitle="AI-ready risk intelligence for your wallet — suspicious activity, warnings, and recommended actions." />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="flex flex-col items-center justify-center text-center">
          <p className="text-sm font-semibold">Wallet Risk Score</p>
          {risk && <div className="my-4"><ProgressRing value={100 - risk.risk_score} label={`${risk.risk_score}`} sublabel={risk.risk_level} /></div>}
          {risk && <span className={`rounded-full px-3 py-1 text-xs font-medium ${getRiskColor(risk.risk_level)}`}>{risk.risk_level.toUpperCase()} RISK</span>}
        </Card>

        <Card className="lg:col-span-2" title="AI Assessment">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-stellar-500/10 text-stellar-500"><Brain className="h-4 w-4" /></div>
            <p className="text-sm text-[rgb(var(--muted-foreground))]">{risk?.explanation}</p>
          </div>
          {risk && risk.factors.length > 0 && (
            <div className="mt-5 space-y-3">
              {risk.factors.map((f, i) => (
                <div key={i}>
                  <div className="mb-1 flex justify-between text-xs"><span className="font-medium">{prettify(f.factor)}</span><span className="text-[rgb(var(--muted-foreground))]">{f.description}</span></div>
                  <ProgressBar value={Math.min(Math.abs(f.weight) * 10, 100)} />
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card title="Active Warnings">
          {(!risk || risk.warnings.length === 0) && alerts.length === 0 ? (
            <EmptyState icon={<ShieldCheck className="h-6 w-6" />} title="No active warnings" description="Your wallet looks healthy. We'll alert you here if anything suspicious appears." />
          ) : (
            <div className="space-y-2.5">
              {risk?.warnings.map((w, i) => (
                <div key={`w-${i}`} className="flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/5 p-3.5">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                  <p className="text-sm text-[rgb(var(--muted-foreground))]">{w}</p>
                </div>
              ))}
              {alerts.map((a) => (
                <div key={a.id} className="rounded-xl border border-[rgb(var(--border))] p-3.5">
                  <div className="flex items-center justify-between">
                    <p className="flex items-center gap-2 text-sm font-medium"><AlertTriangle className="h-4 w-4 text-red-500" /> {prettify(a.alert_type)}</p>
                    <Badge variant={sev(a.severity)}>{a.severity}</Badge>
                  </div>
                  <p className="mt-1 text-xs text-[rgb(var(--muted-foreground))]">{a.description}</p>
                  <p className="mt-1 text-[11px] text-[rgb(var(--muted-foreground))]">{formatDate(a.created_at)}</p>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card title="Recommended Actions" description="Lower your risk and strengthen trust">
          {risk && risk.suggested_credentials.length > 0 ? (
            <div className="space-y-2.5">
              {risk.suggested_credentials.map((c) => (
                <div key={c} className="flex items-center gap-3 rounded-xl border border-[rgb(var(--border))] p-3.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-stellar-500/10 text-stellar-500"><Lightbulb className="h-4 w-4" /></div>
                  <p className="text-sm">Add <span className="font-medium">{credentialLabel(c)}</span> to boost your trust score</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[rgb(var(--muted-foreground))]">No additional actions recommended right now.</p>
          )}
        </Card>
      </div>
    </div>
  );
}
