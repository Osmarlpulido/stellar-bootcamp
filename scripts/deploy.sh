#!/bin/bash

# Script para desplegar el contrato en Testnet
# Workshop 4 - Stellar Bootcamp

set -e

# Configuración
NETWORK="testnet"
SOURCE_KEY="admin"

# Verificar que el archivo optimizado existe
RUST_VERSION=$(rustc --version | grep -oP '\d+\.\d+' | head -1)

if [ "$(printf '%s\n' "1.85" "$RUST_VERSION" | sort -V | head -n1)" = "1.85" ]; then
    WASM_FILE="contracts/target/wasm32v1-none/release/stellar_workshop_contract.optimized.wasm"
else
    WASM_FILE="contracts/target/wasm32-unknown-unknown/release/stellar_workshop_contract.optimized.wasm"
fi

if [ ! -f "$WASM_FILE" ]; then
    echo "❌ Error: No se encontró el archivo optimizado"
    echo "   Ejecuta primero: ./scripts/build.sh && ./scripts/optimize.sh"
    exit 1
fi

# Obtener token address de XLM
echo "🔍 Obteniendo token address de XLM..."
TOKEN_ADDRESS=$(stellar contract asset id --asset native --network $NETWORK)
echo "   Token address: $TOKEN_ADDRESS"

# Obtener admin public key
echo "🔍 Obteniendo clave pública del admin..."
ADMIN_KEY=$(stellar keys address $SOURCE_KEY)
echo "   Admin key: $ADMIN_KEY"

echo ""
echo "🚀 Desplegando contrato..."

# Opción 1: Deploy con __constructor (recomendado)
echo "Usando __constructor..."
stellar contract deploy \
  --wasm $WASM_FILE \
  --source $SOURCE_KEY \
  --network $NETWORK \
  -- \
  --constructor \
  --admin $ADMIN_KEY \
  --token $TOKEN_ADDRESS

echo ""
echo "✅ Contrato desplegado exitosamente"
echo ""
echo "📋 Próximos pasos:"
echo "   1. Guarda el Contract ID que se mostró arriba"
echo "   2. Usa el Contract ID en el componente de la UI"
echo "   3. Verifica el contrato en Stellar Expert"

