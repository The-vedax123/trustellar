use serde::{Deserialize, Serialize};
use uuid::Uuid;

use crate::models::{CredentialType, RiskLevel};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RiskFactor {
    pub factor: String,
    pub weight: i32,
    pub description: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RiskAssessment {
    pub wallet_address: String,
    pub risk_level: RiskLevel,
    pub risk_score: i32,
    pub factors: Vec<RiskFactor>,
    pub explanation: String,
    pub suggested_credentials: Vec<CredentialType>,
    pub warnings: Vec<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct IntentCheckResult {
    pub allowed: bool,
    pub risk_level: RiskLevel,
    pub required_credentials: Vec<CredentialType>,
    pub missing_credentials: Vec<CredentialType>,
    pub explanation: String,
    pub warnings: Vec<String>,
}

pub struct FraudIntelligenceService;

impl FraudIntelligenceService {
    pub fn new() -> Self {
        Self
    }

    pub fn assess_wallet_risk(
        &self,
        wallet_address: &str,
        credential_count: i32,
        verified_count: i32,
        has_fraud_alerts: bool,
        account_age_days: i32,
        recent_intent_failures: i32,
    ) -> RiskAssessment {
        let mut score = 0i32;
        let mut factors = Vec::new();
        let mut warnings = Vec::new();
        let mut suggested = Vec::new();

        if credential_count == 0 {
            score += 30;
            factors.push(RiskFactor {
                factor: "no_credentials".into(),
                weight: 30,
                description: "Wallet has no verified credentials".into(),
            });
            suggested.push(CredentialType::ProofOfHumanity);
            warnings.push("Unverified wallet with no credentials on file".into());
        }

        if verified_count == 0 && credential_count > 0 {
            score += 20;
            factors.push(RiskFactor {
                factor: "unverified_credentials".into(),
                weight: 20,
                description: "Wallet has credentials but none are verified".into(),
            });
        }

        if account_age_days < 7 {
            score += 25;
            factors.push(RiskFactor {
                factor: "new_account".into(),
                weight: 25,
                description: format!("Account is only {} days old", account_age_days),
            });
            warnings.push("Recently created account - exercise caution".into());
        } else if account_age_days < 30 {
            score += 10;
            factors.push(RiskFactor {
                factor: "young_account".into(),
                weight: 10,
                description: format!("Account is {} days old", account_age_days),
            });
        }

        if has_fraud_alerts {
            score += 40;
            factors.push(RiskFactor {
                factor: "fraud_alerts".into(),
                weight: 40,
                description: "Active fraud alerts associated with this wallet".into(),
            });
            warnings.push("This wallet has been flagged for suspicious activity".into());
        }

        if recent_intent_failures > 3 {
            score += 15;
            factors.push(RiskFactor {
                factor: "intent_failures".into(),
                weight: 15,
                description: format!("{} recent failed intent verifications", recent_intent_failures),
            });
            warnings.push("Multiple recent failed transaction intent checks".into());
        }

        if verified_count >= 3 {
            score = score.saturating_sub(20);
            factors.push(RiskFactor {
                factor: "well_verified".into(),
                weight: -20,
                description: "Wallet has multiple verified credentials".into(),
            });
        }

        let risk_level = match score {
            0..=20 => RiskLevel::Low,
            21..=50 => RiskLevel::Medium,
            51..=75 => RiskLevel::High,
            _ => RiskLevel::Critical,
        };

        let explanation = self.generate_explanation(&risk_level, &factors, wallet_address);

        RiskAssessment {
            wallet_address: wallet_address.to_string(),
            risk_level,
            risk_score: score.clamp(0, 100),
            factors,
            explanation,
            suggested_credentials: suggested,
            warnings,
        }
    }

    pub fn check_intent(
        &self,
        intent_type: &str,
        sender_credentials: &[CredentialType],
        receiver_credentials: &[CredentialType],
        required_sender: &[CredentialType],
        required_receiver: &[CredentialType],
    ) -> IntentCheckResult {
        let mut missing = Vec::new();
        let mut warnings = Vec::new();

        for req in required_sender {
            if !sender_credentials.contains(req) {
                missing.push(req.clone());
            }
        }

        for req in required_receiver {
            if !receiver_credentials.contains(req) {
                missing.push(req.clone());
            }
        }

        let allowed = missing.is_empty();
        let risk_level = if missing.is_empty() {
            RiskLevel::Low
        } else if missing.len() == 1 {
            RiskLevel::Medium
        } else {
            RiskLevel::High
        };

        let explanation = if allowed {
            format!(
                "Transaction intent '{}' is allowed. All required credentials are present.",
                intent_type
            )
        } else {
            let missing_names: Vec<_> = missing.iter().map(|c| c.display_name()).collect();
            format!(
                "Transaction intent '{}' requires credentials that are missing: {}. Proceed with caution.",
                intent_type,
                missing_names.join(", ")
            )
        };

        if !allowed {
            warnings.push("Missing required credentials for this transaction intent".into());
            warnings.push("Consider requesting credential verification before proceeding".into());
        }

        IntentCheckResult {
            allowed,
            risk_level,
            required_credentials: {
                let mut all = required_sender.to_vec();
                all.extend(required_receiver.iter().cloned());
                all
            },
            missing_credentials: missing,
            explanation,
            warnings,
        }
    }

    pub fn detect_suspicious_patterns(
        &self,
        wallet_address: &str,
        recent_transactions: i32,
        unique_counterparties: i32,
        credential_changes: i32,
    ) -> Vec<String> {
        let mut alerts = Vec::new();

        if recent_transactions > 50 && unique_counterparties > 30 {
            alerts.push(format!(
                "Wallet {} shows high transaction velocity with many unique counterparties",
                wallet_address
            ));
        }

        if credential_changes > 5 {
            alerts.push(format!(
                "Wallet {} has had {} credential changes recently - possible identity manipulation",
                wallet_address, credential_changes
            ));
        }

        alerts
    }

    fn generate_explanation(
        &self,
        risk_level: &RiskLevel,
        factors: &[RiskFactor],
        wallet: &str,
    ) -> String {
        let level_str = match risk_level {
            RiskLevel::Low => "low risk",
            RiskLevel::Medium => "moderate risk",
            RiskLevel::High => "high risk",
            RiskLevel::Critical => "critical risk",
        };

        if factors.is_empty() {
            return format!(
                "Wallet {} has been assessed as {}. No significant risk factors detected.",
                wallet, level_str
            );
        }

        let factor_descriptions: Vec<_> = factors
            .iter()
            .filter(|f| f.weight > 0)
            .map(|f| f.description.clone())
            .collect();

        if factor_descriptions.is_empty() {
            format!(
                "Wallet {} has been assessed as {} based on positive verification signals.",
                wallet, level_str
            )
        } else {
            format!(
                "Wallet {} assessed as {}. Key factors: {}",
                wallet,
                level_str,
                factor_descriptions.join("; ")
            )
        }
    }
}

pub async fn log_audit(
    pool: &sqlx::PgPool,
    user_id: Option<Uuid>,
    action: &str,
    resource_type: &str,
    resource_id: Option<Uuid>,
    details: Option<serde_json::Value>,
) -> Result<(), sqlx::Error> {
    sqlx::query(
        "INSERT INTO audit_logs (user_id, action, resource_type, resource_id, details) VALUES ($1, $2, $3, $4, $5)",
    )
    .bind(user_id)
    .bind(action)
    .bind(resource_type)
    .bind(resource_id)
    .bind(details)
    .execute(pool)
    .await?;
    Ok(())
}
