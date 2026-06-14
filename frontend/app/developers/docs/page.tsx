import { Card, Badge, CodeBlock } from '@/components/ui';
import { API_URL } from '@/lib/constants';
import { Webhook, ShieldCheck, Gauge } from 'lucide-react';

const endpoints = [
  { method: 'GET', path: '/api/wallet/:address/status', desc: 'Public verification status for a wallet', auth: false },
  { method: 'GET', path: '/api/wallet/:address/credentials', desc: 'List verified credentials for a wallet', auth: false },
  { method: 'POST', path: '/api/intent/check', desc: 'Check if a transaction intent is allowed', auth: true },
  { method: 'POST', path: '/api/relationship/check', desc: 'Verify a relationship between two wallets', auth: false },
  { method: 'GET', path: '/api/risk/:wallet', desc: 'AI-powered risk assessment for a wallet', auth: false },
  { method: 'POST', path: '/api/verify/proof', desc: 'Verify a proof hash against a wallet', auth: false },
  { method: 'GET', path: '/api/intent/rules', desc: 'List all intent verification rules', auth: false },
];

export default function DeveloperDocs() {
  return (
    <div className="space-y-8">
      <div>
        <div className="eyebrow"><Webhook className="h-3.5 w-3.5" /> API Reference</div>
        <h1 className="mt-4 text-3xl font-bold tracking-tight">REST API</h1>
        <p className="mt-1.5 text-sm text-[rgb(var(--muted-foreground))]">
          All requests are HTTPS. Public endpoints need no auth; protected endpoints accept a JWT or API key.
        </p>
      </div>

      <Card title="Base URL">
        <code className="block rounded-xl bg-[rgb(var(--muted))] p-3 font-mono text-sm">{API_URL}</code>
      </Card>

      <Card title="Endpoints">
        <div className="space-y-2.5">
          {endpoints.map((ep) => (
            <div key={ep.path} className="flex flex-wrap items-center gap-3 rounded-xl border border-[rgb(var(--border))] p-3.5">
              <span className={`rounded-md px-2 py-0.5 font-mono text-xs font-bold ${ep.method === 'GET' ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : 'bg-stellar-500/10 text-stellar-600 dark:text-stellar-400'}`}>{ep.method}</span>
              <code className="font-mono text-sm">{ep.path}</code>
              {ep.auth && <Badge variant="warning">Auth</Badge>}
              <span className="ml-auto hidden text-xs text-[rgb(var(--muted-foreground))] sm:block">{ep.desc}</span>
            </div>
          ))}
        </div>
      </Card>

      <Card title="Example: Wallet Status">
        <CodeBlock filename="cURL" code={`curl ${API_URL}/api/wallet/GXXXX...XXXX/status

# Response
{
  "success": true,
  "data": {
    "wallet_address": "GXXXX...XXXX",
    "is_registered": true,
    "verified_count": 3,
    "risk_level": "low",
    "risk_score": 12,
    "trustellar_badge": true,
    "verified_credentials": [ ... ]
  }
}`} />
      </Card>

      <Card title="Example: Intent Check">
        <CodeBlock filename="cURL" code={`curl -X POST ${API_URL}/api/intent/check \\
  -H "Authorization: Bearer <token>" \\
  -H "Content-Type: application/json" \\
  -d '{
    "receiver_wallet": "GXXXX...XXXX",
    "intent_type": "business_payment",
    "amount": "1000"
  }'`} />
      </Card>

      <div className="grid gap-6 sm:grid-cols-2">
        <Card title="Authentication">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-stellar-500" />
            <p className="text-sm text-[rgb(var(--muted-foreground))]">
              Pass a bearer token in the <code className="font-mono">Authorization</code> header. Tokens
              come from wallet-signature login (JWT) or a server-side API key.
            </p>
          </div>
        </Card>
        <Card title="Rate Limits">
          <div className="flex items-start gap-3">
            <Gauge className="mt-0.5 h-5 w-5 shrink-0 text-stellar-500" />
            <div className="text-sm text-[rgb(var(--muted-foreground))]">
              <p>Free tier: <span className="font-semibold text-[rgb(var(--foreground))]">60 req/min</span></p>
              <p>Pro tier: <span className="font-semibold text-[rgb(var(--foreground))]">600 req/min</span></p>
              <p className="mt-1">Exceeding limits returns <code className="font-mono">429 Too Many Requests</code>.</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
