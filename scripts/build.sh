#!/bin/bash

# Script para compilar el contrato Soroban
# Workshop 4 - Stellar Bootcamp

set -e

echo "🔨 Compilando contrato Soroban..."

# Verificar versión de Rust
RUST_VERSION=$(rustc --version | grep -oP '\d+\.\d+' | head -1)
echo "Rust version: $RUST_VERSION"

# Determinar target según versión de Rust
if [ "$(printf '%s\n' "1.85" "$RUST_VERSION" | sort -V | head -n1)" = "1.85" ]; then
    TARGET="wasm32v1-none"
    echo "✅ Usando target: $TARGET (Rust >= 1.85)"
else
    TARGET="wasm32-unknown-unknown"
    echo "⚠️  Usando target: $TARGET (Rust < 1.85)"
fi

# Compilar
cd contracts
cargo build --target $TARGET --release

echo "✅ Compilación completada"
echo "📦 Archivo generado: target/$TARGET/release/stellar_workshop_contract.wasm"

