import {
  AdminStats,
  AuditLog,
  Credential,
  CredentialRequest,
  DashboardData,
  FraudAlert,
  FullRiskCheckResponse,
  IntentCheckResponse,
  IntentRule,
  RelationshipProof,
  RiskAssessment,
  User,
  VerifierProfile,
  VerifierStats,
  WalletStatus,
} from './api';

const now = new Date();
const iso = (daysAgo = 0) =>
  new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000).toISOString();

export const demoUser: User = {
  id: 'demo-user',
  wallet_address: 'GDEMO7TRUSTELLAR7WALLET7ADDRESS7FOR7LOCAL7PREVIEW7MODE',
  display_name: 'Demo Admin',
  email: 'demo@trustellar.local',
  role: 'admin',
  is_active: true,
  is_suspended: false,
  created_at: iso(45),
};

// Reads the role/profile chosen at demo login so the mock API stays consistent
// with the active session instead of always returning the admin demo user.
function currentUser(): User {
  if (typeof window === 'undefined') return demoUser;
  try {
    const stored = window.localStorage.getItem('trustellar_user');
    if (stored) {
      const parsed = JSON.parse(stored) as Partial<User>;
      return { ...demoUser, ...parsed } as User;
    }
  } catch {
    /* ignore */
  }
  return demoUser;
}

const credentials: Credential[] = [
  {
    id: 'cred-humanity',
    credential_type: 'proof_of_humanity',
    status: 'verified',
    proof_hash: '0x8d5e2b51f2c0a9f5a70f6a21c3b7a91f9138a8db9c0d2c4a1e8f6b732901a222',
    issued_at: iso(30),
    expires_at: iso(-335),
    revocation_reason: null,
    created_at: iso(31),
  },
  {
    id: 'cred-business',
    credential_type: 'proof_of_business',
    status: 'verified',
    proof_hash: '0x5b13a909f47a2ff80ccf660aa6e432adab4d4d8138e5dc52c6cde74a4b0997cc',
    issued_at: iso(20),
    expires_at: iso(-345),
    revocation_reason: null,
    created_at: iso(22),
  },
  {
    id: 'cred-kyc',
    credential_type: 'proof_of_kyc',
    status: 'verified',
    proof_hash: '0x3c7e2e69dc857a97d47aa3e8a12e47dbdb7394bb62e73282f994c1a9a882ef18',
    issued_at: iso(12),
    expires_at: iso(-353),
    revocation_reason: null,
    created_at: iso(14),
  },
];

const credentialRequests: CredentialRequest[] = [
  {
    id: 'request-residency',
    credential_type: 'proof_of_residency',
    status: 'pending',
    rejection_reason: null,
    created_at: iso(2),
  },
  {
    id: 'request-education',
    credential_type: 'proof_of_education',
    status: 'pending',
    rejection_reason: null,
    created_at: iso(1),
  },
];

const relationships: RelationshipProof[] = [
  {
    id: 'relationship-supplier',
    relationship_type: 'business_supplier',
    status: 'verified',
    proof_hash: '0x91e2ab7b0e4d9cb67c2de7b409d4b78183b6a5219d7a13ea9e40a927c10d55af',
    created_at: iso(8),
  },
  {
    id: 'relationship-employee',
    relationship_type: 'employer_employee',
    status: 'pending',
    proof_hash: '0x7aa6dfb135e2a50f41653ca3bf8485d242f35d57b4b4b9ca2dbacbdab0b19e01',
    created_at: iso(1),
  },
];

const fraudAlerts: FraudAlert[] = [
  {
    id: 'alert-velocity',
    wallet_address: 'GLOWRISK7WALLET7DEMO7ADDRESS7TRUSTELLAR7PREVIEW7MODE000',
    alert_type: 'transaction_velocity',
    severity: 'medium',
    description: 'Wallet showed unusually high counterparty velocity over the last 24 hours.',
    is_resolved: false,
    created_at: iso(1),
  },
];

