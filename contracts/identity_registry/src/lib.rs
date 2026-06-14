#![no_std]
use soroban_sdk::{contract, contractimpl, contracttype, Address, Env, String, Symbol};

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub enum IdentityStatus {
    Unregistered,
    Pending,
    Verified,
    Revoked,
}

#[contracttype]
#[derive(Clone, Debug)]
pub struct Identity {
    pub wallet: Address,
    pub proof_hash: String,
    pub status: IdentityStatus,
    pub registered_at: u64,
    pub verified_at: u64,
    pub revoked_at: u64,
}

#[contract]
pub struct IdentityRegistryContract;

#[contractimpl]
impl IdentityRegistryContract {
    pub fn register_identity(env: Env, wallet: Address, proof_hash: String) -> IdentityStatus {
        wallet.require_auth();
        let key = (Symbol::new(&env, "identity"), wallet.clone());
        if env.storage().persistent().has(&key) {
            panic!("Identity already registered");
        }
        let identity = Identity {
            wallet: wallet.clone(),
            proof_hash,
            status: IdentityStatus::Pending,
            registered_at: env.ledger().timestamp(),
            verified_at: 0,
            revoked_at: 0,
        };
        env.storage().persistent().set(&key, &identity);
        IdentityStatus::Pending
    }

    pub fn verify_identity(env: Env, wallet: Address, admin: Address) -> IdentityStatus {
        admin.require_auth();
        let key = (Symbol::new(&env, "identity"), wallet.clone());
        let mut identity: Identity = env
            .storage()
            .persistent()
            .get(&key)
            .expect("Identity not found");
        identity.status = IdentityStatus::Verified;
        identity.verified_at = env.ledger().timestamp();
        env.storage().persistent().set(&key, &identity);
        IdentityStatus::Verified
    }

    pub fn revoke_identity(env: Env, wallet: Address, admin: Address) -> IdentityStatus {
        admin.require_auth();
        let key = (Symbol::new(&env, "identity"), wallet.clone());
        let mut identity: Identity = env
            .storage()
            .persistent()
            .get(&key)
            .expect("Identity not found");
        identity.status = IdentityStatus::Revoked;
        identity.revoked_at = env.ledger().timestamp();
        env.storage().persistent().set(&key, &identity);
        IdentityStatus::Revoked
    }

    pub fn get_identity_status(env: Env, wallet: Address) -> IdentityStatus {
        let key = (Symbol::new(&env, "identity"), wallet);
        match env.storage().persistent().get::<_, Identity>(&key) {
            Some(identity) => identity.status,
            None => IdentityStatus::Unregistered,
        }
    }
}

#[cfg(test)]
mod test {
    use super::*;
    use soroban_sdk::{testutils::Address as _, Env};

    #[test]
    fn test_register_and_verify() {
        let env = Env::default();
        env.mock_all_auths();
        let contract_id = env.register_contract(None, IdentityRegistryContract);
        let client = IdentityRegistryContractClient::new(&env, &contract_id);
        let wallet = Address::generate(&env);
        let admin = Address::generate(&env);
        let proof_hash = String::from_str(&env, "0xabc123");

        let status = client.register_identity(&wallet, &proof_hash);
        assert_eq!(status, IdentityStatus::Pending);

        let status = client.verify_identity(&wallet, &admin);
        assert_eq!(status, IdentityStatus::Verified);

        let status = client.get_identity_status(&wallet);
        assert_eq!(status, IdentityStatus::Verified);
    }
}
