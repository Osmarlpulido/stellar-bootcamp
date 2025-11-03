import React, { useState } from 'react';
import { StellarAccount } from '../types/stellar';
import { useAccountContext } from '../context/AccountContext';

interface AccountCardProps {
  account: StellarAccount;
}

export const AccountCard: React.FC<AccountCardProps> = ({ account }) => {
  const { activateAccount, refreshBalances, setCurrentAccount, currentAccount } = useAccountContext();
  const [isActivating, setIsActivating] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showSecret, setShowSecret] = useState(false);

  const handleActivate = async () => {
    setIsActivating(true);
    try {
      await activateAccount(account.publicKey);
    } catch (error) {
      alert('Error al activar la cuenta. Intenta nuevamente.');
      console.error(error);
    } finally {
      setIsActivating(false);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refreshBalances(account.publicKey);
    } catch (error) {
      console.error(error);
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleSelect = () => {
    setCurrentAccount(account);
    if (!account.balances || account.balances.length === 0) {
      refreshBalances(account.publicKey);
    }
  };

  const isSelected = currentAccount?.publicKey === account.publicKey;

  return (
    <div className={`account-card ${isSelected ? 'selected' : ''}`}>
      <div className="account-header">
        <h3>{account.name}</h3>
        <span className={`status-badge ${account.isActivated ? 'activated' : 'pending'}`}>
          {account.isActivated ? '✓ Activada' : '⏳ Pendiente'}
        </span>
      </div>

      <div className="account-info">
        <div className="key-section">
          <label>Clave Pública:</label>
          <div className="key-value public-key">{account.publicKey}</div>
        </div>

        <div className="key-section">
          <label>Clave Secreta:</label>
          <div className="key-value secret-key">
            {showSecret ? account.secretKey : '••••••••••••••••'}
            <button
              className="toggle-secret"
              onClick={() => setShowSecret(!showSecret)}
            >
              {showSecret ? '👁️ Ocultar' : '👁️‍🗨️ Mostrar'}
            </button>
          </div>
        </div>
      </div>

      {account.isActivated && account.balances && (
        <div className="balances-section">
          <h4>Balances:</h4>
          {account.balances.length > 0 ? (
            <ul className="balances-list">
              {account.balances.map((balance, index) => (
                <li key={index}>
                  <strong>{balance.asset}:</strong> {balance.balance}
                </li>
              ))}
            </ul>
          ) : (
            <p className="no-balances">Sin balances aún</p>
          )}
        </div>
      )}

      <div className="account-actions">
        {!account.isActivated && (
          <button
            className="btn btn-primary"
            onClick={handleActivate}
            disabled={isActivating}
          >
            {isActivating ? 'Activando...' : 'Activar con Friendbot'}
          </button>
        )}
        {account.isActivated && (
          <button
            className="btn btn-secondary"
            onClick={handleRefresh}
            disabled={isRefreshing}
          >
            {isRefreshing ? 'Actualizando...' : '🔄 Refrescar Balances'}
          </button>
        )}
        <button
          className="btn btn-outline"
          onClick={handleSelect}
        >
          {isSelected ? '✓ Seleccionada' : 'Seleccionar'}
        </button>
      </div>
    </div>
  );
};