const intentRules: IntentRule[] = [
  {
    intent_type: 'business_payment',
    required_sender_credentials: ['proof_of_business'],
    required_receiver_credentials: ['proof_of_business'],
    description: 'Business payments require both parties to be business verified.',
  },
  {
    intent_type: 'donation',
    required_sender_credentials: [],
    required_receiver_credentials: ['proof_of_ngo', 'proof_of_charity'],
    description: 'Donations require an NGO or charity credential on the receiver.',
  },
  {
    intent_type: 'school_fees',
    required_sender_credentials: [],
    required_receiver_credentials: ['proof_of_school', 'proof_of_education'],
    description: 'School fees require the receiver to be verified as an education institution.',
  },
];

const users: User[] = [
  demoUser,
  {
    id: 'user-verifier',
    wallet_address: 'GVERIFIER7TRUSTELLAR7DEMO7WALLET7ADDRESS7LOCAL7MODE0000',
    display_name: 'Trustellar Verifier',
    email: 'verifier@trustellar.local',
    role: 'verifier',
    is_active: true,
    is_suspended: false,
    created_at: iso(60),
  },
  {
    id: 'user-business',
    wallet_address: 'GBUSINESS7TRUSTELLAR7DEMO7WALLET7ADDRESS7LOCAL7MODE000',
    display_name: 'Verified Merchant',
    email: null,
    role: 'business_user',
    is_active: true,
    is_suspended: false,
    created_at: iso(25),
  },
];

const verifierProfiles: VerifierProfile[] = [
  {
    id: 'verifier-profile-main',
    organization_name: 'Trustellar Verification Services',
    organization_type: 'identity_verification',
    status: 'approved',
    credential_types: ['proof_of_humanity', 'proof_of_kyc', 'proof_of_business'],
  },
];

const auditLogs: AuditLog[] = [
  {
    id: 'audit-login',
    action: 'demo_login',
    resource_type: 'user',
    details: { mode: 'local_demo' },
    created_at: iso(0),
  },
  {
    id: 'audit-intent',
    action: 'check_intent',
    resource_type: 'transaction_intent',
    details: { intent: 'business_payment', allowed: true },
    created_at: iso(1),
  },
];

function dashboard(): DashboardData {
  return {
    user: currentUser(),
    credentials,
    credential_requests: credentialRequests,
    relationship_proofs: relationships,
    recent_intents: [
      {
        id: 'intent-1',
        receiver_wallet: 'GBUSINESS7TRUSTELLAR7DEMO7WALLET7ADDRESS7LOCAL7MODE000',
        intent_type: 'business_payment',
        amount: '1250',
        risk_level: 'low',
        allowed: true,
        ai_explanation: 'Both sender and receiver have Proof of Business credentials.',
        created_at: iso(1),
      },
      {
        id: 'intent-2',
        receiver_wallet: 'GUNKNOWN7TRUSTELLAR7DEMO7WALLET7ADDRESS7LOCAL7MODE0000',
        intent_type: 'donation',
        amount: '250',
        risk_level: 'high',
        allowed: false,
        ai_explanation: 'Receiver is missing NGO or Charity credential.',
        created_at: iso(3),
      },
    ],
    risk_alerts: [],
    verification_summary: {
      total_credentials: credentials.length,
      verified_credentials: credentials.filter((c) => c.status === 'verified').length,
      pending_requests: credentialRequests.filter((r) => r.status === 'pending').length,
      relationship_proofs: relationships.length,
      risk_level: 'low',
    },
  };
}

