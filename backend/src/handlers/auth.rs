use axum::{
    extract::{Extension, State},
    http::StatusCode,
    Json,
};
use chrono::{Duration, Utc};
use serde::{Deserialize, Serialize};
use uuid::Uuid;

use crate::auth::{create_jwt, generate_nonce, verify_stellar_signature};
use crate::middleware::auth::AuthUser;
use crate::models::User;
use crate::services::fraud_intelligence::log_audit;
use crate::utils::{ApiError, ApiResponse};
use crate::AppState;

#[derive(Deserialize)]
pub struct NonceRequest {
    pub wallet_address: String,
}

#[derive(Serialize)]
pub struct NonceResponse {
    pub nonce: String,
    pub message: String,
    pub expires_at: String,
}

pub async fn request_nonce(
    State(state): State<AppState>,
    Json(body): Json<NonceRequest>,
) -> Result<Json<ApiResponse<NonceResponse>>, ApiError> {
    if body.wallet_address.len() < 56 {
        return Err(crate::utils::validation_error("Invalid Stellar wallet address"));
    }

    let nonce = generate_nonce();
    let expires_at = Utc::now() + Duration::minutes(5);
    let message = format!(
        "Trustellar Authentication\nWallet: {}\nNonce: {}\nTimestamp: {}",
        body.wallet_address,
        nonce,
        Utc::now().to_rfc3339()
    );

    sqlx::query(
        "INSERT INTO auth_nonces (wallet_address, nonce, expires_at) VALUES ($1, $2, $3)",
    )
    .bind(&body.wallet_address)
    .bind(&nonce)
    .bind(expires_at)
    .execute(&state.db)
    .await
    .map_err(|e| crate::utils::internal_error(&e.to_string()))?;

    Ok(Json(ApiResponse::new(NonceResponse {
        nonce,
        message,
        expires_at: expires_at.to_rfc3339(),
    })))
}

#[derive(Deserialize)]
pub struct VerifyRequest {
    pub wallet_address: String,
    pub signature: String,
    pub nonce: String,
    pub message: String,
}

#[derive(Serialize)]
pub struct AuthResponse {
    pub token: String,
    pub user: User,
}

pub async fn verify_signature(
    State(state): State<AppState>,
    Json(body): Json<VerifyRequest>,
) -> Result<Json<ApiResponse<AuthResponse>>, ApiError> {
    let nonce_row: Option<(String, chrono::DateTime<Utc>, bool)> = sqlx::query_as(
        "SELECT nonce, expires_at, used FROM auth_nonces WHERE nonce = $1 AND wallet_address = $2",
    )
    .bind(&body.nonce)
    .bind(&body.wallet_address)
    .fetch_optional(&state.db)
    .await
    .map_err(|e| crate::utils::internal_error(&e.to_string()))?;

    let (_, expires_at, used) = nonce_row.ok_or_else(|| {
        crate::utils::validation_error("Invalid or expired nonce")
    })?;

    if used {
        return Err(crate::utils::validation_error("Nonce already used"));
    }
    if Utc::now() > expires_at {
        return Err(crate::utils::validation_error("Nonce expired"));
    }

    let expected_prefix = format!(
        "Trustellar Authentication\nWallet: {}\nNonce: {}",
        body.wallet_address,
        body.nonce,
    );

    if !body.message.starts_with(&expected_prefix) {
        return Err(crate::utils::validation_error("Invalid authentication message"));
    }

    let valid = verify_stellar_signature(&body.wallet_address, &body.message, &body.signature)
        .map_err(|e| crate::utils::validation_error(&e))?;

    if !valid {
        return Err(crate::utils::validation_error("Invalid signature"));
    }

    sqlx::query("UPDATE auth_nonces SET used = true WHERE nonce = $1")
        .bind(&body.nonce)
        .execute(&state.db)
        .await
        .ok();

    let user = sqlx::query_as::<_, User>(
        "SELECT * FROM users WHERE wallet_address = $1",
    )
    .bind(&body.wallet_address)
    .fetch_optional(&state.db)
    .await
    .map_err(|e| crate::utils::internal_error(&e.to_string()))?;

    let user = match user {
        Some(u) => {
            sqlx::query("UPDATE users SET last_login_at = NOW() WHERE id = $1")
                .bind(u.id)
                .execute(&state.db)
                .await
                .ok();
            u
        }
        None => {
            sqlx::query_as::<_, User>(
                "INSERT INTO users (wallet_address) VALUES ($1) RETURNING *",
            )
            .bind(&body.wallet_address)
            .fetch_one(&state.db)
            .await
            .map_err(|e| crate::utils::internal_error(&e.to_string()))?
        }
    };

    if user.is_suspended {
        return Err(ApiError {
            error: "Account suspended".into(),
            code: "FORBIDDEN".into(),
        });
    }

    let token = create_jwt(
        user.id,
        &user.wallet_address,
        &user.role,
        &state.jwt_secret,
        state.jwt_expiry_hours,
    )
    .map_err(|e| crate::utils::internal_error(&e.to_string()))?;

    log_audit(
        &state.db,
        Some(user.id),
        "login",
        "user",
        Some(user.id),
        None,
    )
    .await
    .ok();

    Ok(Json(ApiResponse::new(AuthResponse { token, user })))
}

