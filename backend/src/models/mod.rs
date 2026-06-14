use serde::{Deserialize, Serialize};
use sqlx::FromRow;
use uuid::Uuid;
use chrono::{DateTime, Utc};

#[derive(Debug, Clone, Serialize, Deserialize, sqlx::Type, PartialEq)]
#[sqlx(type_name = "user_role", rename_all = "snake_case")]
pub enum UserRole {
    User,
    BusinessUser,
    Verifier,
    Admin,
    Developer,
}

#[derive(Debug, Clone, Serialize, Deserialize, sqlx::Type, PartialEq)]
#[sqlx(type_name = "credential_type", rename_all = "snake_case")]
pub enum CredentialType {
    ProofOfHumanity,
    ProofOfKyc,
    ProofOfBusiness,
    ProofOfAge,
    ProofOfResidency,
    ProofOfEducation,
    ProofOfRelationship,
    ProofOfNgo,
    ProofOfSchool,
    ProofOfCharity,
}

impl CredentialType {
    pub fn display_name(&self) -> &'static str {
        match self {
            Self::ProofOfHumanity => "Proof of Humanity",
            Self::ProofOfKyc => "Proof of KYC",
            Self::ProofOfBusiness => "Proof of Business",
            Self::ProofOfAge => "Proof of Age",
            Self::ProofOfResidency => "Proof of Residency",
            Self::ProofOfEducation => "Proof of Education",
            Self::ProofOfRelationship => "Proof of Relationship",
            Self::ProofOfNgo => "Proof of NGO",
            Self::ProofOfSchool => "Proof of School",
            Self::ProofOfCharity => "Proof of Charity",
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize, sqlx::Type, PartialEq)]
#[sqlx(type_name = "credential_status", rename_all = "snake_case")]
pub enum CredentialStatus {
    Pending,
    Verified,
    Rejected,
    Revoked,
    Expired,
}

#[derive(Debug, Clone, Serialize, Deserialize, sqlx::Type, PartialEq)]
#[sqlx(type_name = "relationship_type", rename_all = "snake_case")]
pub enum RelationshipType {
    ParentChild,
    EmployerEmployee,
    SchoolStudent,
    BusinessSupplier,
    NgoBeneficiary,
}

impl RelationshipType {
    pub fn display_name(&self) -> &'static str {
        match self {
            Self::ParentChild => "Parent to Child",
            Self::EmployerEmployee => "Employer to Employee",
            Self::SchoolStudent => "School to Student",
            Self::BusinessSupplier => "Business to Supplier",
            Self::NgoBeneficiary => "NGO to Beneficiary",
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize, sqlx::Type, PartialEq)]
#[sqlx(type_name = "intent_type", rename_all = "snake_case")]
pub enum IntentType {
    FamilySupport,
    BusinessPayment,
    Donation,
    SchoolFees,
    MarketplacePurchase,
    SupplierPayment,
    SalaryPayment,
    LoanRepayment,
}

impl IntentType {
    pub fn display_name(&self) -> &'static str {
        match self {
            Self::FamilySupport => "Family Support",
            Self::BusinessPayment => "Business Payment",
            Self::Donation => "Donation",
            Self::SchoolFees => "School Fees",
            Self::MarketplacePurchase => "Marketplace Purchase",
            Self::SupplierPayment => "Supplier Payment",
            Self::SalaryPayment => "Salary Payment",
            Self::LoanRepayment => "Loan Repayment",
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize, sqlx::Type, PartialEq)]
#[sqlx(type_name = "risk_level", rename_all = "snake_case")]
pub enum RiskLevel {
    Low,
    Medium,
    High,
    Critical,
}

#[derive(Debug, Clone, Serialize, Deserialize, sqlx::Type, PartialEq)]
#[sqlx(type_name = "verifier_status", rename_all = "snake_case")]
pub enum VerifierStatus {
    Pending,
    Approved,
    Suspended,
    Rejected,
}

#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct User {
    pub id: Uuid,
    pub wallet_address: String,
    pub display_name: Option<String>,
    pub email: Option<String>,
    pub role: UserRole,
    pub is_active: bool,
    pub is_suspended: bool,
    pub last_login_at: Option<DateTime<Utc>>,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
}

