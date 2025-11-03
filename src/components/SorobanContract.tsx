import { useState } from 'react';
import { SorobanService } from '../services/SorobanService';

export const SorobanContract: React.FC = () => {
  const [contractId, setContractId] = useState('');
  const [result, setResult] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [functionResult, setFunctionResult] = useState<string>('');

  const sorobanService = new SorobanService();

  const handleInvokeFunction = async (functionName: string) => {
    if (!contractId.trim()) {
      setResult({
        type: 'error',
        message: 'Ingresa un Contract ID primero',
      });
      return;
    }

    setIsLoading(true);
    setResult(null);
    setFunctionResult('');

    try {
      let result: string;

      switch (functionName) {
        case 'greet':
          result = await sorobanService.greet(contractId);
          break;
        case 'get_admin':
          result = await sorobanService.getAdmin(contractId);
          break;
        case 'get_token':
          result = await sorobanService.getToken(contractId);
          break;
        case 'is_initialized':
          result = await sorobanService.isInitialized(contractId);
          break;
        default:
          result = 'Función no reconocida';
      }

      setFunctionResult(result);
      setResult({
        type: 'success',
        message: `Instrucciones para invocar ${functionName} generadas`,
      });
    } catch (error: any) {
      setResult({
        type: 'error',
        message: error.message || 'Error invocando función',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGetContractInfo = async () => {
    if (!contractId.trim()) {
      setResult({
        type: 'error',
        message: 'Ingresa un Contract ID primero',
      });
      return;
    }

    setIsLoading(true);
    setResult(null);

    try {
      const info = await sorobanService.getContractInfo(contractId);
      setResult({
        type: 'success',
        message: `Información del contrato obtenida. Contract ID: ${contractId}`,
      });
      setFunctionResult(JSON.stringify(info, null, 2));
    } catch (error: any) {
      setResult({
        type: 'error',
        message: error.message || 'Error obteniendo información del contrato',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="soroban-contract">
      <h2>🤖 Contratos Soroban (Workshop 4)</h2>
      <p className="description">
        Interactúa con contratos inteligentes desplegados en Soroban.
        Ingresa el Contract ID del contrato desplegado y prueba las funciones disponibles.
      </p>

      <div className="form-section">
        <div className="form-group">
          <label>Contract ID:</label>
          <input
            type="text"
            placeholder="CBAH4Z5CNELXMN7PVW2SAAB6QVOID34SAQAFHJF7Q7JUNACRQEJX66MB"
            value={contractId}
            onChange={(e) => {
              setContractId(e.target.value);
              setResult(null);
              setFunctionResult('');
            }}
            className="form-input"
          />
          <small>
            El Contract ID se obtiene después de desplegar con Stellar CLI
          </small>
        </div>

        <div className="contract-actions">
          <h3>Funciones del Contrato</h3>
          
          <div className="function-buttons">
            <button
              className="btn btn-secondary"
              onClick={() => handleInvokeFunction('greet')}
              disabled={isLoading || !contractId.trim()}
            >
              👋 Greet
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => handleInvokeFunction('get_admin')}
              disabled={isLoading || !contractId.trim()}
            >
              👤 Get Admin
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => handleInvokeFunction('get_token')}
              disabled={isLoading || !contractId.trim()}
            >
              🪙 Get Token
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => handleInvokeFunction('is_initialized')}
              disabled={isLoading || !contractId.trim()}
            >
              ✓ Is Initialized
            </button>
            <button
              className="btn btn-primary"
              onClick={handleGetContractInfo}
              disabled={isLoading || !contractId.trim()}
            >
              ℹ️ Info del Contrato
            </button>
          </div>
        </div>

        {result && (
          <div className={`transaction-result ${result.type === 'success' ? 'success' : 'error'}`}>
            <h3>{result.type === 'success' ? '✅ Éxito' : '❌ Error'}</h3>
            <p>{result.message}</p>
          </div>
        )}

        {functionResult && (
          <div className="function-result">
            <h4>Resultado / Instrucciones:</h4>
            <pre className="code-block">{functionResult}</pre>
          </div>
        )}

        {contractId && (
          <div className="contract-links">
            <a
              href={sorobanService.getStellarExpertUrl(contractId)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline"
            >
              🔍 Ver en Stellar Expert
            </a>
          </div>
        )}
      </div>

      <div className="workshop-info">
        <h4>🎓 Conceptos del Workshop 4:</h4>
        <ul>
          <li>✓ <strong>Soroban:</strong> Sistema de contratos inteligentes de Stellar</li>
          <li>✓ <strong>__constructor:</strong> Se ejecuta automáticamente al deploy</li>
          <li>✓ <strong>initialize:</strong> Inicialización manual después del deploy</li>
          <li>✓ <strong>WASM:</strong> Contratos compilados a WebAssembly</li>
          <li>✓ <strong>Storage:</strong> Persistencia de datos en el contrato</li>
          <li>✓ <strong>Testnet:</strong> Red de pruebas para desarrollar sin costo</li>
        </ul>

        <div className="setup-instructions">
          <h4>📋 Para desplegar tu propio contrato:</h4>
          <ol>
            <li>Instala Rust y Stellar CLI (ver WORKSHOP4_SETUP.md)</li>
            <li>Compila el contrato: <code>./scripts/build.sh</code></li>
            <li>Optimiza WASM: <code>./scripts/optimize.sh</code></li>
            <li>Despliega: <code>./scripts/deploy.sh</code></li>
            <li>Copia el Contract ID que aparece</li>
            <li>Pégalo arriba para interactuar con el contrato</li>
          </ol>
        </div>
      </div>
    </div>
  );
};

