import { 
  Keypair,
  TransactionBuilder,
  Asset,
  Operation,
  Claimant,
  xdr
} from '@stellar/stellar-sdk';
import { StellarService } from './StellarService';

/**
 * Servicio para manejar Claimable Balances en Stellar
 * Permite crear y reclamar balances con condiciones
 */
export class ClaimableBalanceService {
  private stellarService: StellarService;
  private networkPassphrase: string;

  constructor(networkPassphrase: string = 'Test SDF Network ; September 2015') {
    this.stellarService = new StellarService();
    this.networkPassphrase = networkPassphrase;
  }

  /**
   * Crea un Claimable Balance
   * Los fondos quedan en el ledger hasta que se cumplan las condiciones
   * @param sourceSecretKey - Clave secreta de quien crea el balance
   * @param asset - Asset del balance
   * @param amount - Cantidad del balance
   * @param claimants - Array de claimants (quienes pueden reclamar)
   * @returns Hash de la transacción y ID del Claimable Balance
   */
  async createClaimableBalance(
    sourceSecretKey: string,
    asset: Asset,
    amount: string,
    claimants: Array<{ publicKey: string; predicate?: xdr.ClaimPredicate }>
  ): Promise<{ hash: string; balanceId: string; stellarExpertUrl: string }> {
    try {
      const sourceKeypair = Keypair.fromSecret(sourceSecretKey);
      const sourceAccount = await this.stellarService.getAccount(sourceKeypair.publicKey());

      const transaction = new TransactionBuilder(sourceAccount, {
        fee: '100',
        networkPassphrase: this.networkPassphrase,
      });

      // Crear array de Claimants
      const claimantObjects = claimants.map(claimant => {
        const predicate = claimant.predicate || xdr.ClaimPredicate.claimPredicateUnconditional();
        return new Claimant(claimant.publicKey, predicate);
      });

      const createBalanceOperation = Operation.createClaimableBalance({
        asset: asset,
        amount: amount,
        claimants: claimantObjects,
      });

      transaction.addOperation(createBalanceOperation);
      const builtTransaction = transaction.setTimeout(30).build();
      builtTransaction.sign(sourceKeypair);

      const server = this.stellarService.getServer();
      const response = await server.submitTransaction(builtTransaction);

      // Obtener el ID del Claimable Balance desde los efectos de Horizon
      let balanceId = '';
      
      try {
        const effects = await server.effects()
          .forTransaction(response.hash)
          .call();
        
        const createEffect = effects.records.find((effect: any) => 
          effect.type === 'claimable_balance_created'
        );
        
        if (createEffect && (createEffect as any).balance_id) {
          balanceId = (createEffect as any).balance_id;
        }
      } catch (e) {
        console.warn('No se pudo obtener balanceId de efectos:', e);
        // Si no podemos obtener el balanceId de los efectos, 
        // el usuario puede encontrarlo en Stellar Expert usando el hash
      }

      const stellarExpertUrl = `https://stellar.expert/explorer/testnet/tx/${response.hash}`;

      return {
        hash: response.hash,
        balanceId,
        stellarExpertUrl,
      };
    } catch (error: any) {
      console.error('Error creando Claimable Balance:', error);
      throw this.handleError(error);
    }
  }

  /**
   * Reclama un Claimable Balance
   * @param claimantSecretKey - Clave secreta de quien reclama
   * @param balanceId - ID del Claimable Balance a reclamar
   * @returns Hash de la transacción
   */
  async claimBalance(
    claimantSecretKey: string,
    balanceId: string
  ): Promise<{ hash: string; stellarExpertUrl: string }> {
    try {
      const claimantKeypair = Keypair.fromSecret(claimantSecretKey);
      const claimantAccount = await this.stellarService.getAccount(claimantKeypair.publicKey());

      const transaction = new TransactionBuilder(claimantAccount, {
        fee: '100',
        networkPassphrase: this.networkPassphrase,
      });

      const claimOperation = Operation.claimClaimableBalance({
        balanceId: balanceId,
      });

      transaction.addOperation(claimOperation);
      const builtTransaction = transaction.setTimeout(30).build();
      builtTransaction.sign(claimantKeypair);

      const server = this.stellarService.getServer();
      const response = await server.submitTransaction(builtTransaction);

      const stellarExpertUrl = `https://stellar.expert/explorer/testnet/tx/${response.hash}`;

      return {
        hash: response.hash,
        stellarExpertUrl,
      };
    } catch (error: any) {
      console.error('Error reclamando balance:', error);
      throw this.handleError(error);
    }
  }

  /**
   * Obtiene Claimable Balances disponibles para una cuenta
   * @param publicKey - Clave pública de la cuenta
   * @returns Array de Claimable Balances
   */
  async getClaimableBalances(publicKey: string): Promise<any[]> {
    try {
      const server = this.stellarService.getServer();
      const response = await server.claimableBalances()
        .claimant(publicKey)
        .call();
      
      return response.records || [];
    } catch (error) {
      console.error('Error obteniendo Claimable Balances:', error);
      return [];
    }
  }

  /**
   * Crea un Claimable Balance con predicate incondicional (se puede reclamar inmediatamente)
   * @param sourceSecretKey - Clave secreta de quien crea
   * @param asset - Asset del balance
   * @param amount - Cantidad
   * @param destinationPublicKey - Clave pública de quien puede reclamar
   * @returns Hash y balanceId
   */
  async createUnconditionalClaimableBalance(
    sourceSecretKey: string,
    asset: Asset,
    amount: string,
    destinationPublicKey: string
  ): Promise<{ hash: string; balanceId: string; stellarExpertUrl: string }> {
    const claimants = [
      {
        publicKey: destinationPublicKey,
        predicate: xdr.ClaimPredicate.claimPredicateUnconditional(),
      },
    ];

    return this.createClaimableBalance(sourceSecretKey, asset, amount, claimants);
  }

  /**
   * Maneja errores comunes
   */
  private handleError(error: any): Error {
    if (error.response?.data?.extras?.result_codes) {
      const resultCodes = error.response.data.extras.result_codes;
      
      if (resultCodes.operations?.includes('op_claim_claimable_balance_does_not_exist')) {
        return new Error('Claimable Balance no existe: El ID proporcionado no es válido.');
      }
      
      if (resultCodes.operations?.includes('op_claim_claimable_balance_cannot_claim')) {
        return new Error('No puedes reclamar este balance: No cumples las condiciones requeridas.');
      }

      if (resultCodes.operations?.includes('op_claim_claimable_balance_line_full')) {
        return new Error('Trustline llena: Tu trustline para este asset está al límite.');
      }
    }

    return error instanceof Error ? error : new Error(`Error: ${String(error)}`);
  }
}

