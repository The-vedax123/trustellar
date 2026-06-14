'use client';

import { useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { api, FullRiskCheckResponse } from '@/lib/api';
import { PageHeader } from '@/components/portal/PortalShell';
import { Card, Badge } from '@/components/ui';
import { INTENT_TYPES, getRiskColor, truncateWallet, credentialLabel } from '@/lib/constants';
import {
  ArrowLeftRight, ShieldCheck, CheckCircle, XCircle, ShieldAlert, ArrowDownLeft, ArrowUpRight,
} from 'lucide-react';

const history = [
  { id: 't1', dir: 'out', intent: 'business_payment', counterparty: 'GBUSINESS7MERCHANT7WALLET7ADDR', amount: '1,200 XLM', risk: 'low', date: 'Jun 12, 2026' },
  { id: 't2', dir: 'in', intent: 'salary_payment', counterparty: 'GEMPLOYER7PAYROLL7WALLET7ADDR', amount: '3,500 XLM', risk: 'low', date: 'Jun 1, 2026' },
  { id: 't3', dir: 'out', intent: 'donation', counterparty: 'GNGO7CHARITY7WALLET7ADDRESS7XX', amount: '250 XLM', risk: 'low', date: 'May 28, 2026' },
  { id: 't4', dir: 'out', intent: 'marketplace_purchase', counterparty: 'GUNKNOWN7SELLER7WALLET7ADDRXXX', amount: '90 XLM', risk: 'medium', date: 'May 20, 2026' },
];

export default function TransactionsPage() {
  const { user } = useAuth();
  const [receiver, setReceiver] = useState('');
  const [intentType, setIntentType] = useState(INTENT_TYPES[1].value as string);
  const [amount, setAmount] = useState('');
  const [result, setResult] = useState<FullRiskCheckResponse | null>(null);
  const [loading, setLoading] = useState(false);

  async function runCheck() {
    if (!receiver || !user) return;
    setLoading(true);
    setResult(null);
    try {
      setResult(await api.fullRiskCheck({ sender_wallet: user.wallet_address, receiver_wallet: receiver.trim(), intent_type: intentType, amount: amount || undefined }));
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <PageHeader eyebrow="Transactions" title="Transactions" subtitle="Run a pre-transaction risk check before sending funds, and review your recent verified payments." />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card title="Pre-Transaction Risk Check" description="Verify sender, receiver, and intent before funds move">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[rgb(var(--muted-foreground))]">Intent</label>
                <select value={intentType} onChange={(e) => setIntentType(e.target.value)} className="input">
                  {INTENT_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[rgb(var(--muted-foreground))]">Amount</label>
                <input value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="1000 XLM" className="input" />
              </div>
            </div>
            <label className="mb-1.5 mt-4 block text-xs font-medium text-[rgb(var(--muted-foreground))]">Receiver wallet</label>
            <input value={receiver} onChange={(e) => setReceiver(e.target.value)} placeholder="G..." className="input font-mono" />
            <button onClick={runCheck} disabled={!receiver || loading} className="btn-primary mt-4 w-full">
              {loading ? <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" /> : <><ShieldCheck className="h-4 w-4" /> Run Risk Check</>}
            </button>
          </Card>

          {result && (
            <div className={`animate-slide-up rounded-2xl border p-6 ${result.proceed_recommended ? 'border-emerald-500/30 bg-emerald-500/5' : 'border-red-500/30 bg-red-500/5'}`}>
              <div className="flex items-center gap-3">
                {result.proceed_recommended ? <CheckCircle className="h-8 w-8 text-emerald-500" /> : <XCircle className="h-8 w-8 text-red-500" />}
                <div>
                  <p className="text-lg font-bold">{result.proceed_recommended ? 'Safe to Proceed' : 'Caution Advised'}</p>
                  <p className="text-sm text-[rgb(var(--muted-foreground))]">{result.ai_explanation}</p>
                </div>
              </div>
              <span className={`mt-4 inline-block rounded-full px-3 py-1 text-xs font-medium ${getRiskColor(result.overall_risk)}`}>{result.overall_risk.toUpperCase()} RISK</span>
              {result.warnings.length > 0 && (
                <ul className="mt-4 space-y-1 text-sm text-[rgb(var(--muted-foreground))]">
                  {result.warnings.map((w, i) => <li key={i} className="flex items-start gap-2"><ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" /> {w}</li>)}
                </ul>
              )}
            </div>
          )}
        </div>

        <Card title="How risk is scored">
          <ul className="space-y-3 text-sm text-[rgb(var(--muted-foreground))]">
            <li className="flex items-start gap-2"><span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-emerald-500" /> <span><span className="font-medium text-[rgb(var(--foreground))]">Verification depth</span> — more verified credentials lowers risk.</span></li>
            <li className="flex items-start gap-2"><span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-amber-500" /> <span><span className="font-medium text-[rgb(var(--foreground))]">Intent match</span> — missing required credentials raises risk.</span></li>
            <li className="flex items-start gap-2"><span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-red-500" /> <span><span className="font-medium text-[rgb(var(--foreground))]">Reputation signals</span> — flagged wallets are escalated.</span></li>
          </ul>
        </Card>
      </div>

      <Card className="mt-8" title="Recent Transactions" description="Your verified payment history">
        <div className="space-y-2.5">
          {history.map((t) => (
            <div key={t.id} className="flex items-center justify-between rounded-xl border border-[rgb(var(--border))] p-3.5">
              <div className="flex items-center gap-3">
                <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${t.dir === 'in' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-stellar-500/10 text-stellar-500'}`}>
                  {t.dir === 'in' ? <ArrowDownLeft className="h-5 w-5" /> : <ArrowUpRight className="h-5 w-5" />}
                </div>
                <div>
                  <p className="text-sm font-medium">{credentialLabel(t.intent)}</p>
                  <p className="font-mono text-xs text-[rgb(var(--muted-foreground))]">{truncateWallet(t.counterparty)} · {t.date}</p>
                </div>
              </div>
              <div className="text-right">
                <p className={`text-sm font-semibold ${t.dir === 'in' ? 'text-emerald-500' : ''}`}>{t.dir === 'in' ? '+' : '−'}{t.amount}</p>
                <Badge variant={t.risk === 'low' ? 'success' : 'warning'}>{t.risk} risk</Badge>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
