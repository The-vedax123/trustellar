use axum::{
    extract::{Extension, Path, State},
    http::header,
    Json,
};
use serde::{Deserialize, Serialize};
use uuid::Uuid;

use crate::auth::{generate_proof_hash, verify_jwt};
use crate::middleware::auth::AuthUser;
use crate::models::{
    Credential, CredentialType, IntentRule, IntentType, RelationshipProof, RelationshipType,
    TransactionIntent,
};
use crate::services::fraud_intelligence::log_audit;
use crate::utils::{ApiError, ApiResponse};
use crate::AppState;

#[derive(Deserialize)]
pub struct IntentCheckRequest {
    pub receiver_wallet: String,
    pub intent_type: IntentType,
    pub amount: Option<String>,
    pub asset_code: Option<String>,
    pub sender_wallet: Option<String>,
}

#[derive(Serialize)]
pub struct IntentCheckResponse {
    pub intent: TransactionIntent,
    pub allowed: bool,
    pub risk_level: crate::models::RiskLevel,
    pub required_credentials: Vec<CredentialType>,
    pub missing_credentials: Vec<CredentialType>,
    pub sender_status: WalletStatus,
    pub receiver_status: WalletStatus,
    pub ai_explanation: String,
    pub warnings: Vec<String>,
}

#[derive(Serialize)]
pub struct WalletStatus {
    pub wallet_address: String,
    pub verified_credentials: Vec<CredentialType>,
    pub credential_count: i32,
}

pub async fn check_intent_public(
    State(state): State<AppState>,
    headers: axum::http::HeaderMap,
    Json(body): Json<IntentCheckRequest>,
) -> Result<Json<ApiResponse<IntentCheckResponse>>, ApiError> {
    let auth = if let Some(auth_header) = headers
        .get(header::AUTHORIZATION)
        .and_then(|h| h.to_str().ok())
        .and_then(|h| h.strip_prefix("Bearer "))
    {
        let claims = verify_jwt(auth_header, &state.jwt_secret)
            .map_err(|_| crate::utils::validation_error("Invalid authentication token"))?;
        AuthUser {
            id: claims.sub,
            wallet: claims.wallet,
            role: claims.role,
        }
    } else {
        let sender_wallet = body.sender_wallet.clone().ok_or_else(|| {
            crate::utils::validation_error(
                "Provide Authorization header or sender_wallet for intent check",
            )
        })?;

        let sender_user = sqlx::query_as::<_, crate::models::User>(
            "SELECT * FROM users WHERE wallet_address = $1",
        )
        .bind(&sender_wallet)
        .fetch_optional(&state.db)
        .await
        .map_err(|e| crate::utils::internal_error(&e.to_string()))?
        .ok_or_else(|| {
            crate::utils::validation_error("Sender wallet not registered on Trustellar")
        })?;

        AuthUser {
            id: sender_user.id,
            wallet: sender_user.wallet_address,
            role: sender_user.role,
        }
    };

    check_intent_inner(state, auth, body).await
}

pub async fn check_intent(
    State(state): State<AppState>,
    Extension(auth): Extension<AuthUser>,
    Json(body): Json<IntentCheckRequest>,
) -> Result<Json<ApiResponse<IntentCheckResponse>>, ApiError> {
    check_intent_inner(state, auth, body).await
}