#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct Credential {
    pub id: Uuid,
    pub user_id: Uuid,
    pub credential_type: CredentialType,
    pub status: CredentialStatus,
    pub issuer_id: Option<Uuid>,
    pub verifier_id: Option<Uuid>,
    pub proof_hash: String,
    pub on_chain_hash: Option<String>,
    pub metadata_hash: Option<String>,
    pub issued_at: Option<DateTime<Utc>>,
    pub expires_at: Option<DateTime<Utc>>,
    pub revoked_at: Option<DateTime<Utc>>,
    pub revocation_reason: Option<String>,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
}

#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct CredentialRequest {
    pub id: Uuid,
    pub user_id: Uuid,
    pub credential_type: CredentialType,
    pub status: CredentialStatus,
    pub verifier_id: Option<Uuid>,
    pub document_hash: Option<String>,
    pub submitted_data: Option<serde_json::Value>,
    pub rejection_reason: Option<String>,
    pub reviewed_at: Option<DateTime<Utc>>,
    pub reviewed_by: Option<Uuid>,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
}

#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct RelationshipProof {
    pub id: Uuid,
    pub initiator_id: Uuid,
    pub counterparty_id: Uuid,
    pub relationship_type: RelationshipType,
    pub status: CredentialStatus,
    pub proof_hash: String,
    pub on_chain_hash: Option<String>,
    pub verifier_id: Option<Uuid>,
    pub verified_at: Option<DateTime<Utc>>,
    pub expires_at: Option<DateTime<Utc>>,
    pub revoked_at: Option<DateTime<Utc>>,
    pub metadata: Option<serde_json::Value>,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
}

#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct TransactionIntent {
    pub id: Uuid,
    pub sender_id: Uuid,
    pub receiver_wallet: String,
    pub receiver_id: Option<Uuid>,
    pub intent_type: IntentType,
    pub amount: Option<String>,
    pub asset_code: Option<String>,
    pub status: String,
    pub risk_level: Option<RiskLevel>,
    pub required_credentials: Option<Vec<CredentialType>>,
    pub missing_credentials: Option<Vec<CredentialType>>,
    pub ai_explanation: Option<String>,
    pub allowed: Option<bool>,
    pub checked_at: Option<DateTime<Utc>>,
    pub created_at: DateTime<Utc>,
}

#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct RiskCheck {
    pub id: Uuid,
    pub wallet_address: String,
    pub checked_by: Option<Uuid>,
    pub risk_level: RiskLevel,
    pub risk_score: i32,
    pub factors: serde_json::Value,
    pub ai_explanation: Option<String>,
    pub created_at: DateTime<Utc>,
}

#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct FraudAlert {
    pub id: Uuid,
    pub wallet_address: String,
    pub alert_type: String,
    pub severity: RiskLevel,
    pub description: String,
    pub evidence: Option<serde_json::Value>,
    pub is_resolved: bool,
    pub resolved_by: Option<Uuid>,
    pub resolved_at: Option<DateTime<Utc>>,
    pub created_at: DateTime<Utc>,
}

#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct AuditLog {
    pub id: Uuid,
    pub user_id: Option<Uuid>,
    pub action: String,
    pub resource_type: String,
    pub resource_id: Option<Uuid>,
    pub details: Option<serde_json::Value>,
    pub ip_address: Option<String>,
    pub user_agent: Option<String>,
    pub created_at: DateTime<Utc>,
}

#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct VerifierProfile {
    pub id: Uuid,
    pub user_id: Uuid,
    pub organization_name: String,
    pub organization_type: String,
    pub description: Option<String>,
    pub website: Option<String>,
    pub status: VerifierStatus,
    pub approved_by: Option<Uuid>,
    pub approved_at: Option<DateTime<Utc>>,
    pub credential_types: Vec<CredentialType>,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
}

#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct ApiKey {
    pub id: Uuid,
    pub user_id: Uuid,
    pub name: String,
    pub key_hash: String,
    pub key_prefix: String,
    pub permissions: Vec<String>,
    pub rate_limit: i32,
    pub is_active: bool,
    pub last_used_at: Option<DateTime<Utc>>,
    pub expires_at: Option<DateTime<Utc>>,
    pub created_at: DateTime<Utc>,
}

#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct IntentRule {
    pub id: Uuid,
    pub intent_type: IntentType,
    pub required_sender_credentials: Option<Vec<CredentialType>>,
    pub required_receiver_credentials: Vec<CredentialType>,
    pub description: Option<String>,
    pub is_active: bool,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
}
