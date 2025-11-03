# 📚 Guía Completa de Funcionalidades - Stellar Bootcamp

Esta guía explica cada funcionalidad del código y cómo ejecutarlas paso a paso.

---

## 🏗️ Arquitectura del Proyecto

El proyecto está organizado en capas:

```
src/
├── services/          # Lógica de negocio (Stellar)
├── context/           # Gestión de estado global (React Context)
├── components/        # Componentes de UI (React)
└── types/            # Tipos TypeScript
```

---

## 1. 📦 StellarService (`src/services/StellarService.ts`)

**Propósito**: Servicio base que interactúa directamente con la red Stellar a través de Horizon API.

### Funcionalidades:

#### 1.1 `generateKeypair()`
**Qué hace**: Genera un nuevo par de claves criptográficas (pública y secreta).

**Cómo funciona**:
- Usa `Keypair.random()` del SDK de Stellar
- Retorna un objeto `Keypair` con métodos `publicKey()` y `secret()`

**Ejemplo de uso**:
```typescript
const stellarService = new StellarService();
const keypair = stellarService.generateKeypair();
console.log(keypair.publicKey()); // GABC1234...
console.log(keypair.secret());    // SABCD5678...
```

#### 1.2 `activateAccount(publicKey: string)`
**Qué hace**: Activa una cuenta en Testnet usando Friendbot (fondea con 10,000 XLM de prueba).

**Cómo funciona**:
1. Hace una petición HTTP a `https://friendbot.stellar.org/?addr={publicKey}`
2. Friendbot responde fondeando la cuenta automáticamente
3. Espera 2 segundos para que la cuenta se propague en la red

**Flujo de ejecución**:
```
Usuario → activateAccount() → Friendbot API → Cuenta fondeada → Espera 2s → Listo
```

**Ejemplo de uso**:
```typescript
await stellarService.activateAccount('GABC1234...');
// La cuenta ahora tiene 10,000 XLM en Testnet
```

#### 1.3 `getAccount(publicKey: string)`
**Qué hace**: Obtiene toda la información de una cuenta desde Horizon (balances, sequence number, etc.).

**Cómo funciona**:
- Consulta el servidor Horizon: `https://horizon-testnet.stellar.org`
- Retorna un `AccountResponse` con todos los datos de la cuenta

**Datos que retorna**:
- Balances de la cuenta
- Sequence number (para transacciones)
- Flags de la cuenta
- Thresholds (límites de firma)

**Ejemplo de uso**:
```typescript
const account = await stellarService.getAccount('GABC1234...');
console.log(account.balances); // Array con todos los balances
console.log(account.sequenceNumber()); // Número de secuencia
```

#### 1.4 `getBalances(publicKey: string)`
**Qué hace**: Obtiene solo los balances de una cuenta en formato simplificado.

**Cómo funciona**:
1. Llama a `getAccount()` para obtener la cuenta completa
2. Extrae el array de balances
3. Transforma cada balance a formato `{ asset: string, balance: string }`
4. Para XLM nativo, muestra "XLM", para otros assets muestra "CÓDIGO:ISSUER"

**Ejemplo de retorno**:
```javascript
[
  { asset: 'XLM', balance: '10000.0000000' },
  { asset: 'USDC:GA5Z...', balance: '50.0000000' }
]
```

**Ejemplo de uso**:
```typescript
const balances = await stellarService.getBalances('GABC1234...');
balances.forEach(b => {
  console.log(`${b.asset}: ${b.balance}`);
});
```

#### 1.5 `accountExists(publicKey: string)`
**Qué hace**: Verifica si una cuenta existe y está activa en la red.

**Cómo funciona**:
- Intenta cargar la cuenta con `getAccount()`
- Si existe → retorna `true`
- Si error 404 → retorna `false`
- Otros errores → los propaga

**Ejemplo de uso**:
```typescript
const exists = await stellarService.accountExists('GABC1234...');
if (exists) {
  console.log('La cuenta está activa');
} else {
  console.log('La cuenta no existe o no está activa');
}
```

