'use client';

import { PortalGuard } from '@/components/PortalGuard';
import { PortalShell, PortalNavGroup } from '@/components/portal/PortalShell';
import { USER_ROLES } from '@/lib/constants';
import {
  Fingerprint, FileCheck, Users, Target, AlertTriangle, ArrowLeftRight, Settings,
} from 'lucide-react';

const groups: PortalNavGroup[] = [
  {
    title: 'Identity',
    items: [
      { href: '/app', label: 'My Identity', icon: Fingerprint },
      { href: '/app/credentials', label: 'Credentials', icon: FileCheck },
      { href: '/app/relationships', label: 'Relationship Proofs', icon: Users },
    ],
  },
  {
    title: 'Verification',
    items: [
      { href: '/app/intent', label: 'Intent Verification', icon: Target },
      { href: '/app/risk-alerts', label: 'Risk Alerts', icon: AlertTriangle },
      { href: '/app/transactions', label: 'Transactions', icon: ArrowLeftRight },
    ],
  },
  {
    title: 'Account',
    items: [{ href: '/app/settings', label: 'Settings', icon: Settings }],
  },
];

export default function UserPortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <PortalGuard allow={USER_ROLES}>
      <PortalShell portalName="User Portal" portalTagline="My Trustellar Identity" accent="stellar" groups={groups}>
        {children}
      </PortalShell>
    </PortalGuard>
  );
}
