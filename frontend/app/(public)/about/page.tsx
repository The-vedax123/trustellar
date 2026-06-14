import Link from 'next/link';
import {
  Lock, Eye, Globe, Users, ShieldCheck, Sparkles, ArrowRight, Target,
} from 'lucide-react';

const values = [
  { icon: Lock, title: 'Privacy First', desc: 'Sensitive data never goes on-chain. Proof hashes only, documents stay encrypted off-chain.' },
  { icon: Eye, title: 'Selective Disclosure', desc: 'Reveal only the proof a counterparty needs — nothing more.' },
  { icon: Globe, title: 'Stellar Native', desc: 'Engineered from the ground up for Stellar and Soroban, not bolted on.' },
  { icon: Users, title: 'Reusable Trust', desc: 'Verify once, use everywhere. No more repeating KYC for every app.' },
];

const metrics = [
  { value: '6', label: 'Credential types' },
  { value: '4', label: 'Soroban contracts' },
  { value: '5', label: 'Relationship types' },
  { value: '8', label: 'Intent categories' },
];

export default function AboutPage() {
  return (
    <div className="section py-14">
      <div className="mx-auto max-w-4xl space-y-14">
        <div className="text-center">
          <div className="eyebrow mx-auto"><Sparkles className="h-3.5 w-3.5" /> About Trustellar</div>
          <h1 className="mt-5 text-4xl font-bold tracking-tight">A trust layer for the Stellar economy</h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-[rgb(var(--muted-foreground))]">
            Trustellar helps Stellar users, businesses, and applications verify identity, credentials,
            relationships, and transaction intent — without exposing private data.
          </p>
        </div>

        <div className="relative overflow-hidden rounded-3xl border border-stellar-400/30 bg-gradient-to-br from-stellar-700 to-navy-900 p-8 text-white shadow-glow-lg">
          <div className="absolute inset-0 bg-grid-pattern bg-[size:28px_28px] opacity-20" />
          <div className="relative grid gap-8 sm:grid-cols-2">
            <div>
              <Target className="h-8 w-8 text-stellar-200" />
              <h2 className="mt-4 text-2xl font-bold">Our mission</h2>
              <p className="mt-2 text-sm text-stellar-100/85">
                Open networks made payments borderless, but trust was left behind. We believe verification
                should be private, portable, and user-owned — so anyone can prove who they are and what
                they intend, while revealing nothing they shouldn&apos;t.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {metrics.map((m) => (
                <div key={m.label} className="rounded-2xl border border-white/15 bg-white/5 p-4 backdrop-blur">
                  <p className="text-3xl font-bold">{m.value}</p>
                  <p className="mt-1 text-xs text-stellar-100/80">{m.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <section>
          <h2 className="text-2xl font-bold tracking-tight">What we stand for</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {values.map((v) => (
              <div key={v.title} className="card flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-stellar-500/10 text-stellar-500"><v.icon className="h-5 w-5" /></div>
                <div>
                  <h3 className="font-semibold">{v.title}</h3>
                  <p className="mt-1 text-sm text-[rgb(var(--muted-foreground))]">{v.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="rounded-2xl border border-stellar-400/30 bg-gradient-to-br from-stellar-500/10 to-transparent p-6 text-center">
          <ShieldCheck className="mx-auto h-8 w-8 text-stellar-500" />
          <h3 className="mt-4 text-lg font-semibold">Join the trust layer</h3>
          <p className="mx-auto mt-1 max-w-md text-sm text-[rgb(var(--muted-foreground))]">Connect your wallet to create your Trustellar identity and start building verifiable trust.</p>
          <Link href="/login" className="btn-primary mt-5">Connect Wallet <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </div>
    </div>
  );
}
