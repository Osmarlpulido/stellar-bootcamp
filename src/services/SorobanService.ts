
/**
 * Servicio para interactuar con contratos inteligentes de Soroban
 * Workshop 4 - Stellar Bootcamp
 */
export class SorobanService {
  private rpcUrl: string;

  constructor() {
    // RPC de Soroban para testnet
    this.rpcUrl = 'https://soroban-testnet.stellar.org:443';
  }

  /**
   * Invoca una función del contrato
   * @param contractId - ID del contrato desplegado
   * @param functionName - Nombre de la función a invocar
   * @param args - Argumentos para la función
   * @returns Resultado de la invocación
   */
  async invokeContractFunction(
    contractId: string,
    functionName: string,
    args: any[] = []
  ): Promise<any> {
    try {
      const response = await fetch(`${this.rpcUrl}/invoke`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contract_id: contractId,
          function: functionName,
          arguments: args,
        }),
      });

      if (!response.ok) {
        throw new Error(`Error invocando contrato: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error invocando contrato:', error);
      throw error;
    }
  }

  /**
   * Obtiene información del contrato usando Horizon
   * @param contractId - ID del contrato
   * @returns Información del contrato
   */
  async getContractInfo(contractId: string): Promise<any> {
    try {
      // Por ahora retornamos información básica
      // La búsqueda de transacciones de contratos requiere API específica
      return {
        contractId,
        message: 'Para ver transacciones del contrato, visita Stellar Expert',
        stellarExpertUrl: this.getStellarExpertUrl(contractId),
      };
    } catch (error) {
      console.error('Error obteniendo info del contrato:', error);
      throw error;
    }
  }

  /**
   * Llama a la función greet del contrato
   * @param contractId - ID del contrato
   * @returns Mensaje de saludo
   */
  async greet(contractId: string): Promise<string> {
    try {
      // Usar stellar-cli a través de una API local o servicio backend
      // Por ahora, retornamos instrucciones
      return 'Para invocar el contrato, usa Stellar CLI:\n\nstellar contract invoke \\\n  --id ' + contractId + ' \\\n  --network testnet \\\n  -- \\\n  greet';
    } catch (error) {
      console.error('Error en greet:', error);
      throw error;
    }
  }

  /**
   * Obtiene el admin del contrato
   * @param contractId - ID del contrato
   * @returns Address del admin
   */
  async getAdmin(contractId: string): Promise<string> {
    try {
      return 'Para obtener el admin, usa Stellar CLI:\n\nstellar contract invoke \\\n  --id ' + contractId + ' \\\n  --network testnet \\\n  -- \\\n  get_admin';
    } catch (error) {
      console.error('Error obteniendo admin:', error);
      throw error;
    }
  }

  /**
   * Obtiene el token configurado del contrato
   * @param contractId - ID del contrato
   * @returns Address del token
   */
  async getToken(contractId: string): Promise<string> {
    try {
      return 'Para obtener el token, usa Stellar CLI:\n\nstellar contract invoke \\\n  --id ' + contractId + ' \\\n  --network testnet \\\n  -- \\\n  get_token';
    } catch (error) {
      console.error('Error obteniendo token:', error);
      throw error;
    }
  }

  /**
   * Verifica si el contrato está inicializado
   * @param contractId - ID del contrato
   * @returns true si está inicializado
   */
  async isInitialized(contractId: string): Promise<string> {
    try {
      return 'Para verificar inicialización, usa Stellar CLI:\n\nstellar contract invoke \\\n  --id ' + contractId + ' \\\n  --network testnet \\\n  -- \\\n  is_initialized';
    } catch (error) {
      console.error('Error verificando inicialización:', error);
      throw error;
    }
  }

  /**
   * Genera URL de Stellar Expert para el contrato
   * @param contractId - ID del contrato
   * @returns URL de Stellar Expert
   */
  getStellarExpertUrl(contractId: string): string {
    return `https://stellar.expert/explorer/testnet/contract/${contractId}`;
  }
}

