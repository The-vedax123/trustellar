#![no_std]
use soroban_sdk::{contract, contractimpl, contracttype, Address, Env, String, Symbol, Vec};

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub enum CredentialStatus {
    Active,
    Revoked,
    Expired,
}

#[contracttype]
#[derive(Clone, Debug)]
pub struct Credential {
    pub credential_type: String,
    pub proof_hash: String,
    pub issuer: Address,
    pub status: CredentialStatus,
    pub issued_at: u64,
    pub expires_at: u64,
}

#[contract]
pub struct CredentialRegistryContract;

#[contractimpl]
impl CredentialRegistryContract {
    pub fn issue_credential(
        env: Env,
        wallet: Address,
        issuer: Address,
        credential_type: String,
        proof_hash: String,
        expires_at: u64,
    ) -> String {
        issuer.require_auth();
        let cred = Credential {
            credential_type: credential_type.clone(),
            proof_hash: proof_hash.clone(),
            issuer,
            status: CredentialStatus::Active,
            issued_at: env.ledger().timestamp(),
            expires_at,
        };

        let wallet_key = (Symbol::new(&env, "creds"), wallet.clone());
        let mut creds: Vec<Credential> = env
            .storage()
            .persistent()
            .get(&wallet_key)
            .unwrap_or(Vec::new(&env));

        creds.push_back(cred);
        env.storage().persistent().set(&wallet_key, &creds);

        let hash_key = (Symbol::new(&env, "hash"), proof_hash.clone());
        env.storage().persistent().set(&hash_key, &wallet);

        proof_hash
    }

    pub fn revoke_credential(env: Env, proof_hash: String, issuer: Address) -> bool {
        issuer.require_auth();
        let hash_key = (Symbol::new(&env, "hash"), proof_hash.clone());
        let wallet: Address = env
            .storage()
            .persistent()
            .get(&hash_key)
            .expect("Credential not found");

        let wallet_key = (Symbol::new(&env, "creds"), wallet);
        let mut creds: Vec<Credential> = env
            .storage()
            .persistent()
            .get(&wallet_key)
            .expect("Credentials not found");

        for i in 0..creds.len() {
            let mut cred = creds.get(i).unwrap();
            if cred.proof_hash == proof_hash {
                cred.status = CredentialStatus::Revoked;
                creds.set(i, cred);
                env.storage().persistent().set(&wallet_key, &creds);
                return true;
            }
        }
        false
    }

    pub fn check_credential(env: Env, proof_hash: String) -> bool {
        let hash_key = (Symbol::new(&env, "hash"), proof_hash);
        env.storage().persistent().has(&hash_key)
    }

    pub fn get_wallet_credentials(env: Env, wallet: Address) -> Vec<Credential> {
        let wallet_key = (Symbol::new(&env, "creds"), wallet);
        env.storage()
            .persistent()
            .get(&wallet_key)
            .unwrap_or(Vec::new(&env))
    }
}
