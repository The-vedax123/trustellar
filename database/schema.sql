-- Trustellar Database Schema
-- Privacy-preserving identity, credential, and intent verification protocol

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Roles
CREATE TYPE user_role AS ENUM ('user', 'business_user', 'verifier', 'admin', 'developer');
CREATE TYPE credential_type AS ENUM (
    'proof_of_humanity',
    'proof_of_kyc',
    'proof_of_business',
    'proof_of_age',
    'proof_of_residency',
    'proof_of_education',
    'proof_of_relationship',
    'proof_of_ngo',
    'proof_of_school',
    'proof_of_charity'
);
CREATE TYPE credential_status AS ENUM ('pending', 'verified', 'rejected', 'revoked', 'expired');
CREATE TYPE relationship_type AS ENUM (
    'parent_child',
    'employer_employee',
    'school_student',
    'business_supplier',
    'ngo_beneficiary'
);
CREATE TYPE intent_type AS ENUM (
    'family_support',
    'business_payment',
    'donation',
    'school_fees',
    'marketplace_purchase',
    'supplier_payment',
    'salary_payment',
    'loan_repayment'
);
CREATE TYPE risk_level AS ENUM ('low', 'medium', 'high', 'critical');
CREATE TYPE verifier_status AS ENUM ('pending', 'approved', 'suspended', 'rejected');

-- Users
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    wallet_address VARCHAR(56) NOT NULL UNIQUE,
    display_name VARCHAR(255),
    email VARCHAR(255),
    role user_role NOT NULL DEFAULT 'user',
    is_active BOOLEAN NOT NULL DEFAULT true,
    is_suspended BOOLEAN NOT NULL DEFAULT false,
    last_login_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_users_wallet ON users(wallet_address);
CREATE INDEX idx_users_role ON users(role);

-- Verifier Profiles
CREATE TABLE verifier_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    organization_name VARCHAR(255) NOT NULL,
    organization_type VARCHAR(100) NOT NULL,
    description TEXT,
    website VARCHAR(500),
    status verifier_status NOT NULL DEFAULT 'pending',
    approved_by UUID REFERENCES users(id),
    approved_at TIMESTAMPTZ,
    credential_types credential_type[] NOT NULL DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_verifier_profiles_user ON verifier_profiles(user_id);
CREATE INDEX idx_verifier_profiles_status ON verifier_profiles(status);

