use axum::{
    middleware,
    routing::{get, post, put},
    Router,
};

use crate::handlers;
use crate::middleware::auth::{auth_middleware, require_admin, require_verifier};
use crate::AppState;

pub fn create_router(state: AppState) -> Router<AppState> {
    let public_routes = Router::new()
        .route("/health", get(health_check))
        .route("/api/auth/nonce", post(handlers::auth::request_nonce))
        .route("/api/auth/verify", post(handlers::auth::verify_signature))
        .route("/api/wallet/:address/status", get(handlers::wallet::get_wallet_status))
        .route("/api/wallet/:address/credentials", get(handlers::credentials::get_wallet_credentials))
        .route("/api/risk/:wallet", get(handlers::wallet::get_wallet_risk))
        .route("/api/intent/rules", get(handlers::admin::list_intent_rules))
        .route("/api/intent/check", post(handlers::intent::check_intent_public))
        .route("/api/relationship/check", post(handlers::intent::check_relationship))
        .route("/api/verify/proof", post(handlers::wallet::verify_proof));

    let protected_routes = Router::new()
        .route("/api/me", get(handlers::auth::get_me))
        .route("/api/dashboard", get(handlers::auth::get_dashboard))
        .route("/api/profile", put(handlers::admin::update_profile))
        .route("/api/credentials", get(handlers::credentials::list_credentials))
        .route("/api/credentials/requests", get(handlers::credentials::list_credential_requests))
        .route("/api/credentials/request", post(handlers::credentials::create_credential_request))
        .route("/api/credentials/:id/revoke", post(handlers::credentials::revoke_credential))
        .route("/api/relationships", get(handlers::intent::list_relationship_proofs))
        .route("/api/relationships", post(handlers::intent::create_relationship_proof))
        .route("/api/relationships/:id/verify", post(handlers::intent::verify_relationship))
        .route("/api/intent/history", get(handlers::intent::list_intent_history))
        .route("/api/risk-check", post(handlers::wallet::full_risk_check))
        .layer(middleware::from_fn_with_state(state.clone(), auth_middleware));

    // Verifier-only. `auth_middleware` is the outer layer (runs first to populate
    // the AuthUser extension); `require_verifier` then enforces the role.
    let verifier_routes = Router::new()
        .route("/api/verifier/requests", get(handlers::credentials::get_pending_requests))
        .route("/api/verifier/requests/:id/review", post(handlers::credentials::review_credential_request))
        .route("/api/verifier/stats", get(handlers::admin::get_verifier_stats))
        .layer(middleware::from_fn(require_verifier))
        .layer(middleware::from_fn_with_state(state.clone(), auth_middleware));

    // Admin-only.
    let admin_routes = Router::new()
        .route("/api/admin/users", get(handlers::admin::list_users))
        .route("/api/admin/users/:id/suspend", post(handlers::admin::suspend_user))
        .route("/api/admin/verifiers", get(handlers::admin::list_verifiers))
        .route("/api/admin/verifiers/:id/approve", post(handlers::admin::approve_verifier))
        .route("/api/admin/alerts", get(handlers::admin::list_fraud_alerts))
        .route("/api/admin/audit-logs", get(handlers::admin::list_audit_logs))
        .route("/api/admin/stats", get(handlers::admin::get_admin_stats))
        .layer(middleware::from_fn(require_admin))
        .layer(middleware::from_fn_with_state(state.clone(), auth_middleware));

    public_routes
        .merge(protected_routes)
        .merge(verifier_routes)
        .merge(admin_routes)
}

async fn health_check() -> &'static str {
    "Trustellar API is running"
}