---

## 2. 💸 TransactionService (`src/services/TransactionService.ts`)

**Propósito**: Maneja la creación, firma y envío de transacciones en Stellar.

### Funcionalidades:

#### 2.1 `createPaymentTransaction(...)`
**Qué hace**: Construye una transacción de pago completa y la firma.

**Parámetros**:
- `sourceSecretKey`: Clave secreta de quien envía
- `destinationPublicKey`: Clave pública de quien recibe
- `amount`: Cantidad en XLM (string, ej: "5.5")
- `memo`: Mensaje opcional (máx 28 caracteres)

**Cómo funciona**:
1. **Obtiene la cuenta origen** desde Horizon para el `sequence number`
2. **Crea el TransactionBuilder** con:
   - Fee base: 100 stroops (0.00001 XLM)
   - Network passphrase: Testnet
3. **Agrega la operación de pago** (`Operation.payment`)
4. **Agrega memo** si se proporciona
5. **Construye la transacción** con timeout de 30 segundos
6. **Firma la transacción** con la clave secreta del emisor

**Conceptos clave**:
- **Sequence Number**: Previene replay attacks (ataques de repetición)
- **Fee**: Costo mínimo de la transacción
- **Timeout**: Tiempo máximo para que la transacción sea válida
- **Firma**: Prueba criptográfica de que el emisor autoriza la transacción

**Ejemplo de uso**:
```typescript
const transaction = await transactionService.createPaymentTransaction(
  'SABC1234...', // Secret key de Bob
  'GDEF5678...', // Public key de Alice
  '10',           // 10 XLM
  'Pago prueba'   // Memo opcional
);
// La transacción está firmada y lista para enviar
```

#### 2.2 `submitTransaction(transaction: Transaction)`
**Qué hace**: Envía una transacción firmada a la red Stellar.

**Cómo funciona**:
1. Obtiene el servidor Horizon
2. Llama a `submitTransaction()` del SDK
3. La red valida la transacción:
   - Verifica la firma
   - Verifica el sequence number
   - Verifica el saldo
   - Ejecuta la operación
4. Retorna el `hash` de la transacción

**Respuesta exitosa**:
```javascript
{
  hash: "abc123...",
  ledger: 12345,
  // ... más datos
}
```

**Ejemplo de uso**:
```typescript
const response = await transactionService.submitTransaction(transaction);
console.log('Hash:', response.hash);
```

#### 2.3 `sendPayment(...)` - Método Principal
**Qué hace**: Método de alto nivel que hace todo el proceso: crear, firmar y enviar.

**Flujo completo**:
```
sendPayment()
  ↓
createPaymentTransaction() → Transacción firmada
  ↓
submitTransaction() → Hash de transacción
  ↓
Retorna { hash, stellarExpertUrl }
```

**Ejemplo de uso**:
```typescript
const result = await transactionService.sendPayment(
  'SABC1234...', // Secret key origen
  'GDEF5678...', // Public key destino
  '5',            // Cantidad
  'Pago Workshop' // Memo
);

console.log('Hash:', result.hash);
console.log('Ver en:', result.stellarExpertUrl);
// https://stellar.expert/explorer/testnet/tx/abc123...
```

#### 2.4 `handleTransactionError(error)` - Manejo de Errores
**Qué hace**: Traduce errores técnicos de Stellar a mensajes legibles.

**Errores comunes que maneja**:

| Código | Significado | Causa |
|--------|-------------|-------|
| `tx_bad_auth` | Firma inválida | Transacción no firmada correctamente |
| `op_underfunded` | Saldo insuficiente | No hay suficiente XLM |
| `op_no_account` | Cuenta no existe | Destino no está activo |
| `tx_insufficient_fee` | Fee bajo | El fee es menor al mínimo |

**Ejemplo de uso**:
```typescript
try {
  await transactionService.sendPayment(...);
} catch (error) {
  console.error(error.message);
  // "Saldo insuficiente: No tienes suficiente XLM..."
}
```