-- Credentials
CREATE TABLE credentials (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    credential_type credential_type NOT NULL,
    status credential_status NOT NULL DEFAULT 'pending',
    issuer_id UUID REFERENCES users(id),
    verifier_id UUID REFERENCES verifier_profiles(id),
    proof_hash VARCHAR(128) NOT NULL,
    on_chain_hash VARCHAR(128),
    metadata_hash VARCHAR(128),
    issued_at TIMESTAMPTZ,
    expires_at TIMESTAMPTZ,
    revoked_at TIMESTAMPTZ,
    revocation_reason TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_credentials_user ON credentials(user_id);
CREATE INDEX idx_credentials_type ON credentials(credential_type);
CREATE INDEX idx_credentials_status ON credentials(status);
CREATE INDEX idx_credentials_proof_hash ON credentials(proof_hash);

-- Credential Requests
CREATE TABLE credential_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    credential_type credential_type NOT NULL,
    status credential_status NOT NULL DEFAULT 'pending',
    verifier_id UUID REFERENCES verifier_profiles(id),
    document_hash VARCHAR(128),
    submitted_data JSONB DEFAULT '{}',
    rejection_reason TEXT,
    reviewed_at TIMESTAMPTZ,
    reviewed_by UUID REFERENCES users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_credential_requests_user ON credential_requests(user_id);
CREATE INDEX idx_credential_requests_status ON credential_requests(status);

-- Relationship Proofs
CREATE TABLE relationship_proofs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    initiator_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    counterparty_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    relationship_type relationship_type NOT NULL,
    status credential_status NOT NULL DEFAULT 'pending',
    proof_hash VARCHAR(128) NOT NULL,
    on_chain_hash VARCHAR(128),
    verifier_id UUID REFERENCES verifier_profiles(id),
    verified_at TIMESTAMPTZ,
    expires_at TIMESTAMPTZ,
    revoked_at TIMESTAMPTZ,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_relationship_proofs_initiator ON relationship_proofs(initiator_id);
CREATE INDEX idx_relationship_proofs_counterparty ON relationship_proofs(counterparty_id);
CREATE INDEX idx_relationship_proofs_type ON relationship_proofs(relationship_type);

-- Transaction Intents
CREATE TABLE transaction_intents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sender_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    receiver_wallet VARCHAR(56) NOT NULL,
    receiver_id UUID REFERENCES users(id),
    intent_type intent_type NOT NULL,
    amount VARCHAR(50),
    asset_code VARCHAR(12) DEFAULT 'XLM',
    status VARCHAR(20) NOT NULL DEFAULT 'pending',
    risk_level risk_level,
    required_credentials credential_type[] DEFAULT '{}',
    missing_credentials credential_type[] DEFAULT '{}',
    ai_explanation TEXT,
    allowed BOOLEAN,
    checked_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_transaction_intents_sender ON transaction_intents(sender_id);
CREATE INDEX idx_transaction_intents_receiver ON transaction_intents(receiver_wallet);

-- Risk Checks
CREATE TABLE risk_checks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    wallet_address VARCHAR(56) NOT NULL,
    checked_by UUID REFERENCES users(id),
    risk_level risk_level NOT NULL,
    risk_score INTEGER NOT NULL DEFAULT 0,
    factors JSONB NOT NULL DEFAULT '[]',
    ai_explanation TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_risk_checks_wallet ON risk_checks(wallet_address);
CREATE INDEX idx_risk_checks_level ON risk_checks(risk_level);

-- Fraud Alerts
CREATE TABLE fraud_alerts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    wallet_address VARCHAR(56) NOT NULL,
    alert_type VARCHAR(100) NOT NULL,
    severity risk_level NOT NULL,
    description TEXT NOT NULL,
    evidence JSONB DEFAULT '{}',
    is_resolved BOOLEAN NOT NULL DEFAULT false,
    resolved_by UUID REFERENCES users(id),
    resolved_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_fraud_alerts_wallet ON fraud_alerts(wallet_address);
CREATE INDEX idx_fraud_alerts_severity ON fraud_alerts(severity);

-- Audit Logs
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id),
    action VARCHAR(100) NOT NULL,
    resource_type VARCHAR(50) NOT NULL,
    resource_id UUID,
    details JSONB DEFAULT '{}',
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_audit_logs_user ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_action ON audit_logs(action);
CREATE INDEX idx_audit_logs_created ON audit_logs(created_at);

-- API Keys
CREATE TABLE api_keys (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    key_hash VARCHAR(128) NOT NULL UNIQUE,
    key_prefix VARCHAR(12) NOT NULL,
    permissions TEXT[] NOT NULL DEFAULT '{}',
    rate_limit INTEGER NOT NULL DEFAULT 1000,
    is_active BOOLEAN NOT NULL DEFAULT true,
    last_used_at TIMESTAMPTZ,
    expires_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_api_keys_user ON api_keys(user_id);
CREATE INDEX idx_api_keys_hash ON api_keys(key_hash);

-- System Settings
CREATE TABLE system_settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    key VARCHAR(100) NOT NULL UNIQUE,
    value JSONB NOT NULL,
    description TEXT,
    updated_by UUID REFERENCES users(id),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Intent Rules (configurable credential requirements per intent)
CREATE TABLE intent_rules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    intent_type intent_type NOT NULL UNIQUE,
    required_sender_credentials credential_type[] DEFAULT '{}',
    required_receiver_credentials credential_type[] NOT NULL,
    description TEXT,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Auth nonces for wallet signature verification
CREATE TABLE auth_nonces (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    wallet_address VARCHAR(56) NOT NULL,
    nonce VARCHAR(64) NOT NULL UNIQUE,
    expires_at TIMESTAMPTZ NOT NULL,
    used BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_auth_nonces_wallet ON auth_nonces(wallet_address);

-- Updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER credentials_updated_at BEFORE UPDATE ON credentials FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER credential_requests_updated_at BEFORE UPDATE ON credential_requests FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER relationship_proofs_updated_at BEFORE UPDATE ON relationship_proofs FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER verifier_profiles_updated_at BEFORE UPDATE ON verifier_profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at();
