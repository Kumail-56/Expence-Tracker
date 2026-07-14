import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { fetchCategories } from '../lib/categories';
import { fetchTransactions } from '../lib/transactions';
import { fetchBudgets } from '../lib/budgets';
import { fetchSavingsGoals } from '../lib/savingsGoals';
import { fetchNotifications } from '../lib/notifications';
import type {
  Category,
  Transaction,
  Budget,
  SavingsGoal,
  Notification,
} from '../types';

interface DataState {
  categories: Category[];
  transactions: Transaction[];
  budgets: Budget[];
  savingsGoals: SavingsGoal[];
  notifications: Notification[];
  loading: boolean;
  error: string | null;
  reload: () => Promise<void>;
}

export function useUserData(): DataState {
  const { user } = useAuth();
  const [state, setState] = useState<DataState>({
    categories: [],
    transactions: [],
    budgets: [],
    savingsGoals: [],
    notifications: [],
    loading: true,
    error: null,
    reload: () => Promise.resolve(),
  });

  const load = useCallback(async () => {
    if (!user) {
      setState({
        categories: [],
        transactions: [],
        budgets: [],
        savingsGoals: [],
        notifications: [],
        loading: false,
        error: null,
        reload: () => Promise.resolve(),
      });
      return;
    }
    setState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const [categories, transactions, budgets, savingsGoals, notifications] = await Promise.all([
        fetchCategories(user.id),
        fetchTransactions(user.id),
        fetchBudgets(user.id),
        fetchSavingsGoals(user.id),
        fetchNotifications(user.id),
      ]);
      setState({
        categories,
        transactions,
        budgets,
        savingsGoals,
        notifications,
        loading: false,
        error: null,
        reload: load,
      });
    } catch (err) {
      setState((prev) => ({
        ...prev,
        loading: false,
        error: err instanceof Error ? err.message : 'Failed to load data',
        reload: load,
      }));
    }
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  return state;
}
