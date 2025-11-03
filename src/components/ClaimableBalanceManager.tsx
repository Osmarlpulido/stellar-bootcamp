import { useState, useEffect } from 'react';
import { useAccountContext } from '../context/AccountContext';
import { ClaimableBalanceService } from '../services/ClaimableBalanceService';
import { Asset } from '@stellar/stellar-sdk';
import { ClaimableBalanceInfo } from '../types/stellar';

export const ClaimableBalanceManager: React.FC = () => {
  const { accounts, currentAccount, refreshBalances } = useAccountContext();
  const [action, setAction] = useState<'create' | 'claim' | 'list'>('create');
  const [assetCode, setAssetCode] = useState('');
  const [issuerKey, setIssuerKey] = useState('');
  const [amount, setAmount] = useState('');
  const [destinationKey, setDestinationKey] = useState('');
  const [balanceId, setBalanceId] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<{ success: boolean; message: string; hash?: string; balanceId?: string; stellarExpertUrl?: string } | null>(null);
  const [claimableBalances, setClaimableBalances] = useState<ClaimableBalanceInfo[]>([]);

  const claimableBalanceService = new ClaimableBalanceService();

  useEffect(() => {
    if (action === 'list' && currentAccount) {
      loadClaimableBalances();
    }
  }, [action, currentAccount]);

  const loadClaimableBalances = async () => {
    if (!currentAccount) return;

    setIsLoading(true);
    try {
      const balances = await claimableBalanceService.getClaimableBalances(currentAccount.publicKey);
      setClaimableBalances(balances.map((b: any) => ({
        id: b.id,
        asset: `${b.asset_code || 'XLM'}:${b.asset_issuer || ''}`,
        amount: b.amount,
        claimants: b.claimants || [],
      })));
    } catch (error) {
      console.error('Error cargando Claimable Balances:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateClaimableBalance = async () => {
    if (!currentAccount) {
      alert('Selecciona una cuenta primero');
      return;
    }

    if (!assetCode.trim() || !amount.trim()) {
      alert('Completa todos los campos');
      return;
    }

    const destination = destinationKey.trim() || prompt('Clave pública del destinatario:');
    if (!destination) {
      return;
    }

    setIsLoading(true);
    setResult(null);

    try {
      let asset: Asset;
      
      if (assetCode.toUpperCase() === 'XLM' || !issuerKey.trim()) {
        asset = Asset.native();
      } else {
        asset = new Asset(assetCode.toUpperCase(), issuerKey.trim());
      }

      const createResult = await claimableBalanceService.createUnconditionalClaimableBalance(
        currentAccount.secretKey,
        asset,
        amount,
        destination
      );

      setResult({
        success: true,
        message: `Claimable Balance creado exitosamente. El destinatario puede reclamarlo ahora.`,
        hash: createResult.hash,
        balanceId: createResult.balanceId,
        stellarExpertUrl: createResult.stellarExpertUrl,
      });

      setAssetCode('');
      setIssuerKey('');
      setAmount('');
      setDestinationKey('');

      // Recargar balances si cambias a la vista de lista
      if (action === 'list') {
        await loadClaimableBalances();
      }
    } catch (error: any) {
      setResult({
        success: false,
        message: error.message || 'Error creando Claimable Balance',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleClaimBalance = async (id?: string) => {
    if (!currentAccount) {
      alert('Selecciona una cuenta primero');
      return;
    }

    const balanceIdToClaim = id || balanceId.trim();
    if (!balanceIdToClaim) {
      alert('Ingresa el ID del Claimable Balance');
      return;
    }

    setIsLoading(true);
    setResult(null);

    try {
      const claimResult = await claimableBalanceService.claimBalance(
        currentAccount.secretKey,
        balanceIdToClaim
      );

      setResult({
        success: true,
        message: `Claimable Balance reclamado exitosamente`,
        hash: claimResult.hash,
        stellarExpertUrl: claimResult.stellarExpertUrl,
      });

      setBalanceId('');
      await refreshBalances(currentAccount.publicKey);
      
      // Recargar lista
      await loadClaimableBalances();
    } catch (error: any) {
      setResult({
        success: false,
        message: error.message || 'Error reclamando balance',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const bobAccount = accounts.find(acc => acc.name === 'Bob');
  const aliceAccount = accounts.find(acc => acc.name === 'Alice');

  return (
    <div className="claimable-balance-manager">
      <h2>💰 Claimable Balances (Workshop 3)</h2>
      <p className="description">
        Crea balances que quedan en el ledger hasta que se cumplan condiciones para ser reclamados.
        Útil para pagos diferidos, recompensas condicionales o flujos tipo escrow.
      </p>

      <div className="asset-tabs">
        <button
          className={`tab-button ${action === 'create' ? 'active' : ''}`}
          onClick={() => setAction('create')}
        >
          Crear Balance
        </button>
        <button
          className={`tab-button ${action === 'claim' ? 'active' : ''}`}
          onClick={() => setAction('claim')}
        >
          Reclamar Balance
        </button>
        <button
          className={`tab-button ${action === 'list' ? 'active' : ''}`}
          onClick={() => {
            setAction('list');
            loadClaimableBalances();
          }}
        >
          Mis Balances
        </button>
      </div>

      {action === 'create' && (
        <div className="asset-section">
          <h3>Crear Claimable Balance</h3>
          <div className="form-group">
            <label>Asset:</label>
            <div className="asset-options">
              <button
                className="btn btn-quick"
                onClick={() => {
                  setAssetCode('XLM');
                  setIssuerKey('');
                }}
              >
                XLM (Nativo)
              </button>
            </div>
            <input
              type="text"
              placeholder="Código del asset (ej: USDCX) o deja vacío para XLM"
              value={assetCode}
              onChange={(e) => setAssetCode(e.target.value.toUpperCase())}
              className="form-input"
            />
            {assetCode && assetCode.toUpperCase() !== 'XLM' && (
              <input
                type="text"
                placeholder="Clave pública del issuer"
                value={issuerKey}
                onChange={(e) => setIssuerKey(e.target.value)}
                className="form-input"
                style={{ marginTop: '0.5rem' }}
              />
            )}
          </div>

          <div className="form-group">
            <label>Cantidad:</label>
            <input
              type="number"
              step="0.0000001"
              min="0.0000001"
              placeholder="0.0"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label>Destinatario (quien puede reclamar):</label>
            <div className="quick-select-buttons">
              {bobAccount && (
                <button
                  className="btn btn-quick"
                  onClick={() => setDestinationKey(bobAccount.publicKey)}
                >
                  👤 Bob
                </button>
              )}
              {aliceAccount && (
                <button
                  className="btn btn-quick"
                  onClick={() => setDestinationKey(aliceAccount.publicKey)}
                >
                  👤 Alice
                </button>
              )}
            </div>
            <input
              type="text"
              placeholder="Clave pública del destinatario"
              value={destinationKey}
              onChange={(e) => setDestinationKey(e.target.value)}
              className="form-input"
            />
          </div>

          {!currentAccount && (
            <div className="error-message">
              Selecciona una cuenta origen primero
            </div>
          )}

          <button
            className="btn btn-primary btn-large"
            onClick={handleCreateClaimableBalance}
            disabled={isLoading || !currentAccount || !amount.trim() || !destinationKey.trim()}
          >
            {isLoading ? 'Creando...' : 'Crear Claimable Balance'}
          </button>
        </div>
      )}

      {action === 'claim' && (
        <div className="asset-section">
          <h3>Reclamar Claimable Balance</h3>
          <div className="form-group">
            <label>ID del Claimable Balance:</label>
            <input
              type="text"
              placeholder="Balance ID"
              value={balanceId}
              onChange={(e) => setBalanceId(e.target.value)}
              className="form-input"
            />
            <small>Puedes obtener el ID desde la lista de balances disponibles</small>
          </div>

          {!currentAccount && (
            <div className="error-message">
              Selecciona tu cuenta primero para reclamar
            </div>
          )}

          <button
            className="btn btn-primary btn-large"
            onClick={() => handleClaimBalance()}
            disabled={isLoading || !currentAccount || !balanceId.trim()}
          >
            {isLoading ? 'Reclamando...' : 'Reclamar Balance'}
          </button>
        </div>
      )}

      {action === 'list' && (
        <div className="asset-section">
          <h3>Claimable Balances Disponibles</h3>
          {!currentAccount && (
            <div className="error-message">
              Selecciona una cuenta para ver sus balances disponibles
            </div>
          )}
          {currentAccount && (
            <>
              <button
                className="btn btn-secondary"
                onClick={loadClaimableBalances}
                disabled={isLoading}
              >
                {isLoading ? 'Cargando...' : '🔄 Actualizar'}
              </button>
              {isLoading && <p>Cargando balances...</p>}
              {!isLoading && claimableBalances.length === 0 && (
                <p>No hay Claimable Balances disponibles para esta cuenta</p>
              )}
              {!isLoading && claimableBalances.length > 0 && (
                <div className="balances-list">
                  {claimableBalances.map((balance, index) => (
                    <div key={index} className="balance-item">
                      <div className="balance-info">
                        <strong>Asset:</strong> {balance.asset}<br />
                        <strong>Cantidad:</strong> {balance.amount}<br />
                        <strong>ID:</strong> <code>{balance.id.substring(0, 30)}...</code>
                      </div>
                      <button
                        className="btn btn-secondary"
                        onClick={() => handleClaimBalance(balance.id)}
                        disabled={isLoading}
                      >
                        Reclamar
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {result && (
        <div className={`transaction-result ${result.success ? 'success' : 'error'}`}>
          <h3>{result.success ? '✅ Éxito' : '❌ Error'}</h3>
          <p>{result.message}</p>
          {result.hash && (
            <div>
              <p><strong>Hash:</strong></p>
              <code className="transaction-hash">{result.hash}</code>
              {result.balanceId && (
                <>
                  <p><strong>Balance ID:</strong></p>
                  <code className="transaction-hash">{result.balanceId}</code>
                </>
              )}
              {result.stellarExpertUrl && (
                <a
                  href={result.stellarExpertUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline"
                >
                  🔍 Ver en Stellar Expert
                </a>
              )}
            </div>
          )}
        </div>
      )}

      <div className="workshop-info">
        <h4>🎓 Conceptos de Claimable Balances:</h4>
        <ul>
          <li>✓ <strong>Claimable Balance:</strong> Fondos que quedan en el ledger hasta ser reclamados</li>
          <li>✓ <strong>Claimants:</strong> Quienes pueden reclamar el balance</li>
          <li>✓ <strong>Predicate:</strong> Condiciones que determinan cuándo se puede reclamar</li>
          <li>✓ <strong>Unconditional:</strong> Se puede reclamar inmediatamente</li>
          <li>✓ <strong>Use Cases:</strong> Pagos diferidos, recompensas, escrow, etc.</li>
        </ul>
      </div>
    </div>
  );
};

