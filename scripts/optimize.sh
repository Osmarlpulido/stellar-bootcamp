#!/bin/bash

# Script para optimizar el contrato WASM
# Workshop 4 - Stellar Bootcamp

set -e

echo "⚡ Optimizando contrato WASM..."

# Verificar versión de Rust
RUST_VERSION=$(rustc --version | grep -oP '\d+\.\d+' | head -1)

# Determinar target y archivo según versión de Rust
if [ "$(printf '%s\n' "1.85" "$RUST_VERSION" | sort -V | head -n1)" = "1.85" ]; then
    TARGET="wasm32v1-none"
    WASM_FILE="target/wasm32v1-none/release/stellar_workshop_contract.wasm"
else
    TARGET="wasm32-unknown-unknown"
    WASM_FILE="target/wasm32-unknown-unknown/release/stellar_workshop_contract.wasm"
fi

# Optimizar
cd contracts
stellar contract optimize --wasm $WASM_FILE

echo "✅ Optimización completada"
echo "📦 Archivo optimizado: ${WASM_FILE%.wasm}.optimized.wasm"

