use axum::{
    extract::{Request, State},
    http::{header, StatusCode},
    middleware::Next,
    response::Response,
};
use uuid::Uuid;

use crate::auth::verify_jwt;
use crate::models::UserRole;
use crate::AppState;

#[derive(Clone, Debug)]
pub struct AuthUser {
    pub id: Uuid,
    pub wallet: String,
    pub role: UserRole,
}

pub async fn auth_middleware(
    State(state): State<AppState>,
    mut request: Request,
    next: Next,
) -> Result<Response, StatusCode> {
    let auth_header = request
        .headers()
        .get(header::AUTHORIZATION)
        .and_then(|h| h.to_str().ok())
        .and_then(|h| h.strip_prefix("Bearer "));

    let token = match auth_header {
        Some(t) => t,
        None => return Err(StatusCode::UNAUTHORIZED),
    };

    let claims = verify_jwt(token, &state.jwt_secret).map_err(|_| StatusCode::UNAUTHORIZED)?;

    let auth_user = AuthUser {
        id: claims.sub,
        wallet: claims.wallet,
        role: claims.role,
    };

    request.extensions_mut().insert(auth_user);
    Ok(next.run(request).await)
}

/// Generic role gate. Admins are always permitted. Must run AFTER `auth_middleware`
/// so the `AuthUser` extension is present.
fn enforce_role(request: &Request, required: UserRole) -> Result<(), StatusCode> {
    match request.extensions().get::<AuthUser>() {
        Some(user) if user.role == required || user.role == UserRole::Admin => Ok(()),
        Some(_) => Err(StatusCode::FORBIDDEN),
        None => Err(StatusCode::UNAUTHORIZED),
    }
}

pub async fn require_role(
    required: UserRole,
    request: Request,
    next: Next,
) -> Result<Response, StatusCode> {
    enforce_role(&request, required)?;
    Ok(next.run(request).await)
}

pub async fn require_verifier(request: Request, next: Next) -> Result<Response, StatusCode> {
    enforce_role(&request, UserRole::Verifier)?;
    Ok(next.run(request).await)
}

pub async fn require_admin(request: Request, next: Next) -> Result<Response, StatusCode> {
    // Admin-only: do not allow the generic admin fallthrough to widen access.
    match request.extensions().get::<AuthUser>() {
        Some(user) if user.role == UserRole::Admin => Ok(next.run(request).await),
        Some(_) => Err(StatusCode::FORBIDDEN),
        None => Err(StatusCode::UNAUTHORIZED),
    }
}

pub async fn require_developer(request: Request, next: Next) -> Result<Response, StatusCode> {
    enforce_role(&request, UserRole::Developer)?;
    Ok(next.run(request).await)
}

pub fn extract_auth_user(request: &Request) -> Option<AuthUser> {
    request.extensions().get::<AuthUser>().cloned()
}
