use chrono::{Duration, Utc};
use jsonwebtoken::{decode, encode, DecodingKey, EncodingKey, Header, Validation};
use serde::{Deserialize, Serialize};
use uuid::Uuid;

use crate::models::UserRole;

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct Claims {
    pub sub: Uuid,
    pub wallet: String,
    pub role: UserRole,
    pub exp: i64,
    pub iat: i64,
}

pub fn create_jwt(
    user_id: Uuid,
    wallet: &str,
    role: &UserRole,
    secret: &str,
    expiry_hours: i64,
) -> Result<String, jsonwebtoken::errors::Error> {
    let now = Utc::now();
    let claims = Claims {
        sub: user_id,
        wallet: wallet.to_string(),
        role: role.clone(),
        iat: now.timestamp(),
        exp: (now + Duration::hours(expiry_hours)).timestamp(),
    };

    encode(
        &Header::default(),
        &claims,
        &EncodingKey::from_secret(secret.as_bytes()),
    )
}

pub fn verify_jwt(token: &str, secret: &str) -> Result<Claims, jsonwebtoken::errors::Error> {
    let token_data = decode::<Claims>(
        token,
        &DecodingKey::from_secret(secret.as_bytes()),
        &Validation::default(),
    )?;
    Ok(token_data.claims)
}

pub fn generate_nonce() -> String {
    use rand::Rng;
    let mut rng = rand::thread_rng();
    let bytes: [u8; 32] = rng.gen();
    hex::encode(bytes)
}

pub fn generate_proof_hash(data: &str) -> String {
    use sha2::{Digest, Sha256};
    let mut hasher = Sha256::new();
    hasher.update(data.as_bytes());
    format!("0x{}", hex::encode(hasher.finalize()))
}

pub fn verify_stellar_signature(
    wallet_address: &str,
    message: &str,
    signature_hex: &str,
) -> Result<bool, String> {
    use ed25519_dalek::{Signature, Verifier, VerifyingKey};
    use stellar_strkey::ed25519::PublicKey;

    let pubkey = PublicKey::from_string(wallet_address)
        .map_err(|e| format!("Invalid wallet address: {}", e))?;

    let sig_bytes = if let Ok(bytes) = hex::decode(signature_hex) {
        bytes
    } else if let Ok(bytes) = base64::Engine::decode(
        &base64::engine::general_purpose::STANDARD,
        signature_hex,
    ) {
        bytes
    } else {
        return Err("Invalid signature encoding".into());
    };

    if sig_bytes.len() != 64 {
        return Err("Signature must be 64 bytes".into());
    }

    let mut sig_array = [0u8; 64];
    sig_array.copy_from_slice(&sig_bytes);

    let signature = Signature::from_bytes(&sig_array);
    let verifying_key = VerifyingKey::from_bytes(&pubkey.0)
        .map_err(|e| format!("Invalid public key: {}", e))?;

    Ok(verifying_key.verify(message.as_bytes(), &signature).is_ok())
}
