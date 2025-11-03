import { useState } from 'react';
import { useAccountContext } from '../context/AccountContext';
import { AssetService } from '../services/AssetService';
import { Asset } from '@stellar/stellar-sdk';
import { AssetInfo } from '../types/stellar';

export const AssetManager: React.FC = () => {
  const { currentAccount, refreshBalances } = useAccountContext();
  const [assetCode, setAssetCode] = useState('');
  const [issuerPublicKey, setIssuerPublicKey] = useState('');
  const [createdAssets, setCreatedAssets] = useState<AssetInfo[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<{ success: boolean; message: string; hash?: string; stellarExpertUrl?: string } | null>(null);
  const [action, setAction] = useState<'create' | 'trustline' | 'issue' | 'pay'>('create');

  const assetService = new AssetService();

  // Buscar cuenta issuer si está seleccionada
  const issuerAccount = currentAccount;

  const handleCreateAsset = () => {
    if (!assetCode.trim() || !issuerPublicKey.trim()) {
      alert('Ingresa el código del asset y la clave pública del issuer');
      return;
    }

    const newAsset: AssetInfo = {
      code: assetCode.trim().toUpperCase(),
      issuer: issuerPublicKey.trim(),
      issuerName: issuerAccount?.name || 'Unknown',
    };

    setCreatedAssets(prev => [...prev, newAsset]);
    setResult({
      success: true,
      message: `Asset ${newAsset.code} creado. Ahora puedes crear trustlines y emitir tokens.`,
    });
    setAssetCode('');
    setIssuerPublicKey('');
  };

  const handleCreateTrustline = async (asset: AssetInfo) => {
    if (!currentAccount) {
      alert('Selecciona una cuenta primero');
      return;
    }

    setIsLoading(true);
    setResult(null);

    try {
      const stellarAsset = new Asset(asset.code, asset.issuer);
      const transaction = await assetService.createTrustline(
        currentAccount.secretKey,
        stellarAsset
      );

      const response = await assetService.submitTransaction(transaction);
      const stellarExpertUrl = `https://stellar.expert/explorer/testnet/tx/${response.hash}`;

      setResult({
        success: true,
        message: `Trustline creada exitosamente para ${asset.code}`,
        hash: response.hash,
        stellarExpertUrl,
      });

      await refreshBalances(currentAccount.publicKey);
    } catch (error: any) {
      setResult({
        success: false,
        message: error.message || 'Error creando trustline',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleIssueTokens = async (asset: AssetInfo) => {
    if (!currentAccount || currentAccount.publicKey !== asset.issuer) {
      alert('Solo el issuer puede emitir tokens. Selecciona la cuenta issuer.');
      return;
    }

    const amount = prompt('Cantidad a emitir:');
    if (!amount || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) {
      return;
    }

    const distributorKey = prompt('Clave pública del distribuidor (destino):');
    if (!distributorKey) {
      return;
    }

    setIsLoading(true);
    setResult(null);

    try {
      const stellarAsset = new Asset(asset.code, asset.issuer);
      const transaction = await assetService.issueTokens(
        currentAccount.secretKey,
        distributorKey,
        stellarAsset,
        amount
      );

      const response = await assetService.submitTransaction(transaction);
      const stellarExpertUrl = `https://stellar.expert/explorer/testnet/tx/${response.hash}`;

      setResult({
        success: true,
        message: `Emitidos ${amount} ${asset.code} exitosamente`,
        hash: response.hash,
        stellarExpertUrl,
      });

      await refreshBalances(currentAccount.publicKey);
      await refreshBalances(distributorKey);
    } catch (error: any) {
      setResult({
        success: false,
        message: error.message || 'Error emitiendo tokens',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendAssetPayment = async (asset: AssetInfo) => {
    if (!currentAccount) {
      alert('Selecciona una cuenta origen primero');
      return;
    }

    const destinationKey = prompt('Clave pública de la cuenta destino:');
    if (!destinationKey) {
      return;
    }

    const amount = prompt('Cantidad a enviar:');
    if (!amount || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) {
      return;
    }

    setIsLoading(true);
    setResult(null);

    try {
      const stellarAsset = new Asset(asset.code, asset.issuer);
      
      // Verificar trustline del receptor
      const hasTrust = await assetService.hasTrustline(destinationKey, stellarAsset);
      
      if (!hasTrust) {
        const createTrust = confirm(
          `La cuenta destino no tiene trustline para ${asset.code}. ` +
          `Necesitas que cree una trustline primero. ¿Deseas continuar?`
        );
        if (!createTrust) {
          setIsLoading(false);
          return;
        }
      }

      const paymentResult = await assetService.sendAssetPayment(
        currentAccount.secretKey,
        destinationKey,
        stellarAsset,
        amount
      );

      setResult({
        success: true,
        message: `Pago de ${amount} ${asset.code} enviado exitosamente`,
        hash: paymentResult.hash,
        stellarExpertUrl: paymentResult.stellarExpertUrl,
      });

      await refreshBalances(currentAccount.publicKey);
      await refreshBalances(destinationKey);
    } catch (error: any) {
      setResult({
        success: false,
        message: error.message || 'Error enviando pago con asset',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="asset-manager">
      <h2>🪙 Gestión de Assets Personalizados (Workshop 3)</h2>
      <p className="description">
        Crea tokens personalizados, establece trustlines, emite tokens y envía pagos con assets personalizados.
      </p>

      <div className="asset-tabs">
        <button
          className={`tab-button ${action === 'create' ? 'active' : ''}`}
          onClick={() => setAction('create')}
        >
          Crear Asset
        </button>
        <button
          className={`tab-button ${action === 'trustline' ? 'active' : ''}`}
          onClick={() => setAction('trustline')}
        >
          Crear Trustline
        </button>
        <button
          className={`tab-button ${action === 'issue' ? 'active' : ''}`}
          onClick={() => setAction('issue')}
        >
          Emitir Tokens
        </button>
        <button
          className={`tab-button ${action === 'pay' ? 'active' : ''}`}
          onClick={() => setAction('pay')}
        >
          Enviar con Asset
        </button>
      </div>

      {action === 'create' && (
        <div className="asset-section">
          <h3>Crear Nuevo Asset</h3>
          <div className="form-group">
            <label>Código del Asset (ej: USDCX):</label>
            <input
              type="text"
              placeholder="USDCX"
              value={assetCode}
              onChange={(e) => setAssetCode(e.target.value.toUpperCase())}
              className="form-input"
              maxLength={12}
            />
            <small>Máximo 12 caracteres, solo letras y números</small>
          </div>

          <div className="form-group">
            <label>Clave Pública del Issuer:</label>
            {issuerAccount ? (
              <div className="account-display">
                <strong>{issuerAccount.name}</strong>
                <code>{issuerAccount.publicKey}</code>
                <button
                  className="btn btn-quick"
                  onClick={() => setIssuerPublicKey(issuerAccount.publicKey)}
                >
                  Usar Cuenta Actual
                </button>
              </div>
            ) : (
              <input
                type="text"
                placeholder="GABC..."
                value={issuerPublicKey}
                onChange={(e) => setIssuerPublicKey(e.target.value)}
                className="form-input"
              />
            )}
          </div>

          <button
            className="btn btn-primary"
            onClick={handleCreateAsset}
            disabled={!assetCode.trim() || !issuerPublicKey.trim()}
          >
            Crear Asset
          </button>
        </div>
      )}

      {action === 'trustline' && (
        <div className="asset-section">
          <h3>Crear Trustline</h3>
          <p>Una trustline permite que una cuenta reciba un asset específico.</p>
          {!currentAccount && (
            <div className="error-message">
              Selecciona una cuenta primero para crear la trustline
            </div>
          )}
          {createdAssets.length === 0 && (
            <div className="error-message">
              Crea un asset primero
            </div>
          )}
          {currentAccount && createdAssets.length > 0 && (
            <div className="assets-list">
              {createdAssets.map((asset, index) => (
                <div key={index} className="asset-item">
                  <div className="asset-info">
                    <strong>{asset.code}</strong>
                    <code>Issuer: {asset.issuer.substring(0, 20)}...</code>
                  </div>
                  <button
                    className="btn btn-secondary"
                    onClick={() => handleCreateTrustline(asset)}
                    disabled={isLoading}
                  >
                    {isLoading ? 'Creando...' : 'Crear Trustline'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {action === 'issue' && (
        <div className="asset-section">
          <h3>Emitir Tokens</h3>
          <p>El issuer emite tokens y los envía a un distribuidor.</p>
          {createdAssets.length === 0 && (
            <div className="error-message">
              Crea un asset primero
            </div>
          )}
          {createdAssets.length > 0 && (
            <div className="assets-list">
              {createdAssets.map((asset, index) => (
                <div key={index} className="asset-item">
                  <div className="asset-info">
                    <strong>{asset.code}</strong>
                    <code>Issuer: {asset.issuer.substring(0, 20)}...</code>
                  </div>
                  <button
                    className="btn btn-secondary"
                    onClick={() => handleIssueTokens(asset)}
                    disabled={isLoading || currentAccount?.publicKey !== asset.issuer}
                  >
                    {isLoading ? 'Emitiendo...' : 'Emitir Tokens'}
                  </button>
                  {currentAccount?.publicKey !== asset.issuer && (
                    <small className="warning">
                      Solo el issuer puede emitir tokens
                    </small>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {action === 'pay' && (
        <div className="asset-section">
          <h3>Enviar Pago con Asset</h3>
          <p>Envía un pago usando un asset personalizado en lugar de XLM.</p>
          {!currentAccount && (
            <div className="error-message">
              Selecciona una cuenta origen primero
            </div>
          )}
          {createdAssets.length === 0 && (
            <div className="error-message">
              Crea un asset primero
            </div>
          )}
          {currentAccount && createdAssets.length > 0 && (
            <div className="assets-list">
              {createdAssets.map((asset, index) => (
                <div key={index} className="asset-item">
                  <div className="asset-info">
                    <strong>{asset.code}</strong>
                    <code>Issuer: {asset.issuer.substring(0, 20)}...</code>
                  </div>
                  <button
                    className="btn btn-secondary"
                    onClick={() => handleSendAssetPayment(asset)}
                    disabled={isLoading}
                  >
                    {isLoading ? 'Enviando...' : 'Enviar Pago'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {createdAssets.length > 0 && (
        <div className="created-assets">
          <h4>Assets Creados:</h4>
          <ul>
            {createdAssets.map((asset, index) => (
              <li key={index}>
                <strong>{asset.code}</strong> - Issuer: {asset.issuer.substring(0, 20)}...
              </li>
            ))}
          </ul>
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
        <h4>🎓 Conceptos del Workshop 3:</h4>
        <ul>
          <li>✓ <strong>Asset Code:</strong> Símbolo del token (ej: USDCX)</li>
          <li>✓ <strong>Issuer:</strong> Cuenta que emite y controla el asset</li>
          <li>✓ <strong>Trustline:</strong> Permiso para recibir un asset específico</li>
          <li>✓ <strong>Emisión:</strong> Proceso de crear tokens del issuer al distribuidor</li>
          <li>✓ <strong>Pago con Asset:</strong> Enviar tokens personalizados en lugar de XLM</li>
        </ul>
      </div>
    </div>
  );
};

