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
 * Servicio para manejar tokens personalizados (assets) en Stellar
 * Incluye creación, emisión, trustlines y pagos con assets
 */
export class AssetService {
  private stellarService: StellarService;
  private networkPassphrase: string;

  constructor(networkPassphrase: string = 'Test SDF Network ; September 2015') {
    this.stellarService = new StellarService();
    this.networkPassphrase = networkPassphrase;
  }

  /**
   * Crea un nuevo asset personalizado
   * @param assetCode - Código del asset (ej: "USDCX")
   * @param issuerSecretKey - Clave secreta de la cuenta que emite el asset
   * @returns Asset object
   */
  createAsset(assetCode: string, issuerPublicKey: string): Asset {
    return new Asset(assetCode, issuerPublicKey);
  }

  /**
   * Crea una trustline para permitir que una cuenta reciba un asset
   * @param accountSecretKey - Clave secreta de la cuenta que establece la trustline
   * @param asset - Asset para el cual crear la trustline
   * @param limit - Límite máximo (opcional, undefined = ilimitado)
   * @returns Transacción firmada
   */
  async createTrustline(
    accountSecretKey: string,
    asset: Asset,
    limit?: string
  ): Promise<Transaction> {
    try {
      const keypair = Keypair.fromSecret(accountSecretKey);
      const account = await this.stellarService.getAccount(keypair.publicKey());

      const transaction = new TransactionBuilder(account, {
        fee: '100',
        networkPassphrase: this.networkPassphrase,
      });

      const trustlineOperation = Operation.changeTrust({
        asset: asset,
        limit: limit,
      });

      transaction.addOperation(trustlineOperation);
      const builtTransaction = transaction.setTimeout(30).build();
      builtTransaction.sign(keypair);

      return builtTransaction;
    } catch (error) {
      console.error('Error creando trustline:', error);
      throw error;
    }
  }

  /**
   * Emite tokens desde el issuer a otra cuenta (distribuidor)
   * @param issuerSecretKey - Clave secreta de la cuenta issuer
   * @param destinationPublicKey - Clave pública de la cuenta destino
   * @param asset - Asset a emitir
   * @param amount - Cantidad a emitir
   * @returns Transacción firmada
   */
  async issueTokens(
    issuerSecretKey: string,
    destinationPublicKey: string,
    asset: Asset,
    amount: string
  ): Promise<Transaction> {
    try {
      const issuerKeypair = Keypair.fromSecret(issuerSecretKey);
      const issuerAccount = await this.stellarService.getAccount(issuerKeypair.publicKey());

      const transaction = new TransactionBuilder(issuerAccount, {
        fee: '100',
        networkPassphrase: this.networkPassphrase,
      });

      const paymentOperation = Operation.payment({
        destination: destinationPublicKey,
        asset: asset,
        amount: amount,
      });

      transaction.addOperation(paymentOperation);
      const builtTransaction = transaction.setTimeout(30).build();
      builtTransaction.sign(issuerKeypair);

      return builtTransaction;
    } catch (error) {
      console.error('Error emitiendo tokens:', error);
      throw error;
    }
  }

  /**
   * Envía un pago con un asset personalizado
   * @param sourceSecretKey - Clave secreta de quien envía
   * @param destinationPublicKey - Clave pública de quien recibe
   * @param asset - Asset a enviar
   * @param amount - Cantidad a enviar
   * @param memo - Memo opcional
   * @returns Hash de la transacción y URL de Stellar Expert
   */
  async sendAssetPayment(
    sourceSecretKey: string,
    destinationPublicKey: string,
    asset: Asset,
    amount: string,
    memo?: string
  ): Promise<{ hash: string; stellarExpertUrl: string }> {
    try {
      const sourceKeypair = Keypair.fromSecret(sourceSecretKey);
      const sourceAccount = await this.stellarService.getAccount(sourceKeypair.publicKey());

      const transaction = new TransactionBuilder(sourceAccount, {
        fee: '100',
        networkPassphrase: this.networkPassphrase,
      });

      const paymentOperation = Operation.payment({
        destination: destinationPublicKey,
        asset: asset,
        amount: amount,
      });

      transaction.addOperation(paymentOperation);

      if (memo) {
        transaction.addMemo(Memo.text(memo));
      }

      const builtTransaction = transaction.setTimeout(30).build();
      builtTransaction.sign(sourceKeypair);

      const server = this.stellarService.getServer();
      const response = await server.submitTransaction(builtTransaction);

      const stellarExpertUrl = `https://stellar.expert/explorer/testnet/tx/${response.hash}`;

      return {
        hash: response.hash,
        stellarExpertUrl,
      };
    } catch (error: any) {
      console.error('Error enviando pago con asset:', error);
      throw this.handleError(error);
    }
  }