#### 2.5 `validateDestinationAccount(publicKey: string)`
**Qué hace**: Valida que una cuenta destino existe antes de enviar.

**Por qué es importante**: Evita enviar transacciones a cuentas que no existen.

**Ejemplo de uso**:
```typescript
const isValid = await transactionService.validateDestinationAccount('GABC...');
if (!isValid) {
  alert('La cuenta destino no existe');
}
```

---

## 3. 🎯 AccountContext (`src/context/AccountContext.tsx`)

**Propósito**: Gestiona el estado global de las cuentas usando React Context API.

### Funcionalidades:

#### 3.1 `generateAccount(name: string)`
**Qué hace**: Genera una nueva cuenta y la agrega al estado.

**Cómo funciona**:
1. Usa `StellarService.generateKeypair()` para crear las claves
2. Crea un objeto `StellarAccount` con:
   - `publicKey`: Clave pública
   - `secretKey`: Clave secreta
   - `name`: Nombre asignado
   - `isActivated`: false (aún no activada)
   - `balances`: [] (vacío inicialmente)
3. Agrega la cuenta al array `accounts`
4. Retorna la cuenta creada

**Estado antes**:
```javascript
accounts: []
```

**Estado después**:
```javascript
accounts: [
  {
    publicKey: 'GABC...',
    secretKey: 'SABC...',
    name: 'Bob',
    isActivated: false,
    balances: []
  }
]
```

#### 3.2 `activateAccount(publicKey: string)`
**Qué hace**: Activa una cuenta usando Friendbot y actualiza el estado.

**Flujo**:
1. Llama a `stellarService.activateAccount()`
2. Actualiza `isActivated: true` en el estado
3. Refresca los balances automáticamente

**Ejemplo de uso**:
```typescript
const { activateAccount } = useAccountContext();
await activateAccount('GABC1234...');
// La cuenta ahora tiene isActivated: true y balances actualizados
```

#### 3.3 `refreshBalances(publicKey: string)`
**Qué hace**: Actualiza los balances de una cuenta desde Horizon.

**Cuándo se usa**:
- Después de activar una cuenta
- Después de enviar un pago
- Manualmente desde la UI

**Ejemplo de uso**:
```typescript
const { refreshBalances } = useAccountContext();
await refreshBalances('GABC1234...');
// Los balances se actualizan en el estado
```

#### 3.4 `setCurrentAccount(account: StellarAccount | null)`
**Qué hace**: Establece la cuenta actual seleccionada.

**Uso**: Para seleccionar una cuenta como "origen" para transacciones.

**Ejemplo de uso**:
```typescript
const { setCurrentAccount, accounts } = useAccountContext();
const bobAccount = accounts.find(acc => acc.name === 'Bob');
setCurrentAccount(bobAccount);
```

---

## 4. 🎨 Componentes de UI

### 4.1 AccountGenerator (`src/components/AccountGenerator.tsx`)

**Qué hace**: Componente para generar nuevas cuentas Stellar.

**Funcionalidades**:
- Botones rápidos para generar "Bob" y "Alice"
- Campo de texto para generar cuentas personalizadas
- Contador de cuentas generadas

**Cómo ejecutar**:
1. Abre la aplicación en `http://localhost:5173`
2. En la sección "Generar Cuentas Stellar":
   - **Opción 1**: Clic en "👤 Generar Bob" o "👤 Generar Alice"
   - **Opción 2**: Escribe un nombre en el campo y clic en "Generar Cuenta Personalizada"
3. La cuenta aparecerá en la lista de abajo

**Resultado**: Verás una tarjeta con:
- Nombre de la cuenta
- Clave pública (GABC...)
- Clave secreta (oculta por defecto)
- Estado: "⏳ Pendiente" (no activada aún)

---

### 4.2 AccountCard (`src/components/AccountCard.tsx`)

**Qué hace**: Muestra una tarjeta individual para cada cuenta con todas sus acciones.

**Funcionalidades visibles**:

