import Link from 'next/link';
import { HeroVisual } from '@/components/HeroVisual';
import {
  Lock, Eye, Fingerprint, Link2, Brain, BadgeCheck, Building2,
  ArrowRight, CheckCircle, Globe, Code, Zap, Wallet, Target,
  ShieldCheck, KeyRound, ServerOff, ScrollText, Send,
} from 'lucide-react';

const stats = [
  { value: '6', label: 'Credential Types' },
  { value: '4', label: 'Soroban Contracts' },
  { value: '100%', label: 'Off-chain Privacy' },
  { value: '<400ms', label: 'Verification Time' },
];

const howItWorks = [
  { step: '01', icon: Wallet, title: 'Connect Stellar Wallet', desc: 'Authenticate with Freighter. No passwords, no custody of your keys.' },
  { step: '02', icon: Fingerprint, title: 'Create Trustellar Identity', desc: 'Establish your on-chain identity anchored to your wallet.' },
  { step: '03', icon: ScrollText, title: 'Request Credentials', desc: 'Apply for proofs. Your documents stay encrypted and off-chain.' },
  { step: '04', icon: BadgeCheck, title: 'Verifier Reviews', desc: 'An approved verifier validates and issues a proof hash on Soroban.' },
  { step: '05', icon: Send, title: 'Use Proofs Across Stellar', desc: 'Carry portable trust into payments, lookups, and intent checks.' },
];

const features = [
  { icon: Fingerprint, title: 'Proof of Humanity', desc: 'Confirm a wallet belongs to a unique, real person without exposing identity documents.' },
  { icon: BadgeCheck, title: 'Proof of KYC', desc: 'Reusable KYC attestation issued once and recognized everywhere.' },
  { icon: Building2, title: 'Proof of Business', desc: 'Verify legitimate registered businesses, merchants, and institutions.' },
  { icon: Link2, title: 'Proof of Relationship', desc: 'Prove parent-child, employer-employee, or supplier links privately.' },
  { icon: Target, title: 'Intent Verification', desc: 'Ensure both parties hold the credentials a transaction purpose requires.' },
  { icon: Brain, title: 'Risk Intelligence', desc: 'AI-ready risk scoring detects suspicious wallets and patterns.' },
];

