import { Keypair, Horizon } from '@stellar/stellar-sdk';

/**
 * Servicio base para interactuar con la red Stellar
 * Maneja la generación de cuentas, activación con Friendbot y consulta de balances
 */
export class StellarService {
  private server: Horizon.Server;

  constructor(_networkPassphrase: string = 'Test SDF Network ; September 2015') {
    // Configurar el servidor Horizon para Testnet
    this.server = new Horizon.Server('https://horizon-testnet.stellar.org', {
      allowHttp: true,
    });
  }

  /**
   * Genera un nuevo par de claves (pública y secreta)
   * @returns Keypair con la clave pública y secreta
   */
  generateKeypair(): Keypair {
    return Keypair.random();
  }

  /**
   * Activa una cuenta en Testnet usando Friendbot
   * @param publicKey - Clave pública de la cuenta a activar
   * @returns Promise que se resuelve cuando la cuenta está activada
   */
  async activateAccount(publicKey: string): Promise<void> {
    try {
      const response = await fetch(
        `https://friendbot.stellar.org/?addr=${publicKey}`
      );

      if (!response.ok) {
        throw new Error(`Error al activar cuenta: ${response.statusText}`);
      }

      // Esperar un momento para que la cuenta se propague en la red
      await new Promise((resolve) => setTimeout(resolve, 2000));
    } catch (error) {
      console.error('Error activando cuenta con Friendbot:', error);
      throw error;
    }
  }

  /**
   * Obtiene la información completa de una cuenta desde Horizon
   * @param publicKey - Clave pública de la cuenta
   * @returns AccountResponse con toda la información de la cuenta
   */
  async getAccount(publicKey: string): Promise<Horizon.AccountResponse> {
    try {
      return await this.server.loadAccount(publicKey);
    } catch (error) {
      console.error('Error obteniendo cuenta desde Horizon:', error);
      throw error;
    }
  }

  /**
   * Obtiene los balances de una cuenta
   * @param publicKey - Clave pública de la cuenta
   * @returns Array con los balances de la cuenta
   */
  async getBalances(publicKey: string): Promise<Array<{ asset: string; balance: string }>> {
    try {
      const account = await this.getAccount(publicKey);
      return account.balances.map((balance: any) => {
        const asset = balance.asset_type === 'native' 
          ? 'XLM' 
          : `${balance.asset_code}:${balance.asset_issuer}`;
        
        return {
          asset,
          balance: balance.balance,
        };
      });
    } catch (error) {
      console.error('Error obteniendo balances:', error);
      throw error;
    }
  }

  /**
   * Verifica si una cuenta existe y está activa en la red
   * @param publicKey - Clave pública de la cuenta
   * @returns true si la cuenta existe, false en caso contrario
   */
  async accountExists(publicKey: string): Promise<boolean> {
    try {
      await this.getAccount(publicKey);
      return true;
    } catch (error: any) {
      if (error.status === 404) {
        return false;
      }
      throw error;
    }
  }

  /**
   * Obtiene el servidor Horizon configurado
   * @returns Server instance
   */
  getServer(): Horizon.Server {
    return this.server;
  }
}

