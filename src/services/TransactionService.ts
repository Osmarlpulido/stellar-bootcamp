import { 
  Keypair, 
  Transaction,
  TransactionBuilder,
  Asset,
  Operation,
  Memo
} from '@stellar/stellar-sdk';
import { StellarService } from './StellarService';

/**
 * Servicio para manejar transacciones en Stellar
 * Incluye creación, firma, envío y manejo de errores
 */
export class TransactionService {
  private stellarService: StellarService;
  private networkPassphrase: string;

  constructor(networkPassphrase: string = 'Test SDF Network ; September 2015') {
    this.stellarService = new StellarService();
    this.networkPassphrase = networkPassphrase;
  }

  /**
   * Crea una transacción de pago
   * @param sourceSecretKey - Clave secreta de la cuenta origen
   * @param destinationPublicKey - Clave pública de la cuenta destino
   * @param amount - Cantidad a enviar (en XLM)
   * @param memo - Memo opcional para la transacción
   * @returns Transaction firmada y lista para enviar
   */
  async createPaymentTransaction(
    sourceSecretKey: string,
    destinationPublicKey: string,
    amount: string,
    memo?: string
  ): Promise<Transaction> {
    try {
      const sourceKeypair = Keypair.fromSecret(sourceSecretKey);
      const sourceAccount = await this.stellarService.getAccount(sourceKeypair.publicKey());

      // Crear la transacción
      const transaction = new TransactionBuilder(sourceAccount, {
        fee: '100', // Fee base en stroops (0.00001 XLM)
        networkPassphrase: this.networkPassphrase,
      });

      // Agregar la operación de pago
      const paymentOperation = Operation.payment({
        destination: destinationPublicKey,
        asset: Asset.native(), // XLM
        amount: amount,
      });

      transaction.addOperation(paymentOperation);

      // Agregar memo si se proporciona
      if (memo) {
        transaction.addMemo(Memo.text(memo));
      }

      // Construir la transacción
      const builtTransaction = transaction.setTimeout(30).build();

      // Firmar la transacción
      builtTransaction.sign(sourceKeypair);

      return builtTransaction;
    } catch (error) {
      console.error('Error creando transacción de pago:', error);
      throw this.handleTransactionError(error);
    }
  }

  /**
   * Envía una transacción a la red Stellar
   * @param transaction - Transacción firmada
   * @returns Response con el hash de la transacción
   */
  async submitTransaction(transaction: Transaction): Promise<any> {
    try {
      const server = this.stellarService.getServer();
      const response = await server.submitTransaction(transaction);
      return response;
    } catch (error: any) {
      console.error('Error enviando transacción:', error);
      throw this.handleTransactionError(error);
    }
  }

  /**
   * Realiza un pago completo (crear, firmar y enviar)
   * @param sourceSecretKey - Clave secreta de la cuenta origen
   * @param destinationPublicKey - Clave pública de la cuenta destino
   * @param amount - Cantidad a enviar (en XLM)
   * @param memo - Memo opcional
   * @returns Hash de la transacción y URL de Stellar Expert
   */
  async sendPayment(
    sourceSecretKey: string,
    destinationPublicKey: string,
    amount: string,
    memo?: string
  ): Promise<{ hash: string; stellarExpertUrl: string }> {
    try {
      // Crear y firmar la transacción
      const transaction = await this.createPaymentTransaction(
        sourceSecretKey,
        destinationPublicKey,
        amount,
        memo
      );

      // Enviar la transacción
      const response = await this.submitTransaction(transaction);

      // URL para verificar en Stellar Expert
      const stellarExpertUrl = `https://stellar.expert/explorer/testnet/tx/${response.hash}`;

      return {
        hash: response.hash,
        stellarExpertUrl,
      };
    } catch (error) {
      console.error('Error enviando pago:', error);
      throw this.handleTransactionError(error);
    }
  }

  /**
   * Maneja errores comunes de transacciones y los traduce a mensajes legibles
   * @param error - Error de la transacción
   * @returns Error con mensaje traducido
   */
  private handleTransactionError(error: any): Error {
    if (error.response) {
      const status = error.response.status;
      const data = error.response.data;

      // Errores comunes de Stellar
      if (data?.extras?.result_codes) {
        const resultCodes = data.extras.result_codes;

        // tx_bad_auth: firma inválida o faltante
        if (resultCodes.transaction === 'tx_bad_auth') {
          return new Error('Error de autenticación: La transacción no está firmada correctamente o falta la firma.');
        }

        // op_underfunded: saldo insuficiente
        if (resultCodes.operations?.includes('op_underfunded')) {
          return new Error('Saldo insuficiente: No tienes suficiente XLM para realizar esta transacción.');
        }

        // op_no_account: destino no fondeado
        if (resultCodes.operations?.includes('op_no_account')) {
          return new Error('Cuenta destino no existe: La cuenta destino no está activa en la red.');
        }

        // tx_insufficient_fee: fee insuficiente
        if (resultCodes.transaction === 'tx_insufficient_fee') {
          return new Error('Fee insuficiente: El fee de la transacción es muy bajo.');
        }

        // Mostrar códigos de error para debugging
        return new Error(
          `Error en transacción: ${resultCodes.transaction || 'unknown'}. ` +
          `Operaciones: ${resultCodes.operations?.join(', ') || 'none'}`
        );
      }

      // Error HTTP genérico
      if (status === 400) {
        return new Error(`Error 400: Solicitud inválida. ${data?.detail || ''}`);
      }
      if (status === 404) {
        return new Error('Error 404: Recurso no encontrado.');
      }
      if (status === 500) {
        return new Error('Error 500: Error interno del servidor de Stellar.');
      }
    }

    // Error genérico
    return error instanceof Error 
      ? error 
      : new Error(`Error desconocido: ${String(error)}`);
  }

  /**
   * Obtiene información de una transacción por su hash
   * @param transactionHash - Hash de la transacción
   * @returns Información de la transacción
   */
  async getTransaction(transactionHash: string): Promise<any> {
    try {
      const server = this.stellarService.getServer();
      return await server.transactions().transaction(transactionHash).call();
    } catch (error) {
      console.error('Error obteniendo transacción:', error);
      throw error;
    }
  }

  /**
   * Valida si una cuenta destino existe y está activa
   * @param publicKey - Clave pública de la cuenta
   * @returns true si la cuenta existe
   */
  async validateDestinationAccount(publicKey: string): Promise<boolean> {
    try {
      return await this.stellarService.accountExists(publicKey);
    } catch (error) {
      return false;
    }
  }
}