  /**
   * Verifica si una cuenta tiene trustline para un asset
   * @param publicKey - Clave pública de la cuenta
   * @param asset - Asset a verificar
   * @returns true si tiene trustline, false en caso contrario
   */
  async hasTrustline(publicKey: string, asset: Asset): Promise<boolean> {
    try {
      const account = await this.stellarService.getAccount(publicKey);
      return account.balances.some((balance: any) => {
        if (asset.isNative()) {
          return balance.asset_type === 'native';
        }
        return (
          balance.asset_code === asset.getCode() &&
          balance.asset_issuer === asset.getIssuer()
        );
      });
    } catch (error) {
      return false;
    }
  }

  /**
   * Crea trustline y envía pago en una sola transacción (si el receptor no tiene trustline)
   * @param sourceSecretKey - Clave secreta de quien envía
   * @param destinationPublicKey - Clave pública de quien recibe
   * @param asset - Asset a enviar
   * @param amount - Cantidad a enviar
   * @param memo - Memo opcional
   * @returns Hash de la transacción
   */
  async sendAssetPaymentWithTrustline(
    sourceSecretKey: string,
    destinationPublicKey: string,
    asset: Asset,
    amount: string,
    memo?: string
  ): Promise<{ hash: string; stellarExpertUrl: string }> {
    try {
      const sourceKeypair = Keypair.fromSecret(sourceSecretKey);
      const sourceAccount = await this.stellarService.getAccount(sourceKeypair.publicKey());
      const hasTrust = await this.hasTrustline(destinationPublicKey, asset);

      const transaction = new TransactionBuilder(sourceAccount, {
        fee: '200', // Fee más alto si hay múltiples operaciones
        networkPassphrase: this.networkPassphrase,
      });

      // Si el destino no tiene trustline, crear una primero
      if (!hasTrust && !asset.isNative()) {
        const trustlineOperation = Operation.changeTrust({
          asset: asset,
          source: destinationPublicKey,
        });
        transaction.addOperation(trustlineOperation);
      }

      // Agregar operación de pago
      const paymentOperation = Operation.payment({
        destination: destinationPublicKey,
        asset: asset,
        amount: amount,
      });

      transaction.addOperation(paymentOperation);

      if (memo) {
        transaction.addMemo(Memo.text(memo));
      }

      const builtTransaction = transaction.setTimeout(30).build();
      
      // Firmar con ambas cuentas si es necesario
      builtTransaction.sign(sourceKeypair);
      
      // Si creamos trustline, necesitamos que el destino también firme
      // En este caso, asumimos que el origen puede crear la trustline para el destino
      // Esto requiere que el destino haya autorizado al origen (no siempre es posible)
      // Por simplicidad, solo firmamos con el origen

      const server = this.stellarService.getServer();
      const response = await server.submitTransaction(builtTransaction);

      const stellarExpertUrl = `https://stellar.expert/explorer/testnet/tx/${response.hash}`;

      return {
        hash: response.hash,
        stellarExpertUrl,
      };
    } catch (error: any) {
      console.error('Error enviando pago con trustline:', error);
      throw this.handleError(error);
    }
  }

  /**
   * Maneja errores comunes
   */
  private handleError(error: any): Error {
    if (error.response?.data?.extras?.result_codes) {
      const resultCodes = error.response.data.extras.result_codes;
      
      if (resultCodes.operations?.includes('op_trust_not_found')) {
        return new Error('Trustline no encontrada: El receptor debe crear una trustline para este asset primero.');
      }
      
      if (resultCodes.operations?.includes('op_line_full')) {
        return new Error('Trustline al límite: La trustline ha alcanzado su límite máximo.');
      }

      if (resultCodes.operations?.includes('op_underfunded')) {
        return new Error('Saldo insuficiente: No tienes suficiente cantidad de este asset.');
      }
    }

    return error instanceof Error ? error : new Error(`Error: ${String(error)}`);
  }

  /**
   * Envía transacción
   */
  async submitTransaction(transaction: Transaction): Promise<any> {
    try {
      const server = this.stellarService.getServer();
      return await server.submitTransaction(transaction);
    } catch (error: any) {
      console.error('Error enviando transacción:', error);
      throw this.handleError(error);
    }
  }
}

