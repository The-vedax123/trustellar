'use client';

import { PortalGuard } from '@/components/PortalGuard';
import { PortalShell, PortalNavGroup } from '@/components/portal/PortalShell';
import {
  LayoutDashboard, Users, BadgeCheck, FileCheck, AlertTriangle, SlidersHorizontal, ScrollText, Settings,
} from 'lucide-react';

const groups: PortalNavGroup[] = [
  {
    title: 'Operations',
    items: [
      { href: '/admin', label: 'Overview', icon: LayoutDashboard },
      { href: '/admin/users', label: 'Users', icon: Users },
      { href: '/admin/verifiers', label: 'Verifiers', icon: BadgeCheck },
    ],
  },
  {
    title: 'Protocol',
    items: [
      { href: '/admin/credentials', label: 'Credential Types', icon: FileCheck },
      { href: '/admin/protocol-rules', label: 'Protocol Rules', icon: SlidersHorizontal },
      { href: '/admin/fraud-alerts', label: 'Fraud Alerts', icon: AlertTriangle },
    ],
  },
  {
    title: 'System',
    items: [
      { href: '/admin/audit-logs', label: 'Audit Logs', icon: ScrollText },
      { href: '/admin/settings', label: 'System Settings', icon: Settings },
    ],
  },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <PortalGuard allow={['admin']}>
      <PortalShell portalName="Admin Console" portalTagline="Protocol operations" accent="amber" groups={groups}>
        {children}
      </PortalShell>
    </PortalGuard>
  );
}
