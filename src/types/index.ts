export type TransactionType = 'income' | 'expense';

export interface Profile {
  id: string;
  full_name: string;
  avatar_url: string | null;
  currency: string;
  language: string;
  notify_budget: boolean;
  notify_transactions: boolean;
  notify_goals: boolean;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  user_id: string;
  name: string;
  type: TransactionType;
  icon: string;
  color: string;
  is_default: boolean;
  created_at: string;
}

export interface Transaction {
  id: string;
  user_id: string;
  category_id: string | null;
  type: TransactionType;
  amount: number;
  description: string;
  note: string | null;
  date: string;
  created_at: string;
  updated_at: string;
  category?: Category | null;
}

export interface Budget {
  id: string;
  user_id: string;
  category_id: string | null;
  amount: number;
  month: string;
  created_at: string;
  updated_at: string;
  category?: Category | null;
}

export interface SavingsGoal {
  id: string;
  user_id: string;
  name: string;
  target_amount: number;
  current_amount: number;
  deadline: string | null;
  icon: string;
  color: string;
  completed: boolean;
  created_at: string;
  updated_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  type: string;
  title: string;
  message: string;
  read: boolean;
  created_at: string;
}

export interface TransactionInput {
  category_id: string | null;
  type: TransactionType;
  amount: number;
  description: string;
  note?: string | null;
  date: string;
}

export interface CategoryInput {
  name: string;
  type: TransactionType;
  icon: string;
  color: string;
}

export interface BudgetInput {
  category_id: string | null;
  amount: number;
  month: string;
}

export interface SavingsGoalInput {
  name: string;
  target_amount: number;
  current_amount?: number;
  deadline?: string | null;
  icon?: string;
  color?: string;
  completed?: boolean;
}
