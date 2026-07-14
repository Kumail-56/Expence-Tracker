import { supabase } from './supabase';
import type { Transaction, TransactionInput } from '../types';

export async function fetchTransactions(userId: string): Promise<Transaction[]> {
  const { data, error } = await supabase
    .from('transactions')
    .select('*, category:categories(*)')
    .eq('user_id', userId)
    .order('date', { ascending: false })
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data as Transaction[]) ?? [];
}

export async function createTransaction(userId: string, input: TransactionInput): Promise<Transaction> {
  const { data, error } = await supabase
    .from('transactions')
    .insert({ ...input, user_id: userId })
    .select('*, category:categories(*)')
    .maybeSingle();
  if (error) throw error;
  return data as Transaction;
}

export async function updateTransaction(id: string, patch: Partial<TransactionInput>): Promise<void> {
  const { error } = await supabase
    .from('transactions')
    .update(patch)
    .eq('id', id)
    .select('*')
    .maybeSingle();
  if (error) throw error;
}

export async function deleteTransaction(id: string): Promise<void> {
  const { error } = await supabase.from('transactions').delete().eq('id', id);
  if (error) throw error;
}
