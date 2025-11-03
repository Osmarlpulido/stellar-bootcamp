# 🌟 Stellar Bootcamp - Completo

Este proyecto es una aplicación completa que cubre los **4 Workshops del Bootcamp de Stellar**, desde conceptos básicos hasta contratos inteligentes con Soroban.

## 📚 Workshops Implementados

### ✅ Workshop 1 - Introducción a Stellar
- Generación de cuentas Stellar con claves pública y secreta
- Activación de cuentas en Testnet usando Friendbot
- Consulta de balances desde Horizon API
- Gestión de estado con React Context API

### ✅ Workshop 2 - Transacciones y Seguridad
- Creación y firma de transacciones
- Envío de pagos entre cuentas
- Manejo de errores comunes (tx_bad_auth, op_underfunded, etc.)
- Verificación de transacciones en Stellar Expert

### ✅ Workshop 3 - Tokens Personalizados y Claimable Balances
- Creación de assets personalizados (tokens)
- Establecimiento de trustlines
- Emisión de tokens desde issuer a distribuidor
- Creación y reclamación de Claimable Balances
- Envío de pagos con assets personalizados

### ✅ Workshop 4 - Soroban y Contratos Inteligentes
- Contratos inteligentes en Rust
- Compilación a WebAssembly (WASM)
- Deploy de contratos a Testnet
- Interacción con contratos desde la UI
- Constructor e initialize patterns

## 🚀 Instalación y Uso

### Prerrequisitos

- Node.js >= 18
- npm o yarn
- (Opcional) Rust >= 1.85 para Workshop 4

### Instalación

```bash
# Clonar el repositorio
git clone https://github.com/tu-usuario/stellar-bootcamp.git
cd stellar-bootcamp

# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev
```

La aplicación estará disponible en `http://localhost:5173`

### Compilación para Producción

```bash
npm run build
npm run preview
```

## 📁 Estructura del Proyecto

```
stellar-bootcamp/
├── contracts/              # Contratos Soroban (Rust)
│   ├── src/
│   │   ├── lib.rs         # Contrato principal
│   │   └── test.rs        # Tests del contrato
│   └── Cargo.toml         # Configuración Rust
├── scripts/                # Scripts de build y deploy
│   ├── build.sh           # Compilar contrato
│   ├── optimize.sh        # Optimizar WASM
│   └── deploy.sh          # Deploy a testnet
├── src/
│   ├── services/          # Servicios de negocio
│   │   ├── StellarService.ts
│   │   ├── TransactionService.ts
│   │   ├── AssetService.ts
│   │   ├── ClaimableBalanceService.ts
│   │   └── SorobanService.ts
│   ├── components/        # Componentes React
│   │   ├── AccountGenerator.tsx
│   │   ├── AccountList.tsx
│   │   ├── AccountCard.tsx
│   │   ├── PaymentForm.tsx
│   │   ├── AssetManager.tsx
│   │   ├── ClaimableBalanceManager.tsx
│   │   └── SorobanContract.tsx
│   ├── context/           # Estado global
│   │   └── AccountContext.tsx
│   └── types/             # Tipos TypeScript
│       └── stellar.ts
├── README.md              # Este archivo
├── WORKSHOP4_SETUP.md     # Guía de setup para Soroban
├── GUIA_FUNCIONALIDADES.md # Guía detallada de funcionalidades
└── package.json
```

## 🎯 Características Principales

### 💼 Gestión de Cuentas
- Generación de cuentas Bob y Alice
- Generación de cuentas personalizadas
- Activación automática con Friendbot
- Visualización de balances en tiempo real

### 💸 Transacciones
- Envío de pagos XLM entre cuentas
- Firmas criptográficas
- Validación de cuentas destino
- Manejo de errores detallado

### 🪙 Assets Personalizados
- Creación de tokens personalizados
- Gestión de trustlines
- Emisión de tokens
- Pagos con assets no nativos

### 💰 Claimable Balances
- Creación de balances reclamables
- Reclamación de balances
- Listado de balances disponibles
- Soporte para condiciones

