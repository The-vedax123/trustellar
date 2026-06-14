#![no_std]
use soroban_sdk::{contract, contractimpl, contracttype, Address, Env, String, Symbol, Vec};

#[contracttype]
#[derive(Clone, Debug)]
pub struct IntentRule {
    pub intent_type: String,
    pub required_sender_creds: Vec<String>,
    pub required_receiver_creds: Vec<String>,
    pub is_active: bool,
}

#[contracttype]
#[derive(Clone, Debug)]
pub struct IntentCheckResult {
    pub allowed: bool,
    pub intent_type: String,
    pub checked_at: u64,
}

#[contract]
pub struct IntentVerificationContract;

#[contractimpl]
impl IntentVerificationContract {
    pub fn define_intent_rule(
        env: Env,
        admin: Address,
        intent_type: String,
        required_sender_creds: Vec<String>,
        required_receiver_creds: Vec<String>,
    ) -> bool {
        admin.require_auth();
        let key = (Symbol::new(&env, "rule"), intent_type.clone());
        let rule = IntentRule {
            intent_type,
            required_sender_creds,
            required_receiver_creds,
            is_active: true,
        };
        env.storage().persistent().set(&key, &rule);
        true
    }

    pub fn check_intent_allowed(
        env: Env,
        intent_type: String,
        sender_has_creds: Vec<String>,
        receiver_has_creds: Vec<String>,
    ) -> bool {
        let key = (Symbol::new(&env, "rule"), intent_type);
        let rule: IntentRule = env
            .storage()
            .persistent()
            .get(&key)
            .expect("Intent rule not defined");

        if !rule.is_active {
            return false;
        }

        for req in rule.required_sender_creds.iter() {
            let mut found = false;
            for cred in sender_has_creds.iter() {
                if cred == req {
                    found = true;
                    break;
                }
            }
            if !found {
                return false;
            }
        }

        for req in rule.required_receiver_creds.iter() {
            let mut found = false;
            for cred in receiver_has_creds.iter() {
                if cred == req {
                    found = true;
                    break;
                }
            }
            if !found {
                return false;
            }
        }

        true
    }

    pub fn verify_transaction_intent(
        env: Env,
        sender: Address,
        receiver: Address,
        intent_type: String,
        sender_has_creds: Vec<String>,
        receiver_has_creds: Vec<String>,
    ) -> IntentCheckResult {
        sender.require_auth();
        let allowed = Self::check_intent_allowed(
            env.clone(),
            intent_type.clone(),
            sender_has_creds,
            receiver_has_creds,
        );
        IntentCheckResult {
            allowed,
            intent_type,
            checked_at: env.ledger().timestamp(),
        }
    }
}
