use axum::{
    extract::{Extension, State},
    Json,
};
use chrono::Utc;
use serde::{Deserialize, Serialize};
use uuid::Uuid;

use crate::auth::generate_proof_hash;
use crate::middleware::auth::AuthUser;
use crate::models::{Credential, CredentialRequest, CredentialStatus, CredentialType};
use crate::services::fraud_intelligence::log_audit;
use crate::utils::{ApiError, ApiResponse};
use crate::AppState;

#[derive(Deserialize)]
pub struct CreateCredentialRequest {
    pub credential_type: CredentialType,
    pub document_hash: Option<String>,
    pub submitted_data: Option<serde_json::Value>,
}

pub async fn list_credentials(
    State(state): State<AppState>,
    Extension(auth): Extension<AuthUser>,
) -> Result<Json<ApiResponse<Vec<Credential>>>, ApiError> {
    let credentials = sqlx::query_as::<_, Credential>(
        "SELECT * FROM credentials WHERE user_id = $1 ORDER BY created_at DESC",
    )
    .bind(auth.id)
    .fetch_all(&state.db)
    .await
    .map_err(|e| crate::utils::internal_error(&e.to_string()))?;

    Ok(Json(ApiResponse::new(credentials)))
}

pub async fn list_credential_requests(
    State(state): State<AppState>,
    Extension(auth): Extension<AuthUser>,
) -> Result<Json<ApiResponse<Vec<CredentialRequest>>>, ApiError> {
    let requests = sqlx::query_as::<_, CredentialRequest>(
        "SELECT * FROM credential_requests WHERE user_id = $1 ORDER BY created_at DESC",
    )
    .bind(auth.id)
    .fetch_all(&state.db)
    .await
    .map_err(|e| crate::utils::internal_error(&e.to_string()))?;

    Ok(Json(ApiResponse::new(requests)))
}

pub async fn create_credential_request(
    State(state): State<AppState>,
    Extension(auth): Extension<AuthUser>,
    Json(body): Json<CreateCredentialRequest>,
) -> Result<Json<ApiResponse<CredentialRequest>>, ApiError> {
    let request = sqlx::query_as::<_, CredentialRequest>(
        "INSERT INTO credential_requests (user_id, credential_type, document_hash, submitted_data)
         VALUES ($1, $2, $3, $4) RETURNING *",
    )
    .bind(auth.id)
    .bind(&body.credential_type)
    .bind(&body.document_hash)
    .bind(&body.submitted_data)
    .fetch_one(&state.db)
    .await
    .map_err(|e| crate::utils::internal_error(&e.to_string()))?;

    log_audit(
        &state.db,
        Some(auth.id),
        "create_credential_request",
        "credential_request",
        Some(request.id),
        Some(serde_json::json!({"type": body.credential_type})),
    )
    .await
    .ok();

    Ok(Json(ApiResponse::new(request)))
}

#[derive(Deserialize)]
pub struct ReviewRequest {
    pub status: CredentialStatus,
    pub rejection_reason: Option<String>,
}

pub async fn review_credential_request(
    State(state): State<AppState>,
    Extension(auth): Extension<AuthUser>,
    Path(request_id): Path<Uuid>,
    Json(body): Json<ReviewRequest>,
) -> Result<Json<ApiResponse<CredentialRequest>>, ApiError> {
    let request = sqlx::query_as::<_, CredentialRequest>(
        "SELECT * FROM credential_requests WHERE id = $1",
    )
    .bind(request_id)
    .fetch_optional(&state.db)
    .await
    .map_err(|e| crate::utils::internal_error(&e.to_string()))?
    .ok_or_else(|| crate::utils::not_found("Credential request not found"))?;

    let updated = sqlx::query_as::<_, CredentialRequest>(
        "UPDATE credential_requests SET status = $1, rejection_reason = $2, reviewed_at = NOW(), reviewed_by = $3
         WHERE id = $4 RETURNING *",
    )
    .bind(&body.status)
    .bind(&body.rejection_reason)
    .bind(auth.id)
    .bind(request_id)
    .fetch_one(&state.db)
    .await
    .map_err(|e| crate::utils::internal_error(&e.to_string()))?;

    if body.status == CredentialStatus::Verified {
        let proof_hash = generate_proof_hash(&format!(
            "{}:{}:{}",
            request.user_id,
            request.credential_type.display_name(),
            Utc::now().timestamp()
        ));

        sqlx::query(
            "INSERT INTO credentials (user_id, credential_type, status, issuer_id, proof_hash, issued_at, expires_at)
             VALUES ($1, $2, 'verified', $3, $4, NOW(), NOW() + INTERVAL '1 year')",
        )
        .bind(request.user_id)
        .bind(&request.credential_type)
        .bind(auth.id)
        .bind(&proof_hash)
        .execute(&state.db)
        .await
        .map_err(|e| crate::utils::internal_error(&e.to_string()))?;
    }

    log_audit(
        &state.db,
        Some(auth.id),
        "review_credential",
        "credential_request",
        Some(request_id),
        Some(serde_json::json!({"status": body.status})),
    )
    .await
    .ok();

    Ok(Json(ApiResponse::new(updated)))
}

