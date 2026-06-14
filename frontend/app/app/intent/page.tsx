'use client';

import { useEffect, useState } from 'react';
import { api, IntentCheckResponse, IntentRule } from '@/lib/api';
import { PageHeader } from '@/components/portal/PortalShell';
import { Card, Badge, LoadingSpinner } from '@/components/ui';
import { INTENT_TYPES, credentialLabel, truncateWallet, getRiskColor } from '@/lib/constants';
import {
  Target, CheckCircle, XCircle, ShieldAlert, ArrowRight, Send, Inbox,
} from 'lucide-react';

export default function IntentPage() {
  const [receiver, setReceiver] = useState('');
  const [intentType, setIntentType] = useState(INTENT_TYPES[1].value as string);
  const [amount, setAmount] = useState('');
  const [result, setResult] = useState<IntentCheckResponse | null>(null);
  const [rules, setRules] = useState<IntentRule[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.getIntentRules().then(setRules).catch(console.error);
  }, []);

  async function handleCheck() {
    if (!receiver) return;
    setLoading(true);
    setResult(null);
    try {
      setResult(await api.checkIntent({ receiver_wallet: receiver.trim(), intent_type: intentType, amount: amount || undefined }));
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  const activeRule = rules.find((r) => r.intent_type === intentType);

  return (
    <div>
      <PageHeader eyebrow="Intent Verification" title="Intent Verification" subtitle="Check whether a transaction purpose is allowed before funds move. We confirm both parties hold the required credentials." />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card title="Check a transaction intent">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[rgb(var(--muted-foreground))]">Intent type</label>
                <select value={intentType} onChange={(e) => setIntentType(e.target.value)} className="input">
                  {INTENT_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[rgb(var(--muted-foreground))]">Amount (optional)</label>
                <input value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="1000 XLM" className="input" />
              </div>
            </div>
            <label className="mb-1.5 mt-4 block text-xs font-medium text-[rgb(var(--muted-foreground))]">Receiver wallet</label>
            <input value={receiver} onChange={(e) => setReceiver(e.target.value)} placeholder="G..." className="input font-mono" />
            <button onClick={handleCheck} disabled={!receiver || loading} className="btn-primary mt-4 w-full">
              {loading ? <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" /> : <><Target className="h-4 w-4" /> Verify Intent</>}
            </button>
          </Card>

          {result && (
            <div className="space-y-6 animate-slide-up">
              <div className={`rounded-2xl border p-6 ${result.allowed ? 'border-emerald-500/30 bg-emerald-500/5' : 'border-red-500/30 bg-red-500/5'}`}>
                <div className="flex items-center gap-3">
                  {result.allowed ? <CheckCircle className="h-8 w-8 text-emerald-500" /> : <XCircle className="h-8 w-8 text-red-500" />}
                  <div>
                    <p className="text-lg font-bold">{result.allowed ? 'Transaction Allowed' : 'Transaction Blocked'}</p>
                    <p className="text-sm text-[rgb(var(--muted-foreground))]">{result.ai_explanation}</p>
                  </div>
                </div>
                <span className={`mt-4 inline-block rounded-full px-3 py-1 text-xs font-medium ${getRiskColor(result.risk_level)}`}>{result.risk_level.toUpperCase()} RISK</span>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Card title="Required Credentials">
                  {result.required_credentials.length === 0 ? (
                    <p className="text-sm text-[rgb(var(--muted-foreground))]">No specific credentials required.</p>
                  ) : (
                    <div className="space-y-2">
                      {result.required_credentials.map((c) => {
                        const missing = result.missing_credentials.includes(c);
                        return (
                          <div key={c} className="flex items-center justify-between rounded-lg border border-[rgb(var(--border))] px-3 py-2 text-sm">
                            {credentialLabel(c)}
                            {missing ? <XCircle className="h-4 w-4 text-red-500" /> : <CheckCircle className="h-4 w-4 text-emerald-500" />}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </Card>
                <Card title="Counterparties">
                  <div className="space-y-3 text-sm">
                    <div className="flex items-center gap-2"><Send className="h-4 w-4 text-stellar-500" /><span className="font-mono text-xs">{truncateWallet(result.sender_status.wallet_address)}</span><Badge variant="info">{result.sender_status.credential_count} creds</Badge></div>
                    <div className="flex items-center gap-2"><Inbox className="h-4 w-4 text-violet-500" /><span className="font-mono text-xs">{truncateWallet(result.receiver_status.wallet_address)}</span><Badge variant="info">{result.receiver_status.credential_count} creds</Badge></div>
                  </div>
                </Card>
              </div>

              {result.warnings.length > 0 && (
                <div className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-4">
                  <p className="flex items-center gap-2 text-sm font-semibold text-amber-600 dark:text-amber-400"><ShieldAlert className="h-4 w-4" /> Warnings</p>
                  <ul className="mt-2 space-y-1 text-sm text-[rgb(var(--muted-foreground))]">{result.warnings.map((w, i) => <li key={i}>• {w}</li>)}</ul>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="space-y-6">
          <Card title="Intent Rule" description={INTENT_TYPES.find((t) => t.value === intentType)?.label}>
            {activeRule ? (
              <div className="space-y-3 text-sm">
                {activeRule.description && <p className="text-[rgb(var(--muted-foreground))]">{activeRule.description}</p>}
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-[rgb(var(--muted-foreground))]">Receiver must hold</p>
                  {activeRule.required_receiver_credentials.length === 0 ? (
                    <p className="mt-1 text-xs text-[rgb(var(--muted-foreground))]">No requirements</p>
                  ) : (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {activeRule.required_receiver_credentials.map((c) => <Badge key={c} variant="info">{credentialLabel(c)}</Badge>)}
                    </div>
                  )}
                </div>
              </div>
            ) : <LoadingSpinner size="sm" />}
          </Card>

          <Card title="How it works">
            <ol className="space-y-2.5 text-sm text-[rgb(var(--muted-foreground))]">
              <li className="flex gap-2"><span className="font-semibold text-stellar-500">1.</span> Pick the purpose of your payment.</li>
              <li className="flex gap-2"><span className="font-semibold text-stellar-500">2.</span> Trustellar looks up the rule for that intent.</li>
              <li className="flex gap-2"><span className="font-semibold text-stellar-500">3.</span> We check both wallets for required credentials.</li>
              <li className="flex gap-2"><span className="font-semibold text-stellar-500">4.</span> You get a clear allow / block verdict.</li>
            </ol>
            <p className="mt-4 rounded-lg bg-[rgb(var(--muted))] p-3 font-mono text-[11px] text-[rgb(var(--muted-foreground))]">Enforced on-chain by IntentVerificationContract</p>
          </Card>
        </div>
      </div>
    </div>
  );
}
