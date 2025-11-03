use soroban_sdk::{symbol_short, testutils::Address as _, Address, Env, Symbol};

use crate::{StellarWorkshopContract, StellarWorkshopContractClient};

#[test]
fn test_initialize() {
    let env = Env::default();
    let contract_id = env.register_contract(None, StellarWorkshopContract);
    let client = StellarWorkshopContractClient::new(&env, &contract_id);

    let admin = Address::generate(&env);
    let token = Address::generate(&env);

    // Test initialize
    client.initialize(&admin, &token);

    // Test get_admin
    let retrieved_admin = client.get_admin();
    assert_eq!(retrieved_admin, admin);

    // Test get_token
    let retrieved_token = client.get_token();
    assert_eq!(retrieved_token, token);

    // Test is_initialized
    let initialized = client.is_initialized();
    assert!(initialized);

    // Test greet
    let greeting = client.greet();
    assert_eq!(greeting, symbol_short!("Hello Soroban!"));
}

#[test]
fn test_double_initialize_should_fail() {
    let env = Env::default();
    let contract_id = env.register_contract(None, StellarWorkshopContract);
    let client = StellarWorkshopContractClient::new(&env, &contract_id);

    let admin = Address::generate(&env);
    let token = Address::generate(&env);

    // First initialize should succeed
    client.initialize(&admin, &token);

    // Second initialize should panic
    let result = std::panic::catch_unwind(|| {
        client.initialize(&admin, &token);
    });
    assert!(result.is_err());
}

