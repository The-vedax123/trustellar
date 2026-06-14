'use client';

import { useEffect, useState } from 'react';
import { api, VerifierProfile } from '@/lib/api';
import { PageHeader } from '@/components/portal/PortalShell';
import { Card, Badge, LoadingSpinner } from '@/components/ui';
import { credentialLabel, prettify } from '@/lib/constants';
import { Building2, Check, Ban } from 'lucide-react';

export default function AdminVerifiersPage() {
  const [verifiers, setVerifiers] = useState<VerifierProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState('');

  useEffect(() => {
    api.getVerifiers().then(setVerifiers).catch(console.error).finally(() => setLoading(false));
  }, []);

  async function setStatus(v: VerifierProfile, status: string) {
    setWorking(v.id);
    try {
      const updated = await api.approveVerifier(v.id, status);
      setVerifiers((vs) => vs.map((x) => (x.id === v.id ? updated : x)));
    } catch (e) {
      console.error(e);
    } finally {
      setWorking('');
    }
  }

  if (loading) return <LoadingSpinner size="lg" />;

  return (
    <div>
      <PageHeader eyebrow="Operations" title="Verifiers" subtitle="Approve or suspend the organizations authorized to issue credentials." />
      <div className="grid gap-4 sm:grid-cols-2">
        {verifiers.map((v) => (
          <Card key={v.id}>
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500/10 text-violet-500"><Building2 className="h-5 w-5" /></div>
                <div>
                  <p className="font-semibold">{v.organization_name}</p>
                  <p className="text-xs text-[rgb(var(--muted-foreground))]">{prettify(v.organization_type)}</p>
                </div>
              </div>
              <Badge variant={v.status === 'approved' ? 'success' : v.status === 'suspended' ? 'danger' : 'warning'}>{v.status}</Badge>
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {v.credential_types.map((c) => <Badge key={c} variant="info">{credentialLabel(c)}</Badge>)}
            </div>
            <div className="mt-4 flex gap-2">
              {v.status !== 'approved' && <button onClick={() => setStatus(v, 'approved')} disabled={working === v.id} className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-medium text-white"><Check className="h-3.5 w-3.5" /> Approve</button>}
              {v.status !== 'suspended' && <button onClick={() => setStatus(v, 'suspended')} disabled={working === v.id} className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/40 px-3 py-1.5 text-xs font-medium text-red-500"><Ban className="h-3.5 w-3.5" /> Suspend</button>}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