1. **Mostrar/Ocultar Clave Secreta**:
   - Botón "👁️ Mostrar" / "👁️ Ocultar"
   - Por seguridad, siempre oculta por defecto

2. **Activar Cuenta**:
   - Botón "Activar con Friendbot" (solo si no está activada)
   - Al hacer clic:
     - Llama a `activateAccount()`
     - Espera ~2 segundos
     - Actualiza estado a "✓ Activada"
     - Refresca balances automáticamente
     - Muestra el balance de XLM

3. **Refrescar Balances**:
   - Botón "🔄 Refrescar Balances"
   - Actualiza los balances desde Horizon
   - Útil después de recibir pagos

4. **Seleccionar Cuenta**:
   - Botón "Seleccionar" / "✓ Seleccionada"
   - Marca la cuenta como actual
   - La tarjeta se resalta visualmente

**Cómo ejecutar**:
1. Genera una cuenta primero
2. En la tarjeta de la cuenta:
   - **Para activar**: Clic en "Activar con Friendbot"
   - **Para ver clave secreta**: Clic en "👁️ Mostrar"
   - **Para actualizar balance**: Clic en "🔄 Refrescar Balances"
   - **Para seleccionar**: Clic en "Seleccionar"

**Resultado después de activar**:
- Estado cambia a "✓ Activada"
- Aparece sección de balances mostrando "XLM: 10000.0000000"

---

### 4.3 PaymentForm (`src/components/PaymentForm.tsx`)

**Qué hace**: Formulario completo para enviar pagos entre cuentas (Workshop 2).

**Campos del formulario**:

1. **Cuenta Origen (Desde)**:
   - Muestra automáticamente la cuenta seleccionada
   - Muestra la clave pública
   - Muestra el balance actual de XLM

2. **Cuenta Destino (Para)**:
   - Botones rápidos para seleccionar Bob o Alice (si existen)
   - Campo de texto para ingresar clave pública manualmente

3. **Cantidad (XLM)**:
   - Campo numérico
   - Mínimo: 0.0000001 XLM
   - Precisión: 7 decimales

4. **Memo (Opcional)**:
   - Campo de texto
   - Máximo 28 caracteres
   - Se incluye en la transacción

**Validaciones**:
- ✅ Debe haber una cuenta origen seleccionada
- ✅ Debe haber una cuenta destino válida
- ✅ La cantidad debe ser mayor a 0
- ✅ No puedes enviar a ti mismo
- ✅ La cuenta destino debe existir en la red

**Flujo de ejecución**:

1. **Preparación**:
   ```
   Genera Bob → Activa Bob
   Genera Alice → Activa Alice
   Selecciona Bob como cuenta actual
   ```

2. **Enviar Pago**:
   ```
   En el formulario:
   - Cuenta Origen: Bob (ya seleccionada)
   - Cuenta Destino: Clic en "👤 Alice" (o ingresa manualmente)
   - Cantidad: Ingresa "5"
   - Memo: "Pago del Workshop 2" (opcional)
   - Clic en "📤 Enviar Pago"
   ```

3. **Proceso Interno**:
   ```
   Validar formulario
     ↓
   Validar que Alice existe
     ↓
   createPaymentTransaction()
     ↓
   Firmar transacción
     ↓
   submitTransaction()
     ↓
   Mostrar resultado
     ↓
   Refrescar balances de Bob y Alice
   ```

4. **Resultado Exitoso**:
   - Muestra hash de la transacción
   - Botón "🔍 Ver en Stellar Expert"
   - Mensaje de confirmación
   - Balances actualizados:
     - Bob: 9994.9999990 XLM (menos 5 XLM + fee)
     - Alice: 10005.0000000 XLM (más 5 XLM)

**Errores posibles**:

| Error | Causa | Solución |
|-------|-------|----------|
| "Saldo insuficiente" | No hay suficiente XLM | Asegúrate de tener más XLM que la cantidad + fee |
| "Cuenta destino no existe" | Alice no está activada | Activa Alice primero con Friendbot |
| "No puedes enviar a ti mismo" | Destino = Origen | Selecciona otra cuenta destino |