export default function LandingPage() {
  return (
    <div className="overflow-hidden">
      {/* Hero */}
      <section className="relative">
        <div className="pointer-events-none absolute inset-0 bg-grid-pattern bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[600px] bg-radial-glow" />
        <div className="section relative grid items-center gap-12 py-20 lg:grid-cols-2 lg:py-28">
          <div className="animate-slide-up">
            <div className="eyebrow"><Zap className="h-3.5 w-3.5" /> Built natively on Stellar &amp; Soroban</div>
            <h1 className="mt-6 text-5xl font-extrabold leading-[1.05] tracking-tight text-balance sm:text-6xl lg:text-7xl">
              Verify Everything.
              <span className="mt-2 block gradient-text">Reveal Nothing.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg text-[rgb(var(--muted-foreground))]">
              Trustellar helps Stellar users prove identity, credentials, relationships, and transaction
              intent — without exposing private data on-chain.
            </p>
            <div className="mt-9 flex flex-col gap-4 sm:flex-row">
              <Link href="/login" className="btn-primary text-base">
                Connect Wallet <ArrowRight className="h-5 w-5" />
              </Link>
              <Link href="/wallet-lookup" className="btn-secondary text-base">
                <Eye className="h-5 w-5" /> Try Wallet Lookup
              </Link>
            </div>
            <div className="mt-12 grid grid-cols-2 gap-6 sm:grid-cols-4">
              {stats.map((s) => (
                <div key={s.label}>
                  <p className="text-2xl font-bold tracking-tight gradient-text">{s.value}</p>
                  <p className="mt-1 text-xs text-[rgb(var(--muted-foreground))]">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="animate-fade-in"><HeroVisual /></div>
        </div>
      </section>

      {/* Trust bar */}
      <section className="border-y border-[rgb(var(--border))] bg-[rgb(var(--card))]/50">
        <div className="section flex flex-wrap items-center justify-center gap-x-10 gap-y-4 py-6 text-sm font-medium text-[rgb(var(--muted-foreground))]">
          <span className="flex items-center gap-2"><Lock className="h-4 w-4 text-stellar-500" /> Zero on-chain PII</span>
          <span className="flex items-center gap-2"><ServerOff className="h-4 w-4 text-stellar-500" /> Off-chain document storage</span>
          <span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-stellar-500" /> Soroban-anchored proofs</span>
          <span className="flex items-center gap-2"><Brain className="h-4 w-4 text-stellar-500" /> AI fraud intelligence</span>
        </div>
      </section>

      {/* How it works */}
      <section className="py-24">
        <div className="section">
          <div className="mx-auto max-w-2xl text-center">
            <div className="eyebrow">How It Works</div>
            <h2 className="mt-5 text-4xl font-bold tracking-tight">From wallet to verified trust</h2>
            <p className="mt-4 text-[rgb(var(--muted-foreground))]">Five steps to a portable, privacy-preserving identity.</p>
          </div>
          <div className="mt-14 grid gap-6 md:grid-cols-3 lg:grid-cols-5">
            {howItWorks.map((item) => (
              <div key={item.step} className="card-glow text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-stellar-500/10 text-stellar-500">
                  <item.icon className="h-6 w-6" />
                </div>
                <span className="mt-4 block text-xs font-bold tracking-widest text-stellar-500">{item.step}</span>
                <h3 className="mt-1 font-semibold">{item.title}</h3>
                <p className="mt-2 text-xs text-[rgb(var(--muted-foreground))]">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Core features */}
      <section className="border-y border-[rgb(var(--border))] bg-[rgb(var(--card))]/40 py-24">
        <div className="section">
          <div className="mx-auto max-w-2xl text-center">
            <div className="eyebrow">Protocol Features</div>
            <h2 className="mt-5 text-4xl font-bold tracking-tight">Everything needed to verify trust</h2>
          </div>
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <div key={feature.title} className="card-glow">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-stellar-500/20 to-stellar-500/0 text-stellar-500">
                  <feature.icon className="h-6 w-6" />
                </div>
                <h3 className="mt-5 text-lg font-semibold">{feature.title}</h3>
                <p className="mt-2 text-sm text-[rgb(var(--muted-foreground))]">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stellar + Soroban */}
      <section className="py-24">
        <div className="section grid items-center gap-14 lg:grid-cols-2">
          <div>
            <div className="eyebrow">Stellar Native</div>
            <h2 className="mt-5 text-4xl font-bold tracking-tight">Built for Stellar, powered by Soroban</h2>
            <p className="mt-4 text-[rgb(var(--muted-foreground))]">
              Verification logic runs in four dedicated Soroban smart contracts. Only proof hashes are
              written on-chain; sensitive documents never leave private storage.
            </p>
            <ul className="mt-8 space-y-3">
              {[
                'Freighter wallet authentication with Ed25519 signatures',
                'On-chain proof hashes, off-chain encrypted documents',
                'Horizon and Soroban RPC integration',
                'Public, queryable verification status for any wallet',
              ].map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm">
                  <CheckCircle className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500" /> {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="relative overflow-hidden rounded-3xl border border-stellar-400/30 bg-gradient-to-br from-stellar-700 via-stellar-800 to-navy-900 p-8 text-white shadow-glow-lg">
            <div className="absolute inset-0 bg-grid-pattern bg-[size:28px_28px] opacity-20" />
            <div className="relative">
              <Globe className="h-12 w-12 text-stellar-200" />
              <h3 className="mt-5 text-2xl font-bold">Soroban Smart Contracts</h3>
              <div className="mt-6 space-y-3">
                {['IdentityRegistryContract', 'CredentialRegistryContract', 'RelationshipProofContract', 'IntentVerificationContract'].map((c) => (
                  <div key={c} className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3 font-mono text-sm backdrop-blur">
                    <Zap className="h-4 w-4 text-stellar-200" /> {c}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Developer API */}
      <section className="border-y border-[rgb(var(--border))] bg-[rgb(var(--card))]/40 py-24">
        <div className="section grid items-center gap-14 lg:grid-cols-2">
          <div className="overflow-hidden rounded-2xl border border-[rgb(var(--border))] bg-navy-950 shadow-glow">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
              <div className="flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-full bg-red-400/80" />
                <span className="h-3 w-3 rounded-full bg-amber-400/80" />
                <span className="h-3 w-3 rounded-full bg-emerald-400/80" />
              </div>
              <span className="font-mono text-xs text-slate-400">trustellar.ts</span>
            </div>
            <pre className="overflow-x-auto p-5 font-mono text-xs leading-relaxed text-slate-200">
{`import { Trustellar } from '@trustellar/sdk';

const client = new Trustellar({ apiKey: process.env.TRUSTELLAR_KEY });

const status = await client.wallet.status(receiverAddress);

if (status.trustellar_badge && status.risk_level === 'low') {
  await submitStellarPayment();
}`}
            </pre>
          </div>
          <div>
            <div className="eyebrow">Developer API</div>
            <h2 className="mt-5 text-4xl font-bold tracking-tight">Integrate trust in minutes</h2>
            <p className="mt-4 text-[rgb(var(--muted-foreground))]">
              A clean REST API and TypeScript SDK let any Stellar app verify wallets, check intent, and
              assess risk — without ever touching private user data.
            </p>
            <Link href="/developers" className="btn-primary mt-7">
              <Code className="h-5 w-5" /> Explore the Developer Portal <ArrowRight className="h-5 w-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24">
        <div className="section">
          <div className="relative overflow-hidden rounded-3xl border border-stellar-400/30 bg-gradient-to-br from-stellar-600 via-stellar-700 to-navy-900 px-8 py-16 text-center shadow-glow-lg sm:px-16">
            <div className="absolute inset-0 bg-grid-pattern bg-[size:32px_32px] opacity-20" />
            <div className="pointer-events-none absolute -left-20 -top-20 h-64 w-64 animate-pulse-glow rounded-full bg-white/10 blur-3xl" />
            <div className="relative">
              <h2 className="text-4xl font-bold tracking-tight text-white">Start verifying trust on Stellar</h2>
              <p className="mx-auto mt-4 max-w-xl text-stellar-100/90">
                Connect your wallet and build a portable, privacy-preserving verified identity for the
                entire Stellar ecosystem.
              </p>
              <div className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row">
                <Link href="/login" className="inline-flex items-center gap-2 rounded-xl bg-white px-8 py-3.5 text-sm font-semibold text-stellar-700 shadow-lg transition-all hover:bg-stellar-50">
                  Connect Wallet <ArrowRight className="h-5 w-5" />
                </Link>
                <Link href="/docs" className="inline-flex items-center gap-2 rounded-xl border border-white/30 px-8 py-3.5 text-sm font-semibold text-white transition-all hover:bg-white/10">
                  Read the Docs
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
