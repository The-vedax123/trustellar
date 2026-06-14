'use client';

import { ReactNode, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { roleHome, roleLabel } from '@/lib/constants';
import { LoadingSpinner } from '@/components/ui';
import { ShieldAlert, ArrowRight, Fingerprint } from 'lucide-react';

interface PortalGuardProps {
  allow: string[];
  children: ReactNode;
}

export function PortalGuard({ allow, children }: PortalGuardProps) {
  const { isAuthenticated, isLoading, user } = useAuth();
  const router = useRouter();

  const allowed = isAuthenticated && user && allow.includes(user.role);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace('/login');
    }
  }, [isLoading, isAuthenticated, router]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!allowed) {
    const home = roleHome(user.role);
    return (
      <div className="flex min-h-screen items-center justify-center px-4">
        <div className="w-full max-w-md animate-slide-up text-center">
          <div className="card-glow">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-500/10 text-red-500">
              <ShieldAlert className="h-7 w-7" />
            </div>
            <h1 className="mt-6 text-2xl font-bold tracking-tight">Access Restricted</h1>
            <p className="mt-2 text-sm text-[rgb(var(--muted-foreground))]">
              This area is not available for the <span className="font-semibold text-[rgb(var(--foreground))]">{roleLabel(user.role)}</span> role.
              Trustellar uses role-based access control to keep each portal focused and secure.
            </p>
            <Link href={home} className="btn-primary mt-7 w-full">
              <Fingerprint className="h-4 w-4" /> Go to your {roleLabel(user.role)} portal <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/" className="btn-ghost mt-2 w-full">Back to home</Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
