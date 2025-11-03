# 🚀 Workshop 4 - Setup de Soroban y Rust

Esta guía te ayudará a configurar el entorno para desarrollar contratos inteligentes con Soroban.

## 📋 Prerrequisitos

### 1. Instalar Rust

```bash
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
source $HOME/.cargo/env
rustc --version  # Verificar instalación
```

### 2. Instalar Stellar CLI

```bash
# Opción 1: Usando cargo
cargo install stellar-cli

# Opción 2: Descargar binario
# Visita: https://github.com/stellar/stellar-cli
```

### 3. Instalar Target WASM

```bash
rustup target add wasm32v1-none
# O si tu Rust < 1.85:
rustup target add wasm32-unknown-unknown
```

### 4. Configurar Editor (VS Code)

Instala estas extensiones:
- **rust-analyzer**: Soporte para Rust
- **CodeLLDB**: Debugging
- **Even Better TOML**: Soporte para archivos TOML

## 🔧 Configuración Inicial

### 1. Crear Identidad Admin en Testnet

```bash
stellar keys generate admin --network testnet --fund
stellar keys address admin
```

Esto creará una clave y la fondeará automáticamente con Friendbot.

### 2. Verificar Configuración

```bash
stellar version
cargo --version
rustc --version
```

## 🏗️ Estructura del Proyecto

```
contracts/
├── Cargo.toml          # Configuración del proyecto Rust
├── .cargo/
│   └── config.toml     # Configuración de build
└── src/
    ├── lib.rs          # Módulo principal del contrato
    └── test.rs         # Tests del contrato

scripts/
├── build.sh            # Compilar contrato
├── optimize.sh         # Optimizar WASM
├── deploy.sh           # Deploy con constructor
└── deploy-with-initialize.sh  # Deploy con initialize

src/
├── services/
│   └── SorobanService.ts  # Servicio para interactuar con contratos
└── components/
    └── SorobanContract.tsx  # Componente UI para contratos
```

## 🔨 Compilar y Desplegar

### Opción 1: Usando Scripts (Recomendado)

```bash
# 1. Compilar
./scripts/build.sh

# 2. Optimizar
./scripts/optimize.sh

# 3. Deploy con constructor
./scripts/deploy.sh

# O deploy con initialize
./scripts/deploy-with-initialize.sh
```

### Opción 2: Manual

#### 1. Compilar

```bash
cd contracts

# Rust >= 1.85
cargo build --target wasm32v1-none --release

# Rust < 1.85
cargo build --target wasm32-unknown-unknown --release
```

#### 2. Optimizar

```bash
# Rust >= 1.85
stellar contract optimize --wasm target/wasm32v1-none/release/stellar_workshop_contract.wasm

# Rust < 1.85
stellar contract optimize --wasm target/wasm32-unknown-unknown/release/stellar_workshop_contract.wasm
```

#### 3. Obtener Token Address de XLM

```bash
stellar contract asset id --asset native --network testnet
```

#### 4. Obtener Admin Key

```bash
stellar keys address admin
```

#### 5. Deploy con Constructor

```bash
stellar contract deploy \
  --wasm target/wasm32v1-none/release/stellar_workshop_contract.optimized.wasm \
  --source admin \
  --network testnet \
  -- \
  --constructor \
  --admin <admin_public_key> \
  --token <token_address>
```

#### 6. Deploy con Initialize (Alternativa)

```bash
# Paso 1: Deploy base
stellar contract deploy \
  --wasm target/wasm32v1-none/release/stellar_workshop_contract.optimized.wasm \
  --source admin \
  --network testnet

# Paso 2: Inicializar
stellar contract invoke \
  --id <contract_id> \
  --source admin \
  --network testnet \
  -- \
  initialize \
  --admin <admin_public_key> \
  --token <token_address>
```

## 🧪 Ejecutar Tests

```bash
cd contracts
cargo test
```

## 📝 Comandos Útiles

### Obtener información del contrato

```bash
stellar contract invoke \
  --id <contract_id> \
  --network testnet \
  -- \
  get_admin

stellar contract invoke \
  --id <contract_id> \
  --network testnet \
  -- \
  get_token

stellar contract invoke \
  --id <contract_id> \
  --network testnet \
  -- \
  greet
```

### Verificar si está inicializado

```bash
stellar contract invoke \
  --id <contract_id> \
  --network testnet \
  -- \
  is_initialized
```

## 🔍 Verificar en Stellar Expert

1. Copia el Contract ID del deploy
2. Visita: `https://stellar.expert/explorer/testnet/contract/<contract_id>`
3. Verifica las transacciones y el estado del contrato

## 📚 Recursos

- [Documentación de Soroban](https://soroban.stellar.org/docs)
- [Stellar CLI Docs](https://github.com/stellar/stellar-cli)
- [Soroban SDK Reference](https://docs.rs/soroban-sdk/)

## ⚠️ Notas Importantes

1. **Testnet vs Mainnet**: Siempre prueba en testnet primero
2. **Fees**: Cada operación consume fees en XLM
3. **Storage**: Los contratos tienen storage persistente
4. **Versión de Rust**: Usa Rust >= 1.85 si es posible para mejor soporte

---

¡Listo para desarrollar contratos inteligentes en Soroban! 🚀

