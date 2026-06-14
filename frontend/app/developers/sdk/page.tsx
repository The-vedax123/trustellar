import { Card, CodeBlock } from '@/components/ui';
import { Terminal } from 'lucide-react';

export default function SdkPage() {
  return (
    <div className="space-y-8">
      <div>
        <div className="eyebrow"><Terminal className="h-3.5 w-3.5" /> SDK</div>
        <h1 className="mt-4 text-3xl font-bold tracking-tight">TypeScript SDK</h1>
        <p className="mt-1.5 text-sm text-[rgb(var(--muted-foreground))]">A type-safe client for Node.js and the browser.</p>
      </div>

      <Card title="Install">
        <CodeBlock filename="terminal" code={`npm install @trustellar/sdk`} />
      </Card>

      <Card title="Initialize">
        <CodeBlock filename="client.ts" code={`import { Trustellar } from '@trustellar/sdk';

export const client = new Trustellar({
  apiKey: process.env.TRUSTELLAR_KEY,
  network: 'testnet', // or 'mainnet'
});`} />
      </Card>

      <Card title="Verify before paying">
        <CodeBlock filename="verify.ts" code={`const status = await client.wallet.status(receiverAddress);

const intent = await client.intent.check({
  receiver_wallet: receiverAddress,
  intent_type: 'business_payment',
  amount: '1000',
});

if (status.trustellar_badge && intent.allowed) {
  await submitStellarPayment();
} else {
  console.warn('Blocked:', intent.missing_credentials);
}`} />
      </Card>

      <Card title="Risk assessment">
        <CodeBlock filename="risk.ts" code={`const risk = await client.risk.assess(walletAddress);

if (risk.risk_level === 'high' || risk.risk_level === 'critical') {
  return reject(risk.explanation);
}`} />
      </Card>
    </div>
  );
}
