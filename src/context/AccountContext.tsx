import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { StellarAccount, AccountContextType } from '../types/stellar';
import { StellarService } from '../services/StellarService';

const AccountContext = createContext<AccountContextType | undefined>(undefined);

export const useAccountContext = () => {
  const context = useContext(AccountContext);
  if (!context) {
    throw new Error('useAccountContext debe usarse dentro de AccountProvider');
  }
  return context;
};

interface AccountProviderProps {
  children: ReactNode;
}

export const AccountProvider: React.FC<AccountProviderProps> = ({ children }) => {
  const [accounts, setAccounts] = useState<StellarAccount[]>([]);
  const [currentAccount, setCurrentAccount] = useState<StellarAccount | null>(null);
  const stellarService = new StellarService();

  /**
   * Genera una nueva cuenta Stellar
   */
  const generateAccount = useCallback((name: string): StellarAccount => {
    const keypair = stellarService.generateKeypair();
    const newAccount: StellarAccount = {
      publicKey: keypair.publicKey(),
      secretKey: keypair.secret(),
      name,
      isActivated: false,
      balances: [],
    };

    setAccounts((prev) => [...prev, newAccount]);
    return newAccount;
  }, []);

  /**
   * Activa una cuenta usando Friendbot
   */
  const activateAccount = useCallback(async (publicKey: string) => {
    try {
      await stellarService.activateAccount(publicKey);
      
      setAccounts((prev) =>
        prev.map((acc) =>
          acc.publicKey === publicKey
            ? { ...acc, isActivated: true }
            : acc
        )
      );

      if (currentAccount?.publicKey === publicKey) {
        setCurrentAccount((prev) =>
          prev ? { ...prev, isActivated: true } : null
        );
      }

      // Refrescar balances después de activar
      await refreshBalances(publicKey);
    } catch (error) {
      console.error('Error activando cuenta:', error);
      throw error;
    }
  }, [currentAccount]);

  /**
   * Refresca los balances de una cuenta
   */
  const refreshBalances = useCallback(async (publicKey: string) => {
    try {
      const balances = await stellarService.getBalances(publicKey);
      
      setAccounts((prev) =>
        prev.map((acc) =>
          acc.publicKey === publicKey
            ? { ...acc, balances }
            : acc
        )
      );

      if (currentAccount?.publicKey === publicKey) {
        setCurrentAccount((prev) =>
          prev ? { ...prev, balances } : null
        );
      }
    } catch (error) {
      console.error('Error refrescando balances:', error);
      // Si la cuenta no existe, marcarla como no activada
      setAccounts((prev) =>
        prev.map((acc) =>
          acc.publicKey === publicKey
            ? { ...acc, isActivated: false, balances: [] }
            : acc
        )
      );
    }
  }, [currentAccount]);

  /**
   * Limpia todas las cuentas
   */
  const clearAccounts = useCallback(() => {
    setAccounts([]);
    setCurrentAccount(null);
  }, []);

  const value: AccountContextType = {
    accounts,
    currentAccount,
    generateAccount,
    activateAccount,
    refreshBalances,
    setCurrentAccount,
    clearAccounts,
  };

  return (
    <AccountContext.Provider value={value}>
      {children}
    </AccountContext.Provider>
  );
};