pub async fn revoke_credential(
    State(state): State<AppState>,
    Extension(auth): Extension<AuthUser>,
    Path(credential_id): Path<Uuid>,
    Json(body): Json<serde_json::Value>,
) -> Result<Json<ApiResponse<Credential>>, ApiError> {
    let reason = body.get("reason").and_then(|v| v.as_str()).unwrap_or("Revoked by admin");

    let credential = sqlx::query_as::<_, Credential>(
        "UPDATE credentials SET status = 'revoked', revoked_at = NOW(), revocation_reason = $1
         WHERE id = $2 RETURNING *",
    )
    .bind(reason)
    .bind(credential_id)
    .fetch_one(&state.db)
    .await
    .map_err(|e| crate::utils::internal_error(&e.to_string()))?;

    log_audit(
        &state.db,
        Some(auth.id),
        "revoke_credential",
        "credential",
        Some(credential_id),
        Some(serde_json::json!({"reason": reason})),
    )
    .await
    .ok();

    Ok(Json(ApiResponse::new(credential)))
}

#[derive(Serialize)]
pub struct PublicCredential {
    pub credential_type: CredentialType,
    pub status: CredentialStatus,
    pub proof_hash: String,
    pub issued_at: Option<chrono::DateTime<chrono::Utc>>,
    pub expires_at: Option<chrono::DateTime<chrono::Utc>>,
}

pub async fn get_wallet_credentials(
    State(state): State<AppState>,
    Path(wallet): Path<String>,
) -> Result<Json<ApiResponse<Vec<PublicCredential>>>, ApiError> {
    let user = sqlx::query_as::<_, crate::models::User>(
        "SELECT * FROM users WHERE wallet_address = $1",
    )
    .bind(&wallet)
    .fetch_optional(&state.db)
    .await
    .map_err(|e| crate::utils::internal_error(&e.to_string()))?;

    let user = match user {
        Some(u) => u,
        None => return Ok(Json(ApiResponse::new(vec![]))),
    };

    let credentials = sqlx::query_as::<_, Credential>(
        "SELECT * FROM credentials WHERE user_id = $1 AND status = 'verified' ORDER BY created_at DESC",
    )
    .bind(user.id)
    .fetch_all(&state.db)
    .await
    .map_err(|e| crate::utils::internal_error(&e.to_string()))?;

    let public: Vec<PublicCredential> = credentials
        .into_iter()
        .map(|c| PublicCredential {
            credential_type: c.credential_type,
            status: c.status,
            proof_hash: c.proof_hash,
            issued_at: c.issued_at,
            expires_at: c.expires_at,
        })
        .collect();

    Ok(Json(ApiResponse::new(public)))
}

pub async fn get_pending_requests(
    State(state): State<AppState>,
    Extension(_auth): Extension<AuthUser>,
) -> Result<Json<ApiResponse<Vec<CredentialRequest>>>, ApiError> {
    let requests = sqlx::query_as::<_, CredentialRequest>(
        "SELECT * FROM credential_requests WHERE status = 'pending' ORDER BY created_at ASC",
    )
    .fetch_all(&state.db)
    .await
    .map_err(|e| crate::utils::internal_error(&e.to_string()))?;

    Ok(Json(ApiResponse::new(requests)))
}
