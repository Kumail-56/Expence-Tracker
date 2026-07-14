import { createContext, useContext, useState, ReactNode, useCallback } from 'react';
import { TransactionModal } from '../components/TransactionModal';
import type { Transaction, TransactionType } from '../types';

interface ModalContextValue {
  openNewTransaction: (type?: TransactionType) => void;
  openEditTransaction: (tx: Transaction) => void;
}

const ModalContext = createContext<ModalContextValue | undefined>(undefined);

export function ModalProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{
    open: boolean;
    transaction: Transaction | null;
    defaultType?: TransactionType;
  }>({ open: false, transaction: null });

  const openNewTransaction = useCallback((type?: TransactionType) => {
    setState({ open: true, transaction: null, defaultType: type });
  }, []);

  const openEditTransaction = useCallback((tx: Transaction) => {
    setState({ open: true, transaction: tx });
  }, []);

  const close = useCallback(() => setState((s) => ({ ...s, open: false, transaction: null })), []);

  return (
    <ModalContext.Provider value={{ openNewTransaction, openEditTransaction }}>
      {children}
      <TransactionModal
        open={state.open}
        onClose={close}
        transaction={state.transaction}
        defaultType={state.defaultType}
      />
    </ModalContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTransactionModal() {
  const ctx = useContext(ModalContext);
  if (!ctx) throw new Error('useTransactionModal must be used within ModalProvider');
  return ctx;
}
