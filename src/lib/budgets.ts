import { supabase } from './supabase';
import type { Budget, BudgetInput } from '../types';

export async function fetchBudgets(userId: string): Promise<Budget[]> {
  const { data, error } = await supabase
    .from('budgets')
    .select('*, category:categories(*)')
    .eq('user_id', userId)
    .order('month', { ascending: false });
  if (error) throw error;
  return (data as Budget[]) ?? [];
}

export async function createBudget(userId: string, input: BudgetInput): Promise<Budget> {
  const { data, error } = await supabase
    .from('budgets')
    .insert({ ...input, user_id: userId })
    .select('*, category:categories(*)')
    .maybeSingle();
  if (error) throw error;
  return data as Budget;
}

export async function updateBudget(id: string, patch: Partial<BudgetInput>): Promise<void> {
  const { error } = await supabase.from('budgets').update(patch).eq('id', id);
  if (error) throw error;
}

export async function deleteBudget(id: string): Promise<void> {
  const { error } = await supabase.from('budgets').delete().eq('id', id);
  if (error) throw error;
}
