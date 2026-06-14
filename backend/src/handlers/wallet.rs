use axum::{
    extract::{Extension, Path, State},
    Json,
};
use serde::Serialize;

use crate::middleware::auth::AuthUser;
use crate::models::{Credential, CredentialType, FraudAlert, RiskCheck, RiskLevel};
use crate::services::fraud_intelligence::log_audit;
use crate::utils::{ApiError, ApiResponse};
use crate::AppState;

#[derive(Serialize)]
pub struct WalletStatusResponse {
    pub wallet_address: String,
    pub is_registered: bool,
    pub display_name: Option<String>,
    pub verified_credentials: Vec<PublicCredentialInfo>,
    pub credential_count: i32,
    pub verified_count: i32,
    pub risk_level: RiskLevel,
    pub risk_score: i32,
    pub trustellar_badge: bool,
    pub ai_explanation: String,
    pub relationship_count: i32,
}

#[derive(Serialize)]
pub struct PublicCredentialInfo {
    pub credential_type: CredentialType,
    pub proof_hash: String,
    pub issued_at: Option<chrono::DateTime<chrono::Utc>>,
    pub expires_at: Option<chrono::DateTime<chrono::Utc>>,
}

pub async fn get_wallet_status(
    State(state): State<AppState>,
    Path(wallet): Path<String>,
) -> Result<Json<ApiResponse<WalletStatusResponse>>, ApiError> {
    let user = sqlx::query_as::<_, crate::models::User>(
        "SELECT * FROM users WHERE wallet_address = $1",
    )
    .bind(&wallet)
    .fetch_optional(&state.db)
    .await
    .map_err(|e| crate::utils::internal_error(&e.to_string()))?;

    let user = match user {
        Some(u) => u,
        None => {
            let assessment = state.fraud_service.assess_wallet_risk(&wallet, 0, 0, false, 0, 0);
            return Ok(Json(ApiResponse::new(WalletStatusResponse {
                wallet_address: wallet,
                is_registered: false,
                display_name: None,
                verified_credentials: vec![],
                credential_count: 0,
                verified_count: 0,
                risk_level: assessment.risk_level,
                risk_score: assessment.risk_score,
                trustellar_badge: false,
                ai_explanation: assessment.explanation,
                relationship_count: 0,
            })));
        }
    };

    let credentials = sqlx::query_as::<_, Credential>(
        "SELECT * FROM credentials WHERE user_id = $1 AND status = 'verified'",
    )
    .bind(user.id)
    .fetch_all(&state.db)
    .await
    .unwrap_or_default();

    let fraud_alerts = sqlx::query_as::<_, FraudAlert>(
        "SELECT * FROM fraud_alerts WHERE wallet_address = $1 AND is_resolved = false",
    )
    .bind(&wallet)
    .fetch_all(&state.db)
    .await
    .unwrap_or_default();

    let relationship_count: i64 = sqlx::query_scalar(
        "SELECT COUNT(*) FROM relationship_proofs WHERE (initiator_id = $1 OR counterparty_id = $1) AND status = 'verified'",
    )
    .bind(user.id)
    .fetch_one(&state.db)
    .await
    .unwrap_or(0);

    let account_age = (chrono::Utc::now() - user.created_at).num_days() as i32;
    let verified_count = credentials.len() as i32;

    let assessment = state.fraud_service.assess_wallet_risk(
        &wallet,
        verified_count,
        verified_count,
        !fraud_alerts.is_empty(),
        account_age,
        0,
    );

    let public_creds: Vec<PublicCredentialInfo> = credentials
        .iter()
        .map(|c| PublicCredentialInfo {
            credential_type: c.credential_type.clone(),
            proof_hash: c.proof_hash.clone(),
            issued_at: c.issued_at,
            expires_at: c.expires_at,
        })
        .collect();

    let trustellar_badge = verified_count >= 2
        && assessment.risk_level == RiskLevel::Low
        && fraud_alerts.is_empty();

    Ok(Json(ApiResponse::new(WalletStatusResponse {
        wallet_address: wallet,
        is_registered: true,
        display_name: user.display_name,
        verified_credentials: public_creds,
        credential_count: verified_count,
        verified_count,
        risk_level: assessment.risk_level,
        risk_score: assessment.risk_score,
        trustellar_badge,
        ai_explanation: assessment.explanation,
        relationship_count: relationship_count as i32,
    })))
}

