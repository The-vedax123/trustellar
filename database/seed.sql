-- Trustellar Seed Data

-- Default intent rules
INSERT INTO intent_rules (intent_type, required_sender_credentials, required_receiver_credentials, description) VALUES
    ('family_support', '{}', '{}', 'Family support transfers - no credentials required'),
    ('business_payment', '{proof_of_business}', '{proof_of_business}', 'Business payments require both parties to have business credentials'),
    ('donation', '{}', '{proof_of_ngo,proof_of_charity}', 'Donations require receiver to have NGO or charity credential'),
    ('school_fees', '{}', '{proof_of_school,proof_of_education}', 'School fees require receiver to have school or education institution credential'),
    ('marketplace_purchase', '{}', '{proof_of_business}', 'Marketplace purchases require seller to have business credential'),
    ('supplier_payment', '{proof_of_business}', '{proof_of_business}', 'Supplier payments require both parties to have business credentials'),
    ('salary_payment', '{proof_of_business}', '{}', 'Salary payments require employer to have business credential'),
    ('loan_repayment', '{}', '{}', 'Loan repayments - no specific credentials required');

-- System settings
INSERT INTO system_settings (key, value, description) VALUES
    ('rate_limit_per_minute', '60', 'Default API rate limit per minute'),
    ('jwt_expiry_hours', '24', 'JWT token expiry in hours'),
    ('nonce_expiry_minutes', '5', 'Auth nonce expiry in minutes'),
    ('max_credentials_per_user', '20', 'Maximum credentials per user'),
    ('ai_fraud_enabled', 'true', 'Enable AI fraud intelligence layer'),
    ('on_chain_sync_enabled', 'false', 'Enable Soroban on-chain sync'),
    ('stellar_network', '"testnet"', 'Stellar network (testnet/mainnet)'),
    ('min_risk_score_alert', '70', 'Minimum risk score to trigger fraud alert');

-- Admin user (wallet address placeholder - replace in production)
INSERT INTO users (wallet_address, display_name, role) VALUES
    ('GADMIN000000000000000000000000000000000000000000000000000', 'Trustellar Admin', 'admin');

-- Demo verifier
INSERT INTO users (wallet_address, display_name, role) VALUES
    ('GVERIFIER000000000000000000000000000000000000000000000000', 'Demo Verifier', 'verifier');

INSERT INTO verifier_profiles (user_id, organization_name, organization_type, description, status, credential_types)
SELECT id, 'Trustellar Verification Services', 'identity_verification',
       'Official Trustellar credential verification service', 'approved',
       ARRAY['proof_of_humanity', 'proof_of_kyc', 'proof_of_business', 'proof_of_age', 'proof_of_residency', 'proof_of_education']::credential_type[]
FROM users WHERE wallet_address = 'GVERIFIER000000000000000000000000000000000000000000000000';