**Ejemplo completo de uso**:

```typescript
// 1. Generar y activar cuentas
Generar Bob → Activar → Balance: 10000 XLM
Generar Alice → Activar → Balance: 10000 XLM

// 2. Seleccionar cuenta origen
Seleccionar Bob

// 3. Enviar pago
Cuenta Destino: Alice
Cantidad: 5 XLM
Memo: "Pago prueba"
Clic en "Enviar Pago"

// 4. Verificar resultado
Hash: abc123...
Clic en "Ver en Stellar Expert"
Balances actualizados automáticamente
```

---

## 🚀 Guía de Ejecución Paso a Paso

### Escenario Completo: Workshop 1 + Workshop 2

#### Paso 1: Iniciar la Aplicación
```bash
npm run dev
```
Abre `http://localhost:5173` en tu navegador.

---

#### Paso 2: Generar Cuentas (Workshop 1)

1. **Generar Bob**:
   - Clic en "👤 Generar Bob"
   - Aparece tarjeta de Bob con claves

2. **Generar Alice**:
   - Clic en "👤 Generar Alice"
   - Aparece tarjeta de Alice con claves

---

#### Paso 3: Activar Cuentas (Workshop 1)

1. **Activar Bob**:
   - En la tarjeta de Bob, clic en "Activar con Friendbot"
   - Espera ~2 segundos
   - Verás: "✓ Activada" y "XLM: 10000.0000000"

2. **Activar Alice**:
   - En la tarjeta de Alice, clic en "Activar con Friendbot"
   - Espera ~2 segundos
   - Verás: "✓ Activada" y "XLM: 10000.0000000"

---

#### Paso 4: Seleccionar Cuenta Origen

1. **Seleccionar Bob**:
   - En la tarjeta de Bob, clic en "Seleccionar"
   - La tarjeta se resalta
   - Abajo verás: "Cuenta Actual Seleccionada: Bob"

---

#### Paso 5: Enviar Pago (Workshop 2)

1. **Completar Formulario**:
   - Cuenta Origen: Bob (ya seleccionada)
   - Clic en "👤 Alice" para seleccionar destino
   - Cantidad: Ingresa `5`
   - Memo: `Pago del Workshop 2` (opcional)

2. **Enviar Transacción**:
   - Clic en "📤 Enviar Pago"
   - Espera 2-3 segundos (validación y envío)

3. **Ver Resultado**:
   - Hash de la transacción
   - Botón "🔍 Ver en Stellar Expert"
   - Balances actualizados automáticamente

---

#### Paso 6: Verificar en Stellar Expert

1. Clic en "🔍 Ver en Stellar Expert"
2. Se abre en nueva pestaña
3. Verás:
   - Detalles de la transacción
   - Cuenta origen (Bob)
   - Cuenta destino (Alice)
   - Cantidad enviada
   - Fee pagado
   - Memo (si incluiste uno)

---

## 🔍 Conceptos Técnicos Detallados

### ¿Qué es una Transacción en Stellar?

Una transacción es un objeto que contiene:

1. **Source Account**: Cuenta que origina (`GABC...`)
2. **Sequence Number**: Número único que previene duplicados
3. **Operations**: Array de operaciones (pago, trustline, etc.)
4. **Memo**: Campo opcional de 28 bytes máximo
5. **Fee**: Costo de la transacción (mínimo 100 stroops)
6. **Signatures**: Firmas criptográficas del emisor

### ¿Cómo Funciona la Firma?

```typescript
// 1. Crear transacción
const transaction = new TransactionBuilder(...);

// 2. Obtener keypair desde secret key
const keypair = Keypair.fromSecret(secretKey);

// 3. Firmar
transaction.sign(keypair);

// La transacción ahora tiene una firma criptográfica
// que prueba que el dueño de secretKey autoriza esta transacción
```

### ¿Qué es el Sequence Number?

