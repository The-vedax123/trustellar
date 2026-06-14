#![no_std]
use soroban_sdk::{contract, contractimpl, contracttype, Address, Env, String, Symbol};

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub enum RelationshipStatus {
    Pending,
    Verified,
    Revoked,
}

#[contracttype]
#[derive(Clone, Debug)]
pub struct RelationshipProof {
    pub party_a: Address,
    pub party_b: Address,
    pub relationship_type: String,
    pub proof_hash: String,
    pub status: RelationshipStatus,
    pub created_at: u64,
    pub verified_at: u64,
}

#[contract]
pub struct RelationshipProofContract;

#[contractimpl]
impl RelationshipProofContract {
    pub fn create_relationship_proof(
        env: Env,
        party_a: Address,
        party_b: Address,
        relationship_type: String,
        proof_hash: String,
    ) -> String {
        party_a.require_auth();
        let key = (
            Symbol::new(&env, "rel"),
            party_a.clone(),
            party_b.clone(),
            relationship_type.clone(),
        );
        let proof = RelationshipProof {
            party_a,
            party_b,
            relationship_type,
            proof_hash: proof_hash.clone(),
            status: RelationshipStatus::Pending,
            created_at: env.ledger().timestamp(),
            verified_at: 0,
        };
        env.storage().persistent().set(&key, &proof);
        proof_hash
    }

    pub fn verify_relationship(
        env: Env,
        party_a: Address,
        party_b: Address,
        relationship_type: String,
        verifier: Address,
    ) -> bool {
        verifier.require_auth();
        let key = (
            Symbol::new(&env, "rel"),
            party_a,
            party_b,
            relationship_type,
        );
        let mut proof: RelationshipProof = env
            .storage()
            .persistent()
            .get(&key)
            .expect("Relationship not found");
        proof.status = RelationshipStatus::Verified;
        proof.verified_at = env.ledger().timestamp();
        env.storage().persistent().set(&key, &proof);
        true
    }

    pub fn revoke_relationship(
        env: Env,
        party_a: Address,
        party_b: Address,
        relationship_type: String,
        admin: Address,
    ) -> bool {
        admin.require_auth();
        let key = (
            Symbol::new(&env, "rel"),
            party_a,
            party_b,
            relationship_type,
        );
        let mut proof: RelationshipProof = env
            .storage()
            .persistent()
            .get(&key)
            .expect("Relationship not found");
        proof.status = RelationshipStatus::Revoked;
        env.storage().persistent().set(&key, &proof);
        true
    }
}
