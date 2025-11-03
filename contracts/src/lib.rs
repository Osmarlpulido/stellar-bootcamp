#![no_std]
use soroban_sdk::{contract, contractimpl, contracttype, symbol_short, Env, Symbol, Address};

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct DataKey {
    admin: Address,
    token: Address,
}

#[contract]
pub struct StellarWorkshopContract;

#[contractimpl]
impl StellarWorkshopContract {
    /// Constructor que se ejecuta automáticamente al deploy
    /// Solo funciona si se llama en el comando deploy con --constructor
    pub fn __constructor(env: Env, admin: Address, token: Address) {
        let data_key = DataKey {
            admin: admin.clone(),
            token: token.clone(),
        };
        env.storage().instance().set(&symbol_short!("DATA"), &data_key);
    }

    /// Inicialización manual del contrato
    /// Útil cuando los datos dependen de información externa
    pub fn initialize(env: Env, admin: Address, token: Address) {
        // Verificar que el contrato no esté ya inicializado
        if env.storage().instance().has(&symbol_short!("DATA")) {
            panic!("Contract already initialized");
        }

        let data_key = DataKey {
            admin: admin.clone(),
            token: token.clone(),
        };
        env.storage().instance().set(&symbol_short!("DATA"), &data_key);
    }

    /// Obtener el admin del contrato
    pub fn get_admin(env: Env) -> Address {
        let data_key: DataKey = env
            .storage()
            .instance()
            .get(&symbol_short!("DATA"))
            .unwrap();
        data_key.admin
    }

    /// Obtener el token configurado
    pub fn get_token(env: Env) -> Address {
        let data_key: DataKey = env
            .storage()
            .instance()
            .get(&symbol_short!("DATA"))
            .unwrap();
        data_key.token
    }

    /// Función de ejemplo: saludar
    pub fn greet(env: Env) -> Symbol {
        symbol_short!("Hello Soroban!")
    }

    /// Verificar si el contrato está inicializado
    pub fn is_initialized(env: Env) -> bool {
        env.storage().instance().has(&symbol_short!("DATA"))
    }
}

#[cfg(test)]
mod test;