async fn check_intent_inner(
    state: AppState,
    auth: AuthUser,
    body: IntentCheckRequest,
) -> Result<Json<ApiResponse<IntentCheckResponse>>, ApiError> {
    let rule = sqlx::query_as::<_, IntentRule>(
        "SELECT * FROM intent_rules WHERE intent_type = $1 AND is_active = true",
    )
    .bind(&body.intent_type)
    .fetch_optional(&state.db)
    .await
    .map_err(|e| crate::utils::internal_error(&e.to_string()))?;

    let rule = rule.ok_or_else(|| {
        crate::utils::validation_error("No rule defined for this intent type")
    })?;

    let sender_creds = sqlx::query_as::<_, Credential>(
        "SELECT * FROM credentials WHERE user_id = $1 AND status = 'verified'",
    )
    .bind(auth.id)
    .fetch_all(&state.db)
    .await
    .unwrap_or_default();

    let receiver_user = sqlx::query_as::<_, crate::models::User>(
        "SELECT * FROM users WHERE wallet_address = $1",
    )
    .bind(&body.receiver_wallet)
    .fetch_optional(&state.db)
    .await
    .map_err(|e| crate::utils::internal_error(&e.to_string()))?;

    let receiver_creds = match &receiver_user {
        Some(u) => {
            sqlx::query_as::<_, Credential>(
                "SELECT * FROM credentials WHERE user_id = $1 AND status = 'verified'",
            )
            .bind(u.id)
            .fetch_all(&state.db)
            .await
            .unwrap_or_default()
        }
        None => vec![],
    };

    let sender_types: Vec<CredentialType> = sender_creds.iter().map(|c| c.credential_type.clone()).collect();
    let receiver_types: Vec<CredentialType> = receiver_creds.iter().map(|c| c.credential_type.clone()).collect();

    let required_sender = rule.required_sender_credentials.unwrap_or_default();
    let required_receiver = rule.required_receiver_credentials;

    let result = state.fraud_service.check_intent(
        &body.intent_type.display_name(),
        &sender_types,
        &receiver_types,
        &required_sender,
        &required_receiver,
    );

    let intent = sqlx::query_as::<_, TransactionIntent>(
        "INSERT INTO transaction_intents (sender_id, receiver_wallet, receiver_id, intent_type, amount, asset_code, status, risk_level, required_credentials, missing_credentials, ai_explanation, allowed, checked_at)
         VALUES ($1, $2, $3, $4, $5, $6, 'checked', $7, $8, $9, $10, $11, NOW()) RETURNING *",
    )
    .bind(auth.id)
    .bind(&body.receiver_wallet)
    .bind(receiver_user.as_ref().map(|u| u.id))
    .bind(&body.intent_type)
    .bind(&body.amount)
    .bind(body.asset_code.as_deref().unwrap_or("XLM"))
    .bind(&result.risk_level)
    .bind(&result.required_credentials)
    .bind(&result.missing_credentials)
    .bind(&result.explanation)
    .bind(result.allowed)
    .fetch_one(&state.db)
    .await
    .map_err(|e| crate::utils::internal_error(&e.to_string()))?;

    log_audit(
        &state.db,
        Some(auth.id),
        "check_intent",
        "transaction_intent",
        Some(intent.id),
        Some(serde_json::json!({"intent": body.intent_type, "allowed": result.allowed})),
    )
    .await
    .ok();

    Ok(Json(ApiResponse::new(IntentCheckResponse {
        intent: intent.clone(),
        allowed: result.allowed,
        risk_level: result.risk_level,
        required_credentials: result.required_credentials,
        missing_credentials: result.missing_credentials.clone(),
        sender_status: WalletStatus {
            wallet_address: auth.wallet.clone(),
            verified_credentials: sender_types,
            credential_count: sender_creds.len() as i32,
        },
        receiver_status: WalletStatus {
            wallet_address: body.receiver_wallet.clone(),
            verified_credentials: receiver_types,
            credential_count: receiver_creds.len() as i32,
        },
        ai_explanation: result.explanation,
        warnings: result.warnings,
    })))
}

pub async fn list_intent_history(
    State(state): State<AppState>,
    Extension(auth): Extension<AuthUser>,
) -> Result<Json<ApiResponse<Vec<TransactionIntent>>>, ApiError> {
    let intents = sqlx::query_as::<_, TransactionIntent>(
        "SELECT * FROM transaction_intents WHERE sender_id = $1 ORDER BY created_at DESC LIMIT 50",
    )
    .bind(auth.id)
    .fetch_all(&state.db)
    .await
    .map_err(|e| crate::utils::internal_error(&e.to_string()))?;

    Ok(Json(ApiResponse::new(intents)))
}

#[derive(Deserialize)]
pub struct CreateRelationshipRequest {
    pub counterparty_wallet: String,
    pub relationship_type: RelationshipType,
    pub metadata: Option<serde_json::Value>,
}

pub async fn create_relationship_proof(
    State(state): State<AppState>,
    Extension(auth): Extension<AuthUser>,
    Json(body): Json<CreateRelationshipRequest>,
) -> Result<Json<ApiResponse<RelationshipProof>>, ApiError> {
    let counterparty = sqlx::query_as::<_, crate::models::User>(
        "SELECT * FROM users WHERE wallet_address = $1",
    )
    .bind(&body.counterparty_wallet)
    .fetch_optional(&state.db)
    .await
    .map_err(|e| crate::utils::internal_error(&e.to_string()))?;

    let counterparty = match counterparty {
        Some(u) => u,
        None => {
            sqlx::query_as::<_, crate::models::User>(
                "INSERT INTO users (wallet_address) VALUES ($1) RETURNING *",
            )
            .bind(&body.counterparty_wallet)
            .fetch_one(&state.db)
            .await
            .map_err(|e| crate::utils::internal_error(&e.to_string()))?
        }
    };

    let proof_hash = generate_proof_hash(&format!(
        "{}:{}:{}:{}",
        auth.id,
        counterparty.id,
        body.relationship_type.display_name(),
        chrono::Utc::now().timestamp()
    ));

    let proof = sqlx::query_as::<_, RelationshipProof>(
        "INSERT INTO relationship_proofs (initiator_id, counterparty_id, relationship_type, proof_hash, metadata)
         VALUES ($1, $2, $3, $4, $5) RETURNING *",
    )
    .bind(auth.id)
    .bind(counterparty.id)
    .bind(&body.relationship_type)
    .bind(&proof_hash)
    .bind(&body.metadata)
    .fetch_one(&state.db)
    .await
    .map_err(|e| crate::utils::internal_error(&e.to_string()))?;

    log_audit(
        &state.db,
        Some(auth.id),
        "create_relationship_proof",
        "relationship_proof",
        Some(proof.id),
        Some(serde_json::json!({"type": body.relationship_type})),
    )
    .await
    .ok();

    Ok(Json(ApiResponse::new(proof)))
}

