import { AccountProvider } from './context/AccountContext';
import { AccountGenerator } from './components/AccountGenerator';
import { AccountList } from './components/AccountList';
import { PaymentForm } from './components/PaymentForm';
import { AssetManager } from './components/AssetManager';
import { ClaimableBalanceManager } from './components/ClaimableBalanceManager';
import { SorobanContract } from './components/SorobanContract';
import './App.css';

function App() {
  return (
    <AccountProvider>
      <div className="app">
        <header className="app-header">
          <h1>🌟 Stellar Bootcamp</h1>
          <p className="subtitle">Workshops 1, 2, 3 & 4 - Cuentas, Transacciones, Assets, Claimable Balances y Soroban</p>
        </header>

        <main className="app-main">
          <section className="section">
            <AccountGenerator />
          </section>

          <section className="section">
            <AccountList />
          </section>

          <section className="section">
            <PaymentForm />
          </section>

          <section className="section">
            <AssetManager />
          </section>

          <section className="section">
            <ClaimableBalanceManager />
          </section>

          <section className="section">
            <SorobanContract />
          </section>
        </main>

        <footer className="app-footer">
          <p>
            <strong>Conceptos aprendidos:</strong>
          </p>
          <ul>
            <li>✓ Generación de cuentas Stellar con claves pública y secreta</li>
            <li>✓ Activación de cuentas en Testnet usando Friendbot</li>
            <li>✓ Consulta de balances desde Horizon API</li>
            <li>✓ Creación y firma de transacciones</li>
            <li>✓ Envío de pagos entre cuentas</li>
            <li>✓ Creación de tokens personalizados (assets)</li>
            <li>✓ Trustlines y emisión de tokens</li>
            <li>✓ Claimable Balances para pagos diferidos</li>
            <li>✓ Contratos inteligentes con Soroban y Rust</li>
            <li>✓ Deploy y interacción con contratos en Testnet</li>
          </ul>
        </footer>
      </div>
    </AccountProvider>
  );
}

export default App;