function walletStatus(address: string): WalletStatus {
  const registered = address === demoUser.wallet_address || address.startsWith('GDEMO');
  return {
    wallet_address: address,
    is_registered: registered,
    display_name: registered ? 'Demo Admin' : null,
    verified_credentials: registered
      ? credentials.map((credential) => ({
          credential_type: credential.credential_type,
          proof_hash: credential.proof_hash,
          issued_at: credential.issued_at,
          expires_at: credential.expires_at,
        }))
      : [],
    credential_count: registered ? credentials.length : 0,
    verified_count: registered ? credentials.length : 0,
    risk_level: registered ? 'low' : 'medium',
    risk_score: registered ? 12 : 45,
    trustellar_badge: registered,
    ai_explanation: registered
      ? 'Demo wallet has multiple verified credentials and no active fraud alerts.'
      : 'Wallet is not registered with Trustellar. Proceed with additional caution.',
    relationship_count: registered ? relationships.length : 0,
  };
}

function risk(address: string): RiskAssessment {
  const status = walletStatus(address);
  return {
    wallet_address: address,
    risk_level: status.risk_level,
    risk_score: status.risk_score,
    factors: status.is_registered
      ? [{ factor: 'well_verified', weight: -20, description: 'Multiple verified credentials' }]
      : [{ factor: 'unregistered_wallet', weight: 30, description: 'Wallet is not registered' }],
    explanation: status.ai_explanation,
    suggested_credentials: status.is_registered ? [] : ['proof_of_humanity'],
    warnings: status.is_registered ? [] : ['Receiver has no public Trustellar credentials.'],
  };
}

function intentCheck(body: Record<string, unknown>): IntentCheckResponse {
  const intent = String(body.intent_type ?? 'business_payment');
  const receiverWallet = String(body.receiver_wallet ?? 'GDEMO_RECEIVER');
  const missing =
    intent === 'donation'
      ? ['proof_of_ngo']
      : intent === 'school_fees'
        ? ['proof_of_school']
        : [];

  return {
    allowed: missing.length === 0,
    risk_level: missing.length === 0 ? 'low' : 'high',
    required_credentials:
      intent === 'business_payment'
        ? ['proof_of_business']
        : intent === 'donation'
          ? ['proof_of_ngo']
          : intent === 'school_fees'
            ? ['proof_of_school']
            : [],
    missing_credentials: missing,
    sender_status: {
      wallet_address: demoUser.wallet_address,
      verified_credentials: credentials.map((credential) => credential.credential_type),
      credential_count: credentials.length,
    },
    receiver_status: {
      wallet_address: receiverWallet,
      verified_credentials: missing.length === 0 ? ['proof_of_business'] : [],
      credential_count: missing.length === 0 ? 1 : 0,
    },
    ai_explanation:
      missing.length === 0
        ? 'Demo rule check passed. Required credentials are present for this intent.'
        : `Demo rule check blocked this intent because the receiver is missing ${missing.join(', ')}.`,
    warnings:
      missing.length === 0
        ? []
        : ['Missing required receiver credential for this transaction intent.'],
  };
}

function fullRiskCheck(body: Record<string, unknown>): FullRiskCheckResponse {
  const sender = walletStatus(String(body.sender_wallet ?? demoUser.wallet_address));
  const receiver = walletStatus(String(body.receiver_wallet ?? 'GUNKNOWN_RECEIVER'));
  const highRisk = receiver.verified_count === 0;

  return {
    sender,
    receiver,
    overall_risk: highRisk ? 'high' : 'low',
    ai_explanation: highRisk
      ? 'Receiver has no verified credentials in demo data. Warn before proceeding.'
      : 'Both wallets have favorable verification signals in demo data.',
    warnings: highRisk ? ['Receiver is unverified.', 'No Trustellar badge found.'] : [],
    proceed_recommended: !highRisk,
  };
}

function parseBody(options: RequestInit): Record<string, unknown> {
  if (typeof options.body !== 'string') return {};
  try {
    return JSON.parse(options.body) as Record<string, unknown>;
  } catch {
    return {};
  }
}