pub async fn get_wallet_risk(
    State(state): State<AppState>,
    Path(wallet): Path<String>,
) -> Result<Json<ApiResponse<crate::services::fraud_intelligence::RiskAssessment>>, ApiError> {
    let user = sqlx::query_as::<_, crate::models::User>(
        "SELECT * FROM users WHERE wallet_address = $1",
    )
    .bind(&wallet)
    .fetch_optional(&state.db)
    .await
    .map_err(|e| crate::utils::internal_error(&e.to_string()))?;

    let (cred_count, verified_count, has_alerts, age, failures) = match user {
        Some(ref u) => {
            let creds: i64 = sqlx::query_scalar(
                "SELECT COUNT(*) FROM credentials WHERE user_id = $1",
            )
            .bind(u.id)
            .fetch_one(&state.db)
            .await
            .unwrap_or(0);

            let verified: i64 = sqlx::query_scalar(
                "SELECT COUNT(*) FROM credentials WHERE user_id = $1 AND status = 'verified'",
            )
            .bind(u.id)
            .fetch_one(&state.db)
            .await
            .unwrap_or(0);

            let alerts: i64 = sqlx::query_scalar(
                "SELECT COUNT(*) FROM fraud_alerts WHERE wallet_address = $1 AND is_resolved = false",
            )
            .bind(&wallet)
            .fetch_one(&state.db)
            .await
            .unwrap_or(0);

            let age = (chrono::Utc::now() - u.created_at).num_days() as i32;

            let failures: i64 = sqlx::query_scalar(
                "SELECT COUNT(*) FROM transaction_intents WHERE sender_id = $1 AND allowed = false AND created_at > NOW() - INTERVAL '30 days'",
            )
            .bind(u.id)
            .fetch_one(&state.db)
            .await
            .unwrap_or(0);

            (creds as i32, verified as i32, alerts > 0, age, failures as i32)
        }
        None => (0, 0, false, 0, 0),
    };

    let assessment = state.fraud_service.assess_wallet_risk(
        &wallet,
        cred_count,
        verified_count,
        has_alerts,
        age,
        failures,
    );

    let risk_check = sqlx::query_as::<_, RiskCheck>(
        "INSERT INTO risk_checks (wallet_address, risk_level, risk_score, factors, ai_explanation)
         VALUES ($1, $2, $3, $4, $5) RETURNING *",
    )
    .bind(&wallet)
    .bind(&assessment.risk_level)
    .bind(assessment.risk_score)
    .bind(serde_json::to_value(&assessment.factors).unwrap_or_default())
    .bind(&assessment.explanation)
    .fetch_one(&state.db)
    .await
    .ok();

    if let Some(rc) = risk_check {
        log_audit(
            &state.db,
            None,
            "risk_check",
            "risk_check",
            Some(rc.id),
            None,
        )
        .await
        .ok();
    }

    Ok(Json(ApiResponse::new(assessment)))
}

#[derive(serde::Deserialize)]
pub struct RiskCheckRequest {
    pub sender_wallet: String,
    pub receiver_wallet: String,
    pub intent_type: Option<String>,
    pub amount: Option<String>,
}

#[derive(Serialize)]
pub struct FullRiskCheckResponse {
    pub sender: WalletStatusResponse,
    pub receiver: WalletStatusResponse,
    pub overall_risk: RiskLevel,
    pub ai_explanation: String,
    pub warnings: Vec<String>,
    pub proceed_recommended: bool,
}

