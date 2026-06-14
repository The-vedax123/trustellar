'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api, AdminStats, FraudAlert } from '@/lib/api';
import { PageHeader } from '@/components/portal/PortalShell';
import { Card, StatCard, Badge, LoadingSpinner } from '@/components/ui';
import { prettify, formatDate } from '@/lib/constants';
import {
  Users, FileCheck, Clock, BadgeCheck, AlertTriangle, Activity,
  Server, Database, Globe, ArrowRight,
} from 'lucide-react';

const weekly = [42, 58, 35, 67, 80, 54, 73];
const credDist = [
  { label: 'Proof of KYC', pct: 34 },
  { label: 'Proof of Humanity', pct: 28 },
  { label: 'Proof of Business', pct: 19 },
  { label: 'Proof of Relationship', pct: 11 },
  { label: 'Other', pct: 8 },
];

export default function AdminOverview() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [alerts, setAlerts] = useState<FraudAlert[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.getAdminStats(), api.getFraudAlerts()])
      .then(([s, a]) => { setStats(s); setAlerts(a); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner size="lg" />;

  const health = [
    { label: 'API', icon: Server, status: 'Operational', ok: true },
    { label: 'Soroban RPC', icon: Globe, status: 'Operational', ok: true },
    { label: 'Horizon', icon: Activity, status: 'Operational', ok: true },
    { label: 'Verifier Queue', icon: Database, status: `${stats?.pending_requests ?? 0} pending`, ok: (stats?.pending_requests ?? 0) < 10 },
  ];

  return (
    <div>
      <PageHeader eyebrow="Admin Console" title="System Overview" subtitle="Monitor protocol health, manage users and verifiers, and oversee fraud intelligence." />

      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label="Total Users" value={stats?.total_users ?? 0} icon={<Users className="h-5 w-5" />} accent="stellar" />
        <StatCard label="Credentials Issued" value={stats?.total_credentials ?? 0} icon={<FileCheck className="h-5 w-5" />} accent="emerald" />
        <StatCard label="Pending Requests" value={stats?.pending_requests ?? 0} icon={<Clock className="h-5 w-5" />} accent="amber" />
        <StatCard label="Active Verifiers" value={stats?.active_verifiers ?? 0} icon={<BadgeCheck className="h-5 w-5" />} accent="violet" />
        <StatCard label="Unresolved Alerts" value={stats?.unresolved_alerts ?? 0} icon={<AlertTriangle className="h-5 w-5" />} accent="red" />
        <StatCard label="Intent Checks" value={stats?.total_intent_checks ?? 0} icon={<Activity className="h-5 w-5" />} accent="stellar" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2" title="Weekly Verification Activity">
          <div className="flex h-48 items-end justify-between gap-3">
            {weekly.map((v, i) => (
              <div key={i} className="flex flex-1 flex-col items-center gap-2">
                <div className="flex w-full flex-1 items-end">
                  <div className="w-full rounded-t-lg bg-gradient-to-t from-stellar-600 to-stellar-400 transition-all" style={{ height: `${v}%` }} />
                </div>
                <span className="text-[10px] text-[rgb(var(--muted-foreground))]">{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i]}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Network Health">
          <div className="space-y-2.5">
            {health.map((h) => (
              <div key={h.label} className="flex items-center justify-between rounded-xl border border-[rgb(var(--border))] p-3">
                <div className="flex items-center gap-2.5"><h.icon className="h-4 w-4 text-[rgb(var(--muted-foreground))]" /><span className="text-sm font-medium">{h.label}</span></div>
                <span className={`flex items-center gap-1.5 text-xs font-medium ${h.ok ? 'text-emerald-500' : 'text-amber-500'}`}><span className={`h-2 w-2 rounded-full ${h.ok ? 'bg-emerald-500' : 'bg-amber-500'}`} />{h.status}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card title="Credential Distribution">
          <div className="space-y-3">
            {credDist.map((c) => (
              <div key={c.label}>
                <div className="mb-1 flex justify-between text-xs"><span>{c.label}</span><span className="text-[rgb(var(--muted-foreground))]">{c.pct}%</span></div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[rgb(var(--muted))]"><div className="h-full rounded-full bg-gradient-to-r from-stellar-500 to-stellar-400" style={{ width: `${c.pct}%` }} /></div>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Recent Fraud Alerts" action={<Link href="/admin/fraud-alerts" className="flex items-center gap-1 text-sm font-medium text-stellar-500">All alerts <ArrowRight className="h-3.5 w-3.5" /></Link>}>
          {alerts.length === 0 ? (
            <p className="text-sm text-[rgb(var(--muted-foreground))]">No active fraud alerts.</p>
          ) : (
            <div className="space-y-2.5">
              {alerts.slice(0, 4).map((a) => (
                <div key={a.id} className="flex items-center justify-between rounded-xl border border-[rgb(var(--border))] p-3">
                  <div><p className="text-sm font-medium">{prettify(a.alert_type)}</p><p className="text-xs text-[rgb(var(--muted-foreground))]">{formatDate(a.created_at)}</p></div>
                  <Badge variant={a.severity === 'high' || a.severity === 'critical' ? 'danger' : 'warning'}>{a.severity}</Badge>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
