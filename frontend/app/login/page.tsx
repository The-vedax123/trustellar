'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { api, User } from '@/lib/api';
import { connectFreighter, signAuthMessage } from '@/services/wallet';
import { roleHome } from '@/lib/constants';
import {
  Fingerprint, Wallet, AlertCircle, Lock, ShieldCheck, Sparkles,
  User as UserIcon, BadgeCheck, Shield, Code, ArrowRight,
} from 'lucide-react';

const demoRoles = [
  { role: 'user', label: 'User', icon: UserIcon, desc: 'Identity & credentials' },
  { role: 'verifier', label: 'Verifier', icon: BadgeCheck, desc: 'Review & issue proofs' },
  { role: 'admin', label: 'Admin', icon: Shield, desc: 'Protocol operations' },
  { role: 'developer', label: 'Developer', icon: Code, desc: 'API & SDK tools' },
];

export default function LoginPage() {
  const { login, isAuthenticated, user } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (isAuthenticated && user) {
    router.push(roleHome(user.role));
    return null;
  }

  async function handleConnect() {
    setLoading(true);
    setError('');
    try {
      const address = await connectFreighter();
      const { nonce, message } = await api.requestNonce(address);
      const signature = await signAuthMessage(message);
      const { token, user: authUser } = await api.verifySignature(address, signature, nonce, message);
      login(token, authUser);
      router.push(roleHome(authUser.role));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setLoading(false);
    }
  }

  function handleDemoLogin(role: string) {
    const names: Record<string, string> = {
      user: 'Demo User', verifier: 'Demo Verifier', admin: 'Demo Admin', developer: 'Demo Developer',
    };
    const demoUser: User = {
      id: `demo-${role}`,
      wallet_address: `GDEMO7${role.toUpperCase()}7TRUSTELLAR7WALLET7ADDRESS7PREVIEW7MODE`,
      display_name: names[role],
      email: `${role}@trustellar.local`,
      role,
      is_active: true,
      is_suspended: false,
      created_at: new Date().toISOString(),
    };
    login('demo-token', demoUser);
    router.push(roleHome(role));
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center px-4 py-12">
      <Link href="/" className="absolute left-6 top-6 flex items-center gap-2.5">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-stellar-500 to-stellar-700 shadow-glow">
          <Fingerprint className="h-5 w-5 text-white" />
        </div>
        <span className="text-lg font-bold tracking-tight">Trustellar</span>
      </Link>

      <div className="pointer-events-none absolute inset-0 bg-grid-pattern bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[500px] bg-radial-glow" />

      <div className="relative grid w-full max-w-4xl items-center gap-10 lg:grid-cols-2">
        <div className="hidden animate-slide-up lg:block">
          <div className="eyebrow"><Sparkles className="h-3.5 w-3.5" /> Secure wallet login</div>
          <h1 className="mt-6 text-4xl font-extrabold leading-tight tracking-tight">
            Your portable
            <span className="block gradient-text">verified identity</span>
          </h1>
          <p className="mt-4 max-w-sm text-[rgb(var(--muted-foreground))]">
            Authenticate with your Stellar wallet to enter your portal. Trustellar routes you to the
            right experience based on your role.
          </p>
          <ul className="mt-8 space-y-3">
            {[
              { icon: Lock, text: 'Passwordless wallet-signature login' },
              { icon: ShieldCheck, text: 'Private keys never leave Freighter' },
              { icon: Fingerprint, text: 'Role-based access to each portal' },
            ].map((item) => (
              <li key={item.text} className="flex items-center gap-3 text-sm">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-stellar-500/10 text-stellar-500">
                  <item.icon className="h-4 w-4" />
                </span>
                {item.text}
              </li>
            ))}
          </ul>
        </div>

        <div className="animate-slide-up">
          <div className="card-glow">
            <div className="flex flex-col items-center text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-stellar-500 to-stellar-700 shadow-glow">
                <Fingerprint className="h-8 w-8 text-white" />
              </div>
              <h2 className="mt-6 text-2xl font-bold tracking-tight">Welcome to Trustellar</h2>
              <p className="mt-2 text-sm text-[rgb(var(--muted-foreground))]">Connect your Stellar wallet to continue.</p>
            </div>

            {error && (
              <div className="mt-5 flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/5 p-3 text-sm text-red-600 dark:text-red-400">
                <AlertCircle className="h-4 w-4 shrink-0" /> {error}
              </div>
            )}

            <button onClick={handleConnect} disabled={loading} className="btn-primary mt-7 w-full">
              {loading ? (
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
              ) : (
                <><Wallet className="h-5 w-5" /> Connect Freighter Wallet</>
              )}
            </button>

            <div className="mt-6">
              <div className="flex items-center gap-3">
                <span className="h-px flex-1 bg-[rgb(var(--border))]" />
                <span className="text-xs text-[rgb(var(--muted-foreground))]">or explore a demo portal</span>
                <span className="h-px flex-1 bg-[rgb(var(--border))]" />
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2.5">
                {demoRoles.map((r) => (
                  <button
                    key={r.role}
                    onClick={() => handleDemoLogin(r.role)}
                    disabled={loading}
                    className="group flex flex-col items-start gap-1 rounded-xl border border-[rgb(var(--border))] p-3 text-left transition hover:border-stellar-400 hover:bg-[rgb(var(--muted))]"
                  >
                    <span className="flex w-full items-center justify-between">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-stellar-500/10 text-stellar-500">
                        <r.icon className="h-4 w-4" />
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 text-[rgb(var(--muted-foreground))] transition group-hover:translate-x-0.5 group-hover:text-stellar-500" />
                    </span>
                    <span className="text-sm font-semibold">{r.label}</span>
                    <span className="text-[11px] text-[rgb(var(--muted-foreground))]">{r.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            <p className="mt-6 text-center text-xs text-[rgb(var(--muted-foreground))]">
              Demo mode uses local mock data and requires no backend. Each role opens a different portal.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
