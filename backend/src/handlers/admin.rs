use axum::{
    extract::{Extension, Path, State},
    Json,
};
use serde::{Deserialize, Serialize};
use uuid::Uuid;

use crate::middleware::auth::AuthUser;
use crate::models::{AuditLog, FraudAlert, User, VerifierProfile, VerifierStatus};
use crate::services::fraud_intelligence::log_audit;
use crate::utils::{ApiError, ApiResponse};
use crate::AppState;

pub async fn list_users(
    State(state): State<AppState>,
    Extension(_auth): Extension<AuthUser>,
) -> Result<Json<ApiResponse<Vec<User>>>, ApiError> {
    let users = sqlx::query_as::<_, User>(
        "SELECT * FROM users ORDER BY created_at DESC LIMIT 100",
    )
    .fetch_all(&state.db)
    .await
    .map_err(|e| crate::utils::internal_error(&e.to_string()))?;

    Ok(Json(ApiResponse::new(users)))
}

#[derive(Deserialize)]
pub struct SuspendUserRequest {
    pub suspended: bool,
    pub reason: Option<String>,
}

pub async fn suspend_user(
    State(state): State<AppState>,
    Extension(auth): Extension<AuthUser>,
    Path(user_id): Path<Uuid>,
    Json(body): Json<SuspendUserRequest>,
) -> Result<Json<ApiResponse<User>>, ApiError> {
    let user = sqlx::query_as::<_, User>(
        "UPDATE users SET is_suspended = $1 WHERE id = $2 RETURNING *",
    )
    .bind(body.suspended)
    .bind(user_id)
    .fetch_one(&state.db)
    .await
    .map_err(|e| crate::utils::internal_error(&e.to_string()))?;

    log_audit(
        &state.db,
        Some(auth.id),
        if body.suspended { "suspend_user" } else { "unsuspend_user" },
        "user",
        Some(user_id),
        body.reason.map(|r| serde_json::json!({"reason": r})),
    )
    .await
    .ok();

    Ok(Json(ApiResponse::new(user)))
}

pub async fn list_verifiers(
    State(state): State<AppState>,
    Extension(_auth): Extension<AuthUser>,
) -> Result<Json<ApiResponse<Vec<VerifierProfile>>>, ApiError> {
    let verifiers = sqlx::query_as::<_, VerifierProfile>(
        "SELECT * FROM verifier_profiles ORDER BY created_at DESC",
    )
    .fetch_all(&state.db)
    .await
    .map_err(|e| crate::utils::internal_error(&e.to_string()))?;

    Ok(Json(ApiResponse::new(verifiers)))
}

#[derive(Deserialize)]
pub struct ApproveVerifierRequest {
    pub status: VerifierStatus,
}

pub async fn approve_verifier(
    State(state): State<AppState>,
    Extension(auth): Extension<AuthUser>,
    Path(verifier_id): Path<Uuid>,
    Json(body): Json<ApproveVerifierRequest>,
) -> Result<Json<ApiResponse<VerifierProfile>>, ApiError> {
    let verifier = sqlx::query_as::<_, VerifierProfile>(
        "UPDATE verifier_profiles SET status = $1, approved_by = $2, approved_at = NOW()
         WHERE id = $3 RETURNING *",
    )
    .bind(&body.status)
    .bind(auth.id)
    .bind(verifier_id)
    .fetch_one(&state.db)
    .await
    .map_err(|e| crate::utils::internal_error(&e.to_string()))?;

    if body.status == VerifierStatus::Approved {
        sqlx::query("UPDATE users SET role = 'verifier' WHERE id = $1")
            .bind(verifier.user_id)
            .execute(&state.db)
            .await
            .ok();
    }

    log_audit(
        &state.db,
        Some(auth.id),
        "approve_verifier",
        "verifier_profile",
        Some(verifier_id),
        Some(serde_json::json!({"status": body.status})),
    )
    .await
    .ok();

    Ok(Json(ApiResponse::new(verifier)))
}

pub async fn list_fraud_alerts(
    State(state): State<AppState>,
    Extension(_auth): Extension<AuthUser>,
) -> Result<Json<ApiResponse<Vec<FraudAlert>>>, ApiError> {
    let alerts = sqlx::query_as::<_, FraudAlert>(
        "SELECT * FROM fraud_alerts ORDER BY created_at DESC LIMIT 100",
    )
    .fetch_all(&state.db)
    .await
    .map_err(|e| crate::utils::internal_error(&e.to_string()))?;

    Ok(Json(ApiResponse::new(alerts)))
}