pub async fn list_relationship_proofs(
    State(state): State<AppState>,
    Extension(auth): Extension<AuthUser>,
) -> Result<Json<ApiResponse<Vec<RelationshipProof>>>, ApiError> {
    let proofs = sqlx::query_as::<_, RelationshipProof>(
        "SELECT * FROM relationship_proofs WHERE initiator_id = $1 OR counterparty_id = $1 ORDER BY created_at DESC",
    )
    .bind(auth.id)
    .fetch_all(&state.db)
    .await
    .map_err(|e| crate::utils::internal_error(&e.to_string()))?;

    Ok(Json(ApiResponse::new(proofs)))
}

pub async fn verify_relationship(
    State(state): State<AppState>,
    Extension(auth): Extension<AuthUser>,
    Path(proof_id): Path<Uuid>,
) -> Result<Json<ApiResponse<RelationshipProof>>, ApiError> {
    let proof = sqlx::query_as::<_, RelationshipProof>(
        "UPDATE relationship_proofs SET status = 'verified', verified_at = NOW()
         WHERE id = $1 RETURNING *",
    )
    .bind(proof_id)
    .fetch_one(&state.db)
    .await
    .map_err(|e| crate::utils::internal_error(&e.to_string()))?;

    log_audit(
        &state.db,
        Some(auth.id),
        "verify_relationship",
        "relationship_proof",
        Some(proof_id),
        None,
    )
    .await
    .ok();

    Ok(Json(ApiResponse::new(proof)))
}

#[derive(Deserialize)]
pub struct RelationshipCheckRequest {
    pub wallet_a: String,
    pub wallet_b: String,
    pub relationship_type: RelationshipType,
}

#[derive(Serialize)]
pub struct RelationshipCheckResponse {
    pub verified: bool,
    pub proof_hash: Option<String>,
    pub relationship_type: RelationshipType,
}

pub async fn check_relationship(
    State(state): State<AppState>,
    Json(body): Json<RelationshipCheckRequest>,
) -> Result<Json<ApiResponse<RelationshipCheckResponse>>, ApiError> {
    let user_a = sqlx::query_as::<_, crate::models::User>(
        "SELECT * FROM users WHERE wallet_address = $1",
    )
    .bind(&body.wallet_a)
    .fetch_optional(&state.db)
    .await
    .map_err(|e| crate::utils::internal_error(&e.to_string()))?;

    let user_b = sqlx::query_as::<_, crate::models::User>(
        "SELECT * FROM users WHERE wallet_address = $1",
    )
    .bind(&body.wallet_b)
    .fetch_optional(&state.db)
    .await
    .map_err(|e| crate::utils::internal_error(&e.to_string()))?;

    let (user_a, user_b) = match (user_a, user_b) {
        (Some(a), Some(b)) => (a, b),
        _ => {
            return Ok(Json(ApiResponse::new(RelationshipCheckResponse {
                verified: false,
                proof_hash: None,
                relationship_type: body.relationship_type,
            })));
        }
    };

    let proof = sqlx::query_as::<_, RelationshipProof>(
        "SELECT * FROM relationship_proofs
         WHERE status = 'verified'
         AND relationship_type = $1
         AND ((initiator_id = $2 AND counterparty_id = $3) OR (initiator_id = $3 AND counterparty_id = $2))
         LIMIT 1",
    )
    .bind(&body.relationship_type)
    .bind(user_a.id)
    .bind(user_b.id)
    .fetch_optional(&state.db)
    .await
    .map_err(|e| crate::utils::internal_error(&e.to_string()))?;

    match proof {
        Some(p) => Ok(Json(ApiResponse::new(RelationshipCheckResponse {
            verified: true,
            proof_hash: Some(p.proof_hash),
            relationship_type: p.relationship_type,
        }))),
        None => Ok(Json(ApiResponse::new(RelationshipCheckResponse {
            verified: false,
            proof_hash: None,
            relationship_type: body.relationship_type,
        }))),
    }
}