### 🤖 Contratos Soroban
- Interacción con contratos desplegados
- Invocación de funciones
- Verificación en Stellar Expert
- Guía de deploy completa

## 🛠️ Tecnologías Utilizadas

### Frontend
- **React 18** - Framework UI
- **TypeScript** - Tipado estático
- **Vite** - Build tool y dev server
- **React Context API** - Gestión de estado

### Blockchain
- **@stellar/stellar-sdk** - SDK oficial de Stellar
- **Soroban** - Sistema de contratos inteligentes
- **Rust** - Lenguaje para contratos (Workshop 4)

### Herramientas
- **Stellar CLI** - Para deploy de contratos
- **Horizon API** - API de Stellar
- **Stellar Expert** - Explorador de blockchain

## 📖 Documentación Adicional

- **[GUIA_FUNCIONALIDADES.md](GUIA_FUNCIONALIDADES.md)** - Guía completa de todas las funcionalidades
- **[WORKSHOP4_SETUP.md](WORKSHOP4_SETUP.md)** - Setup para contratos Soroban

## 🔧 Scripts Disponibles

```bash
npm run dev          # Inicia servidor de desarrollo
npm run build        # Construye para producción
npm run preview      # Previsualiza build de producción
npm run lint         # Ejecuta el linter
```

### Scripts para Contratos (Workshop 4)

```bash
./scripts/build.sh              # Compilar contrato Rust
./scripts/optimize.sh           # Optimizar WASM
./scripts/deploy.sh             # Deploy con constructor
./scripts/deploy-with-initialize.sh  # Deploy con initialize
```

## 🎓 Conceptos Aprendidos

### Stellar Classic
- Cuentas y claves criptográficas
- Transacciones y operaciones
- Assets y trustlines
- Claimable Balances
- Horizon API

### Soroban
- Contratos inteligentes
- Compilación a WASM
- Deploy en Testnet
- Storage persistente
- Constructor vs Initialize

## 🔐 Seguridad

⚠️ **IMPORTANTE**: Esta aplicación funciona con **Testnet** solamente.

- Las claves secretas son solo para pruebas
- Nunca uses claves de producción en este entorno
- Los XLM son de prueba, no tienen valor real
- Revisa siempre las transacciones en Stellar Expert

## 📚 Recursos Útiles

### Documentación Oficial
- [Stellar Developers](https://developers.stellar.org/)
- [Soroban Documentation](https://soroban.stellar.org/docs)
- [Stellar SDK Reference](https://developers.stellar.org/docs)

### Exploradores y Herramientas
- [Stellar Expert](https://stellar.expert/) - Explorador de blockchain
- [Stellar Laboratory](https://laboratory.stellar.org/) - Herramientas de prueba
- [Stellar CLI](https://github.com/stellar/stellar-cli) - CLI oficial

## 🤝 Contribuir

Este es un proyecto educativo. Siéntete libre de:
- Experimentar y hacer modificaciones
- Reportar issues
- Sugerir mejoras
- Compartir tu experiencia

## 📝 Roadmap

- [x] Workshop 1 - Introducción a Stellar
- [x] Workshop 2 - Transacciones y Seguridad
- [x] Workshop 3 - Tokens y Claimable Balances
- [x] Workshop 4 - Soroban y Contratos Inteligentes

## 📄 Licencia

Este proyecto es para fines educativos como parte del Bootcamp de Stellar.

## 🌟 Créditos

Desarrollado como parte del Bootcamp de Stellar, implementando todos los conceptos aprendidos en los workshops.

---

## 🚀 Quick Start

```bash
# 1. Clonar
git clone https://github.com/tu-usuario/stellar-bootcamp.git
cd stellar-bootcamp

# 2. Instalar
npm install

# 3. Ejecutar
npm run dev

# 4. Abrir navegador
# http://localhost:5173
```

**¡Disfruta aprendiendo sobre Stellar y Soroban!** ✨

---

⭐ Si te gusta este proyecto, ¡dale una estrella en GitHub!
