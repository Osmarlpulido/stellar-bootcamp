/**
 * Tipos para la aplicación Stellar
 */

export interface StellarAccount {
  publicKey: string;
  secretKey: string;
  name: string;
  balances?: Array<{ asset: string; balance: string }>;
  isActivated?: boolean;
}

export interface AccountContextType {
  accounts: StellarAccount[];
  currentAccount: StellarAccount | null;
  generateAccount: (name: string) => StellarAccount;
  activateAccount: (publicKey: string) => Promise<void>;
  refreshBalances: (publicKey: string) => Promise<void>;
  setCurrentAccount: (account: StellarAccount | null) => void;
  clearAccounts: () => void;
}

export interface TransactionResult {
  hash: string;
  stellarExpertUrl: string;
  success: boolean;
  error?: string;
}

export interface AssetInfo {
  code: string;
  issuer: string;
  issuerName?: string;
}

export interface ClaimableBalanceInfo {
  id: string;
  asset: string;
  amount: string;
  claimants: Array<{ destination: string; predicate: any }>;
  sponsor?: string;
}
