import React, { useState } from 'react';
import { useAccountContext } from '../context/AccountContext';

export const AccountGenerator: React.FC = () => {
  const { generateAccount, accounts } = useAccountContext();
  const [accountName, setAccountName] = useState('');

  const handleGenerateBob = () => {
    generateAccount('Bob');
    setAccountName('');
  };

  const handleGenerateAlice = () => {
    generateAccount('Alice');
    setAccountName('');
  };

  const handleGenerateCustom = () => {
    if (!accountName.trim()) {
      alert('Por favor ingresa un nombre para la cuenta');
      return;
    }
    generateAccount(accountName.trim());
    setAccountName('');
  };

  const hasAccounts = accounts.length > 0;

  return (
    <div className="account-generator">
      <h2>Generar Cuentas Stellar</h2>
      <p className="description">
        Genera nuevas cuentas Stellar con sus claves pública y secreta.
        Luego puedes activarlas usando Friendbot para recibir XLM de prueba.
      </p>

      <div className="generator-actions">
        <div className="quick-buttons">
          <button className="btn btn-primary" onClick={handleGenerateBob}>
            👤 Generar Bob
          </button>
          <button className="btn btn-primary" onClick={handleGenerateAlice}>
            👤 Generar Alice
          </button>
        </div>

        <div className="custom-generator">
          <input
            type="text"
            placeholder="Nombre de la cuenta (ej: MiCuenta)"
            value={accountName}
            onChange={(e) => setAccountName(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleGenerateCustom()}
            className="account-name-input"
          />
          <button className="btn btn-secondary" onClick={handleGenerateCustom}>
            Generar Cuenta Personalizada
          </button>
        </div>
      </div>

      {hasAccounts && (
        <div className="accounts-count">
          <p>Total de cuentas generadas: <strong>{accounts.length}</strong></p>
        </div>
      )}
    </div>
  );
};

