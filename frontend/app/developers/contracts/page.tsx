import { Card, CodeBlock } from '@/components/ui';
import { Boxes, Zap } from 'lucide-react';

const contracts = [
  { name: 'IdentityRegistryContract', desc: 'Registers and verifies wallet identities.', functions: ['register_identity', 'verify_identity', 'revoke_identity', 'get_identity_status'] },
  { name: 'CredentialRegistryContract', desc: 'Issues and revokes credential proof hashes.', functions: ['issue_credential', 'revoke_credential', 'check_credential', 'get_wallet_credentials'] },
  { name: 'RelationshipProofContract', desc: 'Anchors co-signed relationship proofs.', functions: ['create_relationship_proof', 'verify_relationship', 'revoke_relationship'] },
  { name: 'IntentVerificationContract', desc: 'Enforces intent-to-credential rules.', functions: ['define_intent_rule', 'check_intent_allowed', 'verify_transaction_intent'] },
];

export default function ContractsPage() {
  return (
    <div className="space-y-8">
      <div>
        <div className="eyebrow"><Boxes className="h-3.5 w-3.5" /> Soroban</div>
        <h1 className="mt-4 text-3xl font-bold tracking-tight">Smart Contracts</h1>
        <p className="mt-1.5 text-sm text-[rgb(var(--muted-foreground))]">Four Rust contracts power on-chain verification. Only proof hashes are stored on-chain.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {contracts.map((c) => (
          <div key={c.name} className="card-glow">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-stellar-500/10 text-stellar-500"><Zap className="h-4 w-4" /></div>
              <h3 className="font-mono text-sm font-semibold">{c.name}</h3>
            </div>
            <p className="mt-2 text-sm text-[rgb(var(--muted-foreground))]">{c.desc}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {c.functions.map((fn) => (
                <code key={fn} className="rounded-md bg-[rgb(var(--muted))] px-2 py-1 font-mono text-[11px]">{fn}()</code>
              ))}
            </div>
          </div>
        ))}
      </div>

      <Card title="Invoke a contract">
        <CodeBlock filename="terminal" code={`soroban contract invoke \\
  --id $CREDENTIAL_REGISTRY_ID \\
  --source issuer \\
  --network testnet \\
  -- check_credential \\
  --wallet GXXXX...XXXX \\
  --credential_type proof_of_kyc`} />
      </Card>
    </div>
  );
}