pub async fn full_risk_check(
    State(state): State<AppState>,
    Extension(auth): Extension<AuthUser>,
    Json(body): Json<RiskCheckRequest>,
) -> Result<Json<ApiResponse<FullRiskCheckResponse>>, ApiError> {
    let sender_status = get_wallet_status_inner(&state, &body.sender_wallet).await;
    let receiver_status = get_wallet_status_inner(&state, &body.receiver_wallet).await;

    let mut warnings = Vec::new();
    let overall_risk = match (&sender_status.risk_level, &receiver_status.risk_level) {
        (RiskLevel::Critical, _) | (_, RiskLevel::Critical) => RiskLevel::Critical,
        (RiskLevel::High, _) | (_, RiskLevel::High) => RiskLevel::High,
        (RiskLevel::Medium, _) | (_, RiskLevel::Medium) => RiskLevel::Medium,
        _ => RiskLevel::Low,
    };

    if !receiver_status.is_registered {
        warnings.push("Receiver wallet is not registered on Trustellar".into());
    }
    if receiver_status.verified_count == 0 {
        warnings.push("Receiver has no verified credentials".into());
    }
    if sender_status.risk_score > 50 {
        warnings.push("Sender wallet has elevated risk score".into());
    }

    let proceed = overall_risk != RiskLevel::Critical && overall_risk != RiskLevel::High;

    let explanation = format!(
        "Risk assessment for transaction from {} to {}. Sender risk: {:?} (score: {}). Receiver risk: {:?} (score: {}). Overall: {:?}. {}",
        truncate_wallet(&body.sender_wallet),
        truncate_wallet(&body.receiver_wallet),
        sender_status.risk_level,
        sender_status.risk_score,
        receiver_status.risk_level,
        receiver_status.risk_score,
        overall_risk,
        if proceed { "Proceed with standard caution." } else { "Strongly recommend not proceeding." }
    );

    log_audit(
        &state.db,
        Some(auth.id),
        "full_risk_check",
        "risk_check",
        None,
        Some(serde_json::json!({"sender": body.sender_wallet, "receiver": body.receiver_wallet})),
    )
    .await
    .ok();

    Ok(Json(ApiResponse::new(FullRiskCheckResponse {
        sender: sender_status,
        receiver: receiver_status,
        overall_risk,
        ai_explanation: explanation,
        warnings,
        proceed_recommended: proceed,
    })))
}

async fn get_wallet_status_inner(state: &AppState, wallet: &str) -> WalletStatusResponse {
    let result = get_wallet_status(
        State(state.clone()),
        Path(wallet.to_string()),
    )
    .await;

    match result {
        Ok(Json(resp)) => resp.data,
        Err(_) => WalletStatusResponse {
            wallet_address: wallet.to_string(),
            is_registered: false,
            display_name: None,
            verified_credentials: vec![],
            credential_count: 0,
            verified_count: 0,
            risk_level: RiskLevel::High,
            risk_score: 50,
            trustellar_badge: false,
            ai_explanation: "Unable to assess wallet".into(),
            relationship_count: 0,
        },
    }
}

fn truncate_wallet(wallet: &str) -> String {
    if wallet.len() > 12 {
        format!("{}...{}", &wallet[..6], &wallet[wallet.len() - 4..])
    } else {
        wallet.to_string()
    }
}

#[derive(serde::Deserialize)]
pub struct VerifyProofRequest {
    pub proof_hash: String,
    pub wallet_address: String,
}

#[derive(Serialize)]
pub struct VerifyProofResponse {
    pub valid: bool,
    pub credential_type: Option<CredentialType>,
    pub issued_at: Option<chrono::DateTime<chrono::Utc>>,
    pub status: Option<String>,
}

pub async fn verify_proof(
    State(state): State<AppState>,
    Json(body): Json<VerifyProofRequest>,
) -> Result<Json<ApiResponse<VerifyProofResponse>>, ApiError> {
    let credential = sqlx::query_as::<_, Credential>(
        "SELECT c.* FROM credentials c
         JOIN users u ON c.user_id = u.id
         WHERE c.proof_hash = $1 AND u.wallet_address = $2 AND c.status = 'verified'",
    )
    .bind(&body.proof_hash)
    .bind(&body.wallet_address)
    .fetch_optional(&state.db)
    .await
    .map_err(|e| crate::utils::internal_error(&e.to_string()))?;

    match credential {
        Some(c) => Ok(Json(ApiResponse::new(VerifyProofResponse {
            valid: true,
            credential_type: Some(c.credential_type),
            issued_at: c.issued_at,
            status: Some("verified".into()),
        }))),
        None => Ok(Json(ApiResponse::new(VerifyProofResponse {
            valid: false,
            credential_type: None,
            issued_at: None,
            status: None,
        }))),
    }
}
