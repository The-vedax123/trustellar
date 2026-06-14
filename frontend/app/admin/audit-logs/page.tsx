'use client';

import { useEffect, useState } from 'react';
import { api, AuditLog } from '@/lib/api';
import { PageHeader } from '@/components/portal/PortalShell';
import { Card, Badge, LoadingSpinner, EmptyState } from '@/components/ui';
import { formatDate, prettify } from '@/lib/constants';
import { ScrollText } from 'lucide-react';

export default function AuditLogsPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getAuditLogs().then(setLogs).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner size="lg" />;

  return (
    <div>
      <PageHeader eyebrow="System" title="Audit Logs" subtitle="An immutable record of every sensitive action: approvals, rejections, revocations, suspensions, and rule changes." />
      <Card>
        {logs.length === 0 ? (
          <EmptyState icon={<ScrollText className="h-6 w-6" />} title="No audit entries" description="Sensitive actions across the protocol will be recorded here." />
        ) : (
          <div className="space-y-2.5">
            {logs.map((l) => (
              <div key={l.id} className="flex items-center justify-between rounded-xl border border-[rgb(var(--border))] p-3.5">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[rgb(var(--muted))]"><ScrollText className="h-4 w-4 text-[rgb(var(--muted-foreground))]" /></div>
                  <div>
                    <p className="text-sm font-medium">{prettify(l.action)}</p>
                    <p className="text-xs text-[rgb(var(--muted-foreground))]">{prettify(l.resource_type)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant="neutral">{l.resource_type}</Badge>
                  <span className="text-xs text-[rgb(var(--muted-foreground))]">{formatDate(l.created_at)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
