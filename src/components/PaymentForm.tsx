import { useState } from 'react';
import { useAccountContext } from '../context/AccountContext';
import { TransactionService } from '../services/TransactionService';
import { TransactionResult } from '../types/stellar';

export const PaymentForm: React.FC = () => {
  const { accounts, currentAccount, refreshBalances } = useAccountContext();
  const [destinationKey, setDestinationKey] = useState('');
  const [amount, setAmount] = useState('');
  const [memo, setMemo] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [transactionResult, setTransactionResult] = useState<TransactionResult | null>(null);
  const [validationError, setValidationError] = useState<string>('');

  const transactionService = new TransactionService();

  // Buscar cuentas Bob y Alice para selección rápida
  const bobAccount = accounts.find(acc => acc.name === 'Bob');
  const aliceAccount = accounts.find(acc => acc.name === 'Alice');

  const handleQuickSelect = (accountName: string) => {
    const account = accountName === 'Bob' ? bobAccount : aliceAccount;
    if (account) {
      setDestinationKey(account.publicKey);
      setValidationError('');
    }
  };

  const validateForm = (): boolean => {
    if (!currentAccount) {
      setValidationError('Por favor selecciona una cuenta origen primero');
      return false;
    }

    if (!destinationKey.trim()) {
      setValidationError('Ingresa la clave pública de la cuenta destino');
      return false;
    }

    if (!amount.trim() || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) {
      setValidationError('Ingresa una cantidad válida mayor a 0');
      return false;
    }

    if (destinationKey === currentAccount.publicKey) {
      setValidationError('No puedes enviar a ti mismo');
      return false;
    }

    setValidationError('');
    return true;
  };

  const handleSendPayment = async () => {
    if (!validateForm() || !currentAccount) {
      return;
    }

    setIsLoading(true);
    setTransactionResult(null);
    setValidationError('');

    try {
      // Validar que la cuenta destino existe
      const destinationExists = await transactionService.validateDestinationAccount(destinationKey);
      if (!destinationExists) {
        setValidationError('La cuenta destino no existe o no está activa en la red. Actívala primero con Friendbot.');
        setIsLoading(false);
        return;
      }

      // Enviar el pago
      const result = await transactionService.sendPayment(
        currentAccount.secretKey,
        destinationKey,
        amount,
        memo || undefined
      );

      setTransactionResult({
        hash: result.hash,
        stellarExpertUrl: result.stellarExpertUrl,
        success: true,
      });

      // Limpiar formulario
      setAmount('');
      setMemo('');

      // Refrescar balances de ambas cuentas
      await refreshBalances(currentAccount.publicKey);
      await refreshBalances(destinationKey);
    } catch (error: any) {
      setTransactionResult({
        hash: '',
        stellarExpertUrl: '',
        success: false,
        error: error.message || 'Error desconocido al enviar la transacción',
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (!currentAccount) {
    return (
      <div className="payment-form no-account">
        <p>Por favor selecciona una cuenta origen para enviar pagos</p>
      </div>
    );
  }

  return (
    <div className="payment-form">
      <h2>💸 Enviar Pago (Workshop 2)</h2>
      <p className="description">
        Crea y envía una transacción de pago firmada criptográficamente a la red Stellar.
      </p>

      <div className="form-section">
        <div className="form-group">
          <label>Cuenta Origen (Desde):</label>
          <div className="account-display">
            <strong>{currentAccount.name}</strong>
            <code>{currentAccount.publicKey}</code>
            <span className="balance-info">
              Balance: {currentAccount.balances?.find(b => b.asset === 'XLM')?.balance || '0.0000000'} XLM
            </span>
          </div>
        </div>

        <div className="form-group">
          <label>Cuenta Destino (Para):</label>
          <div className="quick-select-buttons">
            {bobAccount && bobAccount.publicKey !== currentAccount.publicKey && (
              <button
                type="button"
                className="btn btn-quick"
                onClick={() => handleQuickSelect('Bob')}
              >
                👤 Bob
              </button>
            )}
            {aliceAccount && aliceAccount.publicKey !== currentAccount.publicKey && (
              <button
                type="button"
                className="btn btn-quick"
                onClick={() => handleQuickSelect('Alice')}
              >
                👤 Alice
              </button>
            )}
          </div>
          <input
            type="text"
            placeholder="Clave pública de la cuenta destino (ej: GABC...)"
            value={destinationKey}
            onChange={(e) => {
              setDestinationKey(e.target.value);
              setValidationError('');
            }}
            className="form-input"
          />
        </div>

        <div className="form-group">
          <label>Cantidad (XLM):</label>
          <input
            type="number"
            step="0.0000001"
            min="0.0000001"
            placeholder="0.0"
            value={amount}
            onChange={(e) => {
              setAmount(e.target.value);
              setValidationError('');
            }}
            className="form-input"
          />
        </div>

        <div className="form-group">
          <label>Memo (Opcional):</label>
          <input
            type="text"
            placeholder="Mensaje opcional para la transacción"
            value={memo}
            onChange={(e) => setMemo(e.target.value)}
            className="form-input"
            maxLength={28}
          />
          <small>Máximo 28 caracteres</small>
        </div>

        {validationError && (
          <div className="error-message">
            ⚠️ {validationError}
          </div>
        )}

        <button
          className="btn btn-primary btn-large"
          onClick={handleSendPayment}
          disabled={isLoading || !!validationError}
        >
          {isLoading ? 'Enviando transacción...' : '📤 Enviar Pago'}
        </button>

        {transactionResult && (
          <div className={`transaction-result ${transactionResult.success ? 'success' : 'error'}`}>
            {transactionResult.success ? (
              <>
                <h3>✅ Transacción Enviada Exitosamente</h3>
                <div className="transaction-details">
                  <p><strong>Hash:</strong></p>
                  <code className="transaction-hash">{transactionResult.hash}</code>
                  <a
                    href={transactionResult.stellarExpertUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-outline"
                  >
                    🔍 Ver en Stellar Expert
                  </a>
                </div>
                <p className="success-message">
                  La transacción ha sido firmada y enviada a la red. 
                  Puedes verificar su estado en Stellar Expert.
                </p>
              </>
            ) : (
              <>
                <h3>❌ Error al Enviar Transacción</h3>
                <p className="error-message">{transactionResult.error}</p>
                <div className="error-help">
                  <strong>Errores comunes:</strong>
                  <ul>
                    <li><code>tx_bad_auth</code>: La transacción no está firmada correctamente</li>
                    <li><code>op_underfunded</code>: Saldo insuficiente</li>
                    <li><code>op_no_account</code>: Cuenta destino no existe</li>
                  </ul>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      <div className="workshop-info">
        <h4>🎓 Conceptos del Workshop 2:</h4>
        <ul>
          <li>✓ <strong>Source account:</strong> Cuenta que origina la transacción</li>
          <li>✓ <strong>Sequence number:</strong> Previene duplicados</li>
          <li>✓ <strong>Operations:</strong> Acciones como pago, trustline, etc.</li>
          <li>✓ <strong>Memo:</strong> Campo opcional para mensajes</li>
          <li>✓ <strong>Signature:</strong> Firma criptográfica del emisor</li>
          <li>✓ <strong>submitTransaction:</strong> Envío a la red Stellar</li>
        </ul>
      </div>
    </div>
  );
};

