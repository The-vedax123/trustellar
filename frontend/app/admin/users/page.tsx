'use client';

import { useEffect, useState } from 'react';
import { api, User } from '@/lib/api';
import { PageHeader } from '@/components/portal/PortalShell';
import { Card, Badge, LoadingSpinner } from '@/components/ui';
import { truncateWallet, formatDate, roleLabel } from '@/lib/constants';
import { Search, UserX, UserCheck } from 'lucide-react';

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [working, setWorking] = useState('');

  useEffect(() => {
    api.getUsers().then(setUsers).catch(console.error).finally(() => setLoading(false));
  }, []);

  async function toggleSuspend(u: User) {
    setWorking(u.id);
    try {
      const updated = await api.suspendUser(u.id, !u.is_suspended, 'Admin action');
      setUsers((us) => us.map((x) => (x.id === u.id ? updated : x)));
    } catch (e) {
      console.error(e);
    } finally {
      setWorking('');
    }
  }

  if (loading) return <LoadingSpinner size="lg" />;

  const filtered = users.filter((u) => (u.display_name || '').toLowerCase().includes(query.toLowerCase()) || u.wallet_address.toLowerCase().includes(query.toLowerCase()));

  return (
    <div>
      <PageHeader eyebrow="Operations" title="Users" subtitle="View and manage every account on the protocol. Suspending a user blocks their access immediately." />
      <Card>
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[rgb(var(--muted-foreground))]" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name or wallet..." className="input pl-9" />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[rgb(var(--border))] text-left text-xs uppercase tracking-wide text-[rgb(var(--muted-foreground))]">
                <th className="pb-3 font-medium">User</th>
                <th className="pb-3 font-medium">Role</th>
                <th className="pb-3 font-medium">Joined</th>
                <th className="pb-3 font-medium">Status</th>
                <th className="pb-3 text-right font-medium">Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((u) => (
                <tr key={u.id} className="border-b border-[rgb(var(--border))] last:border-0">
                  <td className="py-3"><p className="font-medium">{u.display_name || 'Member'}</p><p className="font-mono text-xs text-[rgb(var(--muted-foreground))]">{truncateWallet(u.wallet_address)}</p></td>
                  <td className="py-3"><Badge variant="info">{roleLabel(u.role)}</Badge></td>
                  <td className="py-3 text-[rgb(var(--muted-foreground))]">{formatDate(u.created_at)}</td>
                  <td className="py-3">{u.is_suspended ? <Badge variant="danger">Suspended</Badge> : <Badge variant="success">Active</Badge>}</td>
                  <td className="py-3 text-right">
                    <button onClick={() => toggleSuspend(u)} disabled={working === u.id} className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium ${u.is_suspended ? 'border-emerald-500/40 text-emerald-500 hover:bg-emerald-500/10' : 'border-red-500/40 text-red-500 hover:bg-red-500/10'}`}>
                      {u.is_suspended ? <><UserCheck className="h-3.5 w-3.5" /> Reinstate</> : <><UserX className="h-3.5 w-3.5" /> Suspend</>}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