- Cada cuenta tiene un `sequence number` que incrementa con cada transacción
- Previene que se reenvíe (replay) una transacción vieja
- Si envías una transacción con sequence = 10, la siguiente debe ser 11
- Si intentas usar 10 otra vez, será rechazada

### ¿Qué es Friendbot?

- Servicio público de Stellar para Testnet
- Fondea cuentas automáticamente con 10,000 XLM de prueba
- Solo funciona en Testnet (no en Mainnet)
- URL: `https://friendbot.stellar.org/?addr={publicKey}`

---

## 📊 Flujos de Datos

### Flujo de Generación de Cuenta:

```
Usuario → AccountGenerator
  ↓
generateAccount('Bob')
  ↓
StellarService.generateKeypair()
  ↓
Keypair.random() → { publicKey, secretKey }
  ↓
setAccounts([...accounts, newAccount])
  ↓
UI actualizada → Tarjeta de Bob visible
```

### Flujo de Activación:

```
Usuario → AccountCard "Activar"
  ↓
activateAccount(publicKey)
  ↓
StellarService.activateAccount(publicKey)
  ↓
fetch('https://friendbot.stellar.org/?addr=...')
  ↓
Friendbot fondea cuenta
  ↓
Espera 2 segundos
  ↓
refreshBalances(publicKey)
  ↓
StellarService.getBalances(publicKey)
  ↓
UI actualizada → Balance: 10000 XLM
```

### Flujo de Pago Completo:

```
Usuario → PaymentForm "Enviar Pago"
  ↓
validateForm()
  ↓
validateDestinationAccount(destinationKey)
  ↓
TransactionService.sendPayment(...)
  ↓
createPaymentTransaction(...)
    ↓
    getAccount(sourceKey) → Obtiene sequence number
    ↓
    new TransactionBuilder(...)
    ↓
    addOperation(Operation.payment(...))
    ↓
    build() → Transacción construida
    ↓
    sign(keypair) → Transacción firmada
  ↓
submitTransaction(transaction)
  ↓
Horizon.submitTransaction(...)
  ↓
Red Stellar valida y ejecuta
  ↓
Retorna hash de transacción
  ↓
refreshBalances(sourceKey)
refreshBalances(destinationKey)
  ↓
UI actualizada → Hash mostrado, balances actualizados
```

---

## 🛠️ Comandos Útiles

### Desarrollo:
```bash
npm run dev          # Inicia servidor de desarrollo
npm run build        # Construye para producción
npm run preview      # Previsualiza build de producción
npm run lint         # Ejecuta linter
```

### Debugging:

**Ver logs en consola del navegador**:
- Abre DevTools (F12)
- Tab "Console"
- Verás logs de errores y operaciones

**Ver transacciones en Stellar Expert**:
- Usa el botón "🔍 Ver en Stellar Expert" después de enviar
- O visita: `https://stellar.expert/explorer/testnet/tx/{hash}`

---

## ⚠️ Puntos Importantes

1. **Solo Testnet**: Esta app usa Testnet, no Mainnet. Los XLM son de prueba.

2. **Claves Secretas**: Nunca compartas claves secretas. En producción, úsalas solo en el backend.

3. **Fees**: Cada transacción consume un fee mínimo de ~0.00001 XLM (100 stroops).

4. **Sequence Numbers**: Se incrementan automáticamente. No necesitas gestionarlos manualmente.

5. **Timeouts**: Las transacciones expiran después de cierto tiempo (30 segundos por defecto).

---

## 🎓 Resumen de Conceptos Aprendidos

### Workshop 1:
- ✅ Generación de cuentas con Keypair
- ✅ Activación con Friendbot
- ✅ Consulta de balances desde Horizon
- ✅ Gestión de estado con Context API

### Workshop 2:
- ✅ Creación de transacciones
- ✅ Firma criptográfica
- ✅ Envío a la red
- ✅ Manejo de errores
- ✅ Verificación en Stellar Expert

---

¡Ahora estás listo para usar todas las funcionalidades! 🚀