pub async fn get_me(
    State(state): State<AppState>,
    Extension(auth): Extension<AuthUser>,
) -> Result<Json<ApiResponse<User>>, ApiError> {
    let user = sqlx::query_as::<_, User>("SELECT * FROM users WHERE id = $1")
        .bind(auth.id)
        .fetch_one(&state.db)
        .await
        .map_err(|_| crate::utils::not_found("User not found"))?;

    Ok(Json(ApiResponse::new(user)))
}

#[derive(Serialize)]
pub struct DashboardData {
    pub user: User,
    pub credentials: Vec<crate::models::Credential>,
    pub credential_requests: Vec<crate::models::CredentialRequest>,
    pub relationship_proofs: Vec<crate::models::RelationshipProof>,
    pub recent_intents: Vec<crate::models::TransactionIntent>,
    pub risk_alerts: Vec<crate::models::FraudAlert>,
    pub verification_summary: VerificationSummary,
}

#[derive(Serialize)]
pub struct VerificationSummary {
    pub total_credentials: i32,
    pub verified_credentials: i32,
    pub pending_requests: i32,
    pub relationship_proofs: i32,
    pub risk_level: crate::models::RiskLevel,
}

pub async fn get_dashboard(
    State(state): State<AppState>,
    Extension(auth): Extension<AuthUser>,
) -> Result<Json<ApiResponse<DashboardData>>, ApiError> {
    let user = sqlx::query_as::<_, User>("SELECT * FROM users WHERE id = $1")
        .bind(auth.id)
        .fetch_one(&state.db)
        .await
        .map_err(|_| crate::utils::not_found("User not found"))?;

    let credentials = sqlx::query_as::<_, crate::models::Credential>(
        "SELECT * FROM credentials WHERE user_id = $1 ORDER BY created_at DESC",
    )
    .bind(auth.id)
    .fetch_all(&state.db)
    .await
    .unwrap_or_default();

    let credential_requests = sqlx::query_as::<_, crate::models::CredentialRequest>(
        "SELECT * FROM credential_requests WHERE user_id = $1 ORDER BY created_at DESC LIMIT 10",
    )
    .bind(auth.id)
    .fetch_all(&state.db)
    .await
    .unwrap_or_default();

    let relationship_proofs = sqlx::query_as::<_, crate::models::RelationshipProof>(
        "SELECT * FROM relationship_proofs WHERE initiator_id = $1 OR counterparty_id = $1 ORDER BY created_at DESC",
    )
    .bind(auth.id)
    .fetch_all(&state.db)
    .await
    .unwrap_or_default();

    let recent_intents = sqlx::query_as::<_, crate::models::TransactionIntent>(
        "SELECT * FROM transaction_intents WHERE sender_id = $1 ORDER BY created_at DESC LIMIT 10",
    )
    .bind(auth.id)
    .fetch_all(&state.db)
    .await
    .unwrap_or_default();

    let risk_alerts = sqlx::query_as::<_, crate::models::FraudAlert>(
        "SELECT * FROM fraud_alerts WHERE wallet_address = $1 AND is_resolved = false ORDER BY created_at DESC",
    )
    .bind(&auth.wallet)
    .fetch_all(&state.db)
    .await
    .unwrap_or_default();

    let verified_count = credentials.iter().filter(|c| c.status == crate::models::CredentialStatus::Verified).count() as i32;
    let pending_count = credential_requests.iter().filter(|r| r.status == crate::models::CredentialStatus::Pending).count() as i32;

    let assessment = state.fraud_service.assess_wallet_risk(
        &auth.wallet,
        credentials.len() as i32,
        verified_count,
        !risk_alerts.is_empty(),
        30,
        0,
    );

    Ok(Json(ApiResponse::new(DashboardData {
        user,
        credentials,
        credential_requests,
        relationship_proofs,
        recent_intents,
        risk_alerts,
        verification_summary: VerificationSummary {
            total_credentials: credentials.len() as i32,
            verified_credentials: verified_count,
            pending_requests: pending_count,
            relationship_proofs: relationship_proofs.len() as i32,
            risk_level: assessment.risk_level,
        },
    })))
}
