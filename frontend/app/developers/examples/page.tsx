import { Card, CodeBlock, Badge } from '@/components/ui';
import { Code2, Store, HeartHandshake, Network } from 'lucide-react';

const recipes = [
  {
    icon: Store, title: 'Marketplace checkout', tag: 'Commerce',
    desc: 'Block payments to unverified sellers.',
    code: `const seller = await client.wallet.status(sellerAddress);
if (!seller.trustellar_badge) {
  throw new Error('Seller is not a verified business');
}`,
  },
  {
    icon: HeartHandshake, title: 'Donation gateway', tag: 'NGO',
    desc: 'Only allow donations to verified charities.',
    code: `const intent = await client.intent.check({
  receiver_wallet: ngoAddress,
  intent_type: 'donation',
});
if (!intent.allowed) showWarning(intent.missing_credentials);`,
  },
  {
    icon: Network, title: 'Wallet onboarding gate', tag: 'Fintech',
    desc: 'Require Proof of Humanity before account creation.',
    code: `const creds = await client.wallet.credentials(userAddress);
const human = creds.some(c => c.credential_type === 'proof_of_humanity');
if (!human) redirect('/verify');`,
  },
];

export default function ExamplesPage() {
  return (
    <div className="space-y-8">
      <div>
        <div className="eyebrow"><Code2 className="h-3.5 w-3.5" /> Examples</div>
        <h1 className="mt-4 text-3xl font-bold tracking-tight">Integration Recipes</h1>
        <p className="mt-1.5 text-sm text-[rgb(var(--muted-foreground))]">Copy-paste patterns for common Stellar use cases.</p>
      </div>

      <div className="space-y-6">
        {recipes.map((r) => (
          <Card key={r.title}>
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-stellar-500/10 text-stellar-500"><r.icon className="h-5 w-5" /></div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold">{r.title}</h3>
                  <Badge variant="info">{r.tag}</Badge>
                </div>
                <p className="text-sm text-[rgb(var(--muted-foreground))]">{r.desc}</p>
              </div>
            </div>
            <CodeBlock filename="example.ts" code={r.code} />
          </Card>
        ))}
      </div>
    </div>
  );
}