pub async fn list_audit_logs(
    State(state): State<AppState>,
    Extension(_auth): Extension<AuthUser>,
) -> Result<Json<ApiResponse<Vec<AuditLog>>>, ApiError> {
    let logs = sqlx::query_as::<_, AuditLog>(
        "SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 200",
    )
    .fetch_all(&state.db)
    .await
    .map_err(|e| crate::utils::internal_error(&e.to_string()))?;

    Ok(Json(ApiResponse::new(logs)))
}

#[derive(Serialize)]
pub struct AdminStats {
    pub total_users: i64,
    pub total_credentials: i64,
    pub pending_requests: i64,
    pub active_verifiers: i64,
    pub unresolved_alerts: i64,
    pub total_intent_checks: i64,
}

pub async fn get_admin_stats(
    State(state): State<AppState>,
    Extension(_auth): Extension<AuthUser>,
) -> Result<Json<ApiResponse<AdminStats>>, ApiError> {
    let total_users: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM users")
        .fetch_one(&state.db).await.unwrap_or(0);
    let total_credentials: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM credentials")
        .fetch_one(&state.db).await.unwrap_or(0);
    let pending_requests: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM credential_requests WHERE status = 'pending'")
        .fetch_one(&state.db).await.unwrap_or(0);
    let active_verifiers: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM verifier_profiles WHERE status = 'approved'")
        .fetch_one(&state.db).await.unwrap_or(0);
    let unresolved_alerts: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM fraud_alerts WHERE is_resolved = false")
        .fetch_one(&state.db).await.unwrap_or(0);
    let total_intent_checks: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM transaction_intents")
        .fetch_one(&state.db).await.unwrap_or(0);

    Ok(Json(ApiResponse::new(AdminStats {
        total_users,
        total_credentials,
        pending_requests,
        active_verifiers,
        unresolved_alerts,
        total_intent_checks,
    })))
}

#[derive(Serialize)]
pub struct VerifierStats {
    pub pending_reviews: i64,
    pub approved_today: i64,
    pub rejected_today: i64,
    pub total_issued: i64,
}

pub async fn get_verifier_stats(
    State(state): State<AppState>,
    Extension(auth): Extension<AuthUser>,
) -> Result<Json<ApiResponse<VerifierStats>>, ApiError> {
    let pending: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM credential_requests WHERE status = 'pending'")
        .fetch_one(&state.db).await.unwrap_or(0);
    let approved: i64 = sqlx::query_scalar(
        "SELECT COUNT(*) FROM credential_requests WHERE reviewed_by = $1 AND status = 'verified' AND reviewed_at > CURRENT_DATE",
    )
    .bind(auth.id)
    .fetch_one(&state.db).await.unwrap_or(0);
    let rejected: i64 = sqlx::query_scalar(
        "SELECT COUNT(*) FROM credential_requests WHERE reviewed_by = $1 AND status = 'rejected' AND reviewed_at > CURRENT_DATE",
    )
    .bind(auth.id)
    .fetch_one(&state.db).await.unwrap_or(0);
    let total: i64 = sqlx::query_scalar(
        "SELECT COUNT(*) FROM credentials WHERE issuer_id = $1",
    )
    .bind(auth.id)
    .fetch_one(&state.db).await.unwrap_or(0);

    Ok(Json(ApiResponse::new(VerifierStats {
        pending_reviews: pending,
        approved_today: approved,
        rejected_today: rejected,
        total_issued: total,
    })))
}

pub async fn update_profile(
    State(state): State<AppState>,
    Extension(auth): Extension<AuthUser>,
    Json(body): Json<serde_json::Value>,
) -> Result<Json<ApiResponse<User>>, ApiError> {
    let display_name = body.get("display_name").and_then(|v| v.as_str());
    let email = body.get("email").and_then(|v| v.as_str());

    let user = sqlx::query_as::<_, User>(
        "UPDATE users SET display_name = COALESCE($1, display_name), email = COALESCE($2, email) WHERE id = $3 RETURNING *",
    )
    .bind(display_name)
    .bind(email)
    .bind(auth.id)
    .fetch_one(&state.db)
    .await
    .map_err(|e| crate::utils::internal_error(&e.to_string()))?;

    Ok(Json(ApiResponse::new(user)))
}

pub async fn list_intent_rules(
    State(state): State<AppState>,
) -> Result<Json<ApiResponse<Vec<crate::models::IntentRule>>>, ApiError> {
    let rules = sqlx::query_as::<_, crate::models::IntentRule>(
        "SELECT * FROM intent_rules WHERE is_active = true ORDER BY intent_type",
    )
    .fetch_all(&state.db)
    .await
    .map_err(|e| crate::utils::internal_error(&e.to_string()))?;

    Ok(Json(ApiResponse::new(rules)))
}
