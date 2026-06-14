import Link from 'next/link';
import {
  BookOpen, Fingerprint, BadgeCheck, Link2, Target, Brain, ShieldCheck,
  ArrowRight, Wallet, ScrollText, Lock, Code, HelpCircle,
} from 'lucide-react';

const concepts = [
  { icon: Fingerprint, title: 'Trustellar Identity', desc: 'A wallet-anchored identity that holds your credentials and proofs. Created once, used everywhere.' },
  { icon: BadgeCheck, title: 'Credentials', desc: 'Verifier-issued attestations (Humanity, KYC, Business, and more) stored as on-chain proof hashes.' },
  { icon: Link2, title: 'Relationship Proofs', desc: 'Cryptographic links between two wallets (employer-employee, supplier, family) without exposing records.' },
  { icon: Target, title: 'Intent Verification', desc: 'A pre-transaction check that matches a payment purpose to the credentials it requires.' },
  { icon: Brain, title: 'Risk Intelligence', desc: 'Rule-based, AI-ready scoring that flags suspicious wallets and explains why.' },
  { icon: Lock, title: 'Privacy Model', desc: 'Documents stay encrypted off-chain. Only SHA-256 proof hashes are written to Soroban.' },
];

const faqs = [
  { q: 'Does Trustellar store my documents on-chain?', a: 'No. Only a cryptographic proof hash is written to Soroban. Your documents remain encrypted off-chain and are never published.' },
  { q: 'Do I need to KYC with every app?', a: 'No. A credential issued once by an approved verifier is reusable across every Stellar app that reads Trustellar.' },
  { q: 'How is my wallet authenticated?', a: 'You sign a one-time message with Freighter using Ed25519. Your private key never leaves your wallet.' },
  { q: 'Who can see my credentials?', a: 'Only your public verification status and proof hashes are visible via Wallet Lookup. The underlying data stays private.' },
];

export default function DocsPage() {
  return (
    <div className="section py-14">
      <div className="mx-auto max-w-4xl space-y-12">
        <div>
          <div className="eyebrow"><BookOpen className="h-3.5 w-3.5" /> Documentation</div>
          <h1 className="mt-5 text-4xl font-bold tracking-tight">Understanding Trustellar</h1>
          <p className="mt-3 max-w-2xl text-[rgb(var(--muted-foreground))]">
            Trustellar is a privacy-preserving identity, credential, relationship, and intent verification
            protocol for Stellar. This guide explains the core concepts and how they fit together.
          </p>
        </div>

        {/* Flow */}
        <section>
          <h2 className="text-2xl font-bold tracking-tight">The verification flow</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { icon: Wallet, t: 'Connect & create identity', d: 'Authenticate with Freighter and establish your Trustellar Identity.' },
              { icon: ScrollText, t: 'Request a credential', d: 'Submit documents privately to an approved verifier.' },
              { icon: BadgeCheck, t: 'Verifier reviews', d: 'The verifier validates and issues a proof hash on-chain.' },
              { icon: Target, t: 'Use intent checks', d: 'Match a transaction purpose to required credentials before sending.' },
              { icon: ShieldCheck, t: 'Carry portable trust', d: 'Your verified badge works across the Stellar ecosystem.' },
              { icon: Code, t: 'Integrate via API', d: 'Apps verify wallets and intent with a single API call.' },
            ].map((s) => (
              <div key={s.t} className="card">
                <s.icon className="h-7 w-7 text-stellar-500" />
                <h3 className="mt-4 font-semibold">{s.t}</h3>
                <p className="mt-1.5 text-sm text-[rgb(var(--muted-foreground))]">{s.d}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Concepts */}
        <section>
          <h2 className="text-2xl font-bold tracking-tight">Core concepts</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {concepts.map((c) => (
              <div key={c.title} className="card flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-stellar-500/10 text-stellar-500"><c.icon className="h-5 w-5" /></div>
                <div>
                  <h3 className="font-semibold">{c.title}</h3>
                  <p className="mt-1 text-sm text-[rgb(var(--muted-foreground))]">{c.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section>
          <h2 className="flex items-center gap-2 text-2xl font-bold tracking-tight"><HelpCircle className="h-6 w-6 text-stellar-500" /> FAQ</h2>
          <div className="mt-6 space-y-3">
            {faqs.map((f) => (
              <div key={f.q} className="card">
                <p className="font-semibold">{f.q}</p>
                <p className="mt-1.5 text-sm text-[rgb(var(--muted-foreground))]">{f.a}</p>
              </div>
            ))}
          </div>
        </section>

        <div className="rounded-2xl border border-stellar-400/30 bg-gradient-to-br from-stellar-500/10 to-transparent p-6">
          <h3 className="text-lg font-semibold">Ready to build?</h3>
          <p className="mt-1 text-sm text-[rgb(var(--muted-foreground))]">Explore the REST API, SDK, and Soroban contracts in the developer portal.</p>
          <Link href="/developers" className="btn-primary mt-4">Developer Portal <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </div>
    </div>
  );
}
