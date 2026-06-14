'use client';

import { PortalGuard } from '@/components/PortalGuard';
import { PortalShell, PortalNavGroup } from '@/components/portal/PortalShell';
import {
  LayoutDashboard, Inbox, BadgeCheck, Users, Ban, ScrollText, Settings,
} from 'lucide-react';

const groups: PortalNavGroup[] = [
  {
    title: 'Review',
    items: [
      { href: '/verifier', label: 'Dashboard', icon: LayoutDashboard },
      { href: '/verifier/requests', label: 'Pending Requests', icon: Inbox },
      { href: '/verifier/relationships', label: 'Relationship Requests', icon: Users },
    ],
  },
  {
    title: 'Issued',
    items: [
      { href: '/verifier/approved', label: 'Approved Credentials', icon: BadgeCheck },
      { href: '/verifier/revocations', label: 'Revocations', icon: Ban },
    ],
  },
  {
    title: 'Account',
    items: [
      { href: '/verifier/audit', label: 'Audit History', icon: ScrollText },
      { href: '/verifier/settings', label: 'Settings', icon: Settings },
    ],
  },
];

export default function VerifierLayout({ children }: { children: React.ReactNode }) {
  return (
    <PortalGuard allow={['verifier']}>
      <PortalShell portalName="Verifier Portal" portalTagline="Review & issue proofs" accent="violet" groups={groups}>
        {children}
      </PortalShell>
    </PortalGuard>
  );
}
