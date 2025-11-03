import React from 'react';
import { useAccountContext } from '../context/AccountContext';
import { AccountCard } from './AccountCard';

export const AccountList: React.FC = () => {
  const { accounts, currentAccount, clearAccounts } = useAccountContext();

  if (accounts.length === 0) {
    return (
      <div className="account-list empty">
        <p>No hay cuentas generadas aún. Usa el generador de arriba para crear una.</p>
      </div>
    );
  }

  return (
    <div className="account-list">
      <div className="list-header">
        <h2>Cuentas Generadas ({accounts.length})</h2>
        <button className="btn btn-danger" onClick={clearAccounts}>
          🗑️ Limpiar Todas
        </button>
      </div>

      <div className="accounts-grid">
        {accounts.map((account) => (
          <AccountCard key={account.publicKey} account={account} />
        ))}
      </div>

      {currentAccount && (
        <div className="current-account-info">
          <h3>Cuenta Actual Seleccionada: {currentAccount.name}</h3>
          <p>Clave Pública: <code>{currentAccount.publicKey}</code></p>
        </div>
      )}
    </div>
  );
};