export async function getMockResponse<T>(path: string, options: RequestInit = {}): Promise<T> {
  await new Promise((resolve) => setTimeout(resolve, 250));

  const body = parseBody(options);
  const walletStatusMatch = path.match(/^\/api\/wallet\/(.+)\/status$/);
  const walletCredsMatch = path.match(/^\/api\/wallet\/(.+)\/credentials$/);
  const riskMatch = path.match(/^\/api\/risk\/(.+)$/);

  if (path === '/api/me') return currentUser() as T;
  if (path === '/api/dashboard') return dashboard() as T;
  if (path === '/api/credentials') return credentials as T;
  if (path === '/api/credentials/requests') return credentialRequests as T;
  if (path === '/api/credentials/request') {
    const request: CredentialRequest = {
      id: `request-${Date.now()}`,
      credential_type: String(body.credential_type ?? 'proof_of_humanity'),
      status: 'pending',
      rejection_reason: null,
      created_at: new Date().toISOString(),
    };
    return request as T;
  }
  if (walletStatusMatch) return walletStatus(decodeURIComponent(walletStatusMatch[1])) as T;
  if (walletCredsMatch) return walletStatus(decodeURIComponent(walletCredsMatch[1])).verified_credentials as T;
  if (riskMatch) return risk(decodeURIComponent(riskMatch[1])) as T;
  if (path === '/api/intent/check') return intentCheck(body) as T;
  if (path === '/api/intent/history') return dashboard().recent_intents as T;
  if (path === '/api/intent/rules') return intentRules as T;
  if (path === '/api/relationships') {
    if (options.method === 'POST') {
      const proof: RelationshipProof = {
        id: `relationship-${Date.now()}`,
        relationship_type: String(body.relationship_type ?? 'business_supplier'),
        status: 'pending',
        proof_hash: `0x${Date.now().toString(16).padEnd(64, '0')}`,
        created_at: new Date().toISOString(),
      };
      return proof as T;
    }
    return relationships as T;
  }
  if (path === '/api/risk-check') return fullRiskCheck(body) as T;
  if (path === '/api/verifier/requests') return credentialRequests as T;
  if (path.includes('/api/verifier/requests/') && path.endsWith('/review')) {
    return {
      ...credentialRequests[0],
      status: String(body.status ?? 'verified'),
      rejection_reason: typeof body.rejection_reason === 'string' ? body.rejection_reason : null,
    } as T;
  }
  if (path === '/api/verifier/stats') {
    return {
      pending_reviews: credentialRequests.length,
      approved_today: 4,
      rejected_today: 1,
      total_issued: 128,
    } satisfies VerifierStats as T;
  }
  if (path === '/api/admin/stats') {
    return {
      total_users: users.length,
      total_credentials: credentials.length,
      pending_requests: credentialRequests.length,
      active_verifiers: verifierProfiles.length,
      unresolved_alerts: fraudAlerts.length,
      total_intent_checks: 42,
    } satisfies AdminStats as T;
  }
  if (path === '/api/admin/users') return users as T;
  if (path.includes('/api/admin/users/') && path.endsWith('/suspend')) {
    const id = path.split('/api/admin/users/')[1]?.replace('/suspend', '');
    const target = users.find((u) => u.id === id) ?? users[0];
    return { ...target, is_suspended: Boolean(body.suspended) } as T;
  }
  if (path === '/api/admin/verifiers') return verifierProfiles as T;
  if (path.includes('/api/admin/verifiers/') && path.endsWith('/approve')) {
    return { ...verifierProfiles[0], status: String(body.status ?? 'approved') } as T;
  }
  if (path === '/api/admin/alerts') return fraudAlerts as T;
  if (path === '/api/admin/audit-logs') return auditLogs as T;
  if (path === '/api/profile') return { ...currentUser(), ...body } as T;
  if (path === '/api/verify/proof') {
    const credential = credentials.find((item) => item.proof_hash === body.proof_hash);
    return {
      valid: Boolean(credential),
      credential_type: credential?.credential_type ?? null,
      issued_at: credential?.issued_at ?? null,
      status: credential ? 'verified' : null,
    } as T;
  }

  throw new Error(`Demo API does not implement ${path}`);
}
