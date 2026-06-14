import { API_URL } from './constants';
import { getMockResponse } from './mock-data';

interface ApiResponse<T> {
  success: boolean;
  data: T;
}

interface ApiError {
  error: string;
  code: string;
}

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private getToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('trustellar_token');
  }

  private async request<T>(
    path: string,
    options: RequestInit = {}
  ): Promise<T> {
    const token = this.getToken();
    if (token === 'demo-token') {
      return getMockResponse<T>(path, options);
    }

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${this.baseUrl}${path}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const error: ApiError = await response.json().catch(() => ({
        error: 'Request failed',
        code: 'UNKNOWN',
      }));
      throw new Error(error.error || 'Request failed');
    }

    const result: ApiResponse<T> = await response.json();
    return result.data;
  }

  // Auth
  async requestNonce(walletAddress: string) {
    return this.request<{ nonce: string; message: string; expires_at: string }>(
      '/api/auth/nonce',
      { method: 'POST', body: JSON.stringify({ wallet_address: walletAddress }) }
    );
  }

  async verifySignature(walletAddress: string, signature: string, nonce: string, message: string) {
    return this.request<{ token: string; user: User }>(
      '/api/auth/verify',
      { method: 'POST', body: JSON.stringify({ wallet_address: walletAddress, signature, nonce, message }) }
    );
  }

  async getMe() {
    return this.request<User>('/api/me');
  }

  async getDashboard() {
    return this.request<DashboardData>('/api/dashboard');
  }

  // Credentials
  async getCredentials() {
    return this.request<Credential[]>('/api/credentials');
  }

  async getCredentialRequests() {
    return this.request<CredentialRequest[]>('/api/credentials/requests');
  }

  async createCredentialRequest(data: { credential_type: string; document_hash?: string }) {
    return this.request<CredentialRequest>('/api/credentials/request', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Wallet
  async getWalletStatus(address: string) {
    return this.request<WalletStatus>(`/api/wallet/${address}/status`);
  }

  async getWalletCredentials(address: string) {
    return this.request<PublicCredential[]>(`/api/wallet/${address}/credentials`);
  }

  async getWalletRisk(address: string) {
    return this.request<RiskAssessment>(`/api/risk/${address}`);
  }

  // Intent
  async checkIntent(data: IntentCheckRequest) {
    return this.request<IntentCheckResponse>('/api/intent/check', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getIntentHistory() {
    return this.request<TransactionIntent[]>('/api/intent/history');
  }

  async getIntentRules() {
    return this.request<IntentRule[]>('/api/intent/rules');
  }

  // Relationships
  async getRelationships() {
    return this.request<RelationshipProof[]>('/api/relationships');
  }

  async createRelationship(data: CreateRelationshipRequest) {
    return this.request<RelationshipProof>('/api/relationships', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Risk
  async fullRiskCheck(data: RiskCheckRequest) {
    return this.request<FullRiskCheckResponse>('/api/risk-check', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Verifier
  async getPendingRequests() {
    return this.request<CredentialRequest[]>('/api/verifier/requests');
  }

  async reviewRequest(id: string, data: { status: string; rejection_reason?: string }) {
    return this.request<CredentialRequest>(`/api/verifier/requests/${id}/review`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getVerifierStats() {
    return this.request<VerifierStats>('/api/verifier/stats');
  }

  // Admin
  async getAdminStats() {
    return this.request<AdminStats>('/api/admin/stats');
  }

  async getUsers() {
    return this.request<User[]>('/api/admin/users');
  }

  async suspendUser(id: string, suspended: boolean, reason?: string) {
    return this.request<User>(`/api/admin/users/${id}/suspend`, {
      method: 'POST',
      body: JSON.stringify({ suspended, reason }),
    });
  }

  async getVerifiers() {
    return this.request<VerifierProfile[]>('/api/admin/verifiers');
  }

  async approveVerifier(id: string, status: string) {
    return this.request<VerifierProfile>(`/api/admin/verifiers/${id}/approve`, {
      method: 'POST',
      body: JSON.stringify({ status }),
    });
  }

  async getFraudAlerts() {
    return this.request<FraudAlert[]>('/api/admin/alerts');
  }

  async getAuditLogs() {
    return this.request<AuditLog[]>('/api/admin/audit-logs');
  }

  // Proof verification
  async verifyProof(proofHash: string, walletAddress: string) {
    return this.request<VerifyProofResponse>('/api/verify/proof', {
      method: 'POST',
      body: JSON.stringify({ proof_hash: proofHash, wallet_address: walletAddress }),
    });
  }

  async updateProfile(data: { display_name?: string; email?: string }) {
    return this.request<User>('/api/profile', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }
}

export const api = new ApiClient(API_URL);

// Types
export interface User {
  id: string;
  wallet_address: string;
  display_name: string | null;
  email: string | null;
  role: string;
  is_active: boolean;
  is_suspended: boolean;
  created_at: string;
}

export interface Credential {
  id: string;
  credential_type: string;
  status: string;
  proof_hash: string;
  issued_at: string | null;
  expires_at: string | null;
  revocation_reason: string | null;
  created_at: string;
}

export interface CredentialRequest {
  id: string;
  credential_type: string;
  status: string;
  rejection_reason: string | null;
  created_at: string;
}

export interface DashboardData {
  user: User;
  credentials: Credential[];
  credential_requests: CredentialRequest[];
  relationship_proofs: RelationshipProof[];
  recent_intents: TransactionIntent[];
  risk_alerts: FraudAlert[];
  verification_summary: {
    total_credentials: number;
    verified_credentials: number;
    pending_requests: number;
    relationship_proofs: number;
    risk_level: string;
  };
}

export interface WalletStatus {
  wallet_address: string;
  is_registered: boolean;
  display_name: string | null;
  verified_credentials: PublicCredential[];
  credential_count: number;
  verified_count: number;
  risk_level: string;
  risk_score: number;
  trustellar_badge: boolean;
  ai_explanation: string;
  relationship_count: number;
}

export interface PublicCredential {
  credential_type: string;
  proof_hash: string;
  issued_at: string | null;
  expires_at: string | null;
}

export interface RiskAssessment {
  wallet_address: string;
  risk_level: string;
  risk_score: number;
  factors: { factor: string; weight: number; description: string }[];
  explanation: string;
  suggested_credentials: string[];
  warnings: string[];
}

export interface IntentCheckRequest {
  receiver_wallet: string;
  intent_type: string;
  amount?: string;
  asset_code?: string;
}

export interface IntentCheckResponse {
  allowed: boolean;
  risk_level: string;
  required_credentials: string[];
  missing_credentials: string[];
  sender_status: { wallet_address: string; verified_credentials: string[]; credential_count: number };
  receiver_status: { wallet_address: string; verified_credentials: string[]; credential_count: number };
  ai_explanation: string;
  warnings: string[];
}

export interface TransactionIntent {
  id: string;
  receiver_wallet: string;
  intent_type: string;
  amount: string | null;
  risk_level: string | null;
  allowed: boolean | null;
  ai_explanation: string | null;
  created_at: string;
}

export interface IntentRule {
  intent_type: string;
  required_sender_credentials: string[];
  required_receiver_credentials: string[];
  description: string | null;
}

export interface RelationshipProof {
  id: string;
  relationship_type: string;
  status: string;
  proof_hash: string;
  created_at: string;
}

export interface CreateRelationshipRequest {
  counterparty_wallet: string;
  relationship_type: string;
}

export interface RiskCheckRequest {
  sender_wallet: string;
  receiver_wallet: string;
  intent_type?: string;
  amount?: string;
}

export interface FullRiskCheckResponse {
  sender: WalletStatus;
  receiver: WalletStatus;
  overall_risk: string;
  ai_explanation: string;
  warnings: string[];
  proceed_recommended: boolean;
}

export interface VerifierStats {
  pending_reviews: number;
  approved_today: number;
  rejected_today: number;
  total_issued: number;
}

export interface AdminStats {
  total_users: number;
  total_credentials: number;
  pending_requests: number;
  active_verifiers: number;
  unresolved_alerts: number;
  total_intent_checks: number;
}

export interface VerifierProfile {
  id: string;
  organization_name: string;
  organization_type: string;
  status: string;
  credential_types: string[];
}

export interface FraudAlert {
  id: string;
  wallet_address: string;
  alert_type: string;
  severity: string;
  description: string;
  is_resolved: boolean;
  created_at: string;
}

export interface AuditLog {
  id: string;
  action: string;
  resource_type: string;
  details: Record<string, unknown> | null;
  created_at: string;
}

export interface VerifyProofResponse {
  valid: boolean;
  credential_type: string | null;
  issued_at: string | null;
  status: string | null;
}
