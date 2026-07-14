import { supabase } from './supabase';
import type { SavingsGoal, SavingsGoalInput } from '../types';

export async function fetchSavingsGoals(userId: string): Promise<SavingsGoal[]> {
  const { data, error } = await supabase
    .from('savings_goals')
    .select('*')
    .eq('user_id', userId)
    .order('completed', { ascending: true })
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data as SavingsGoal[]) ?? [];
}

export async function createSavingsGoal(userId: string, input: SavingsGoalInput): Promise<SavingsGoal> {
  const { data, error } = await supabase
    .from('savings_goals')
    .insert({ ...input, user_id: userId })
    .select('*')
    .maybeSingle();
  if (error) throw error;
  return data as SavingsGoal;
}

export async function updateSavingsGoal(id: string, patch: Partial<SavingsGoalInput>): Promise<void> {
  const { error } = await supabase.from('savings_goals').update(patch).eq('id', id);
  if (error) throw error;
}

export async function deleteSavingsGoal(id: string): Promise<void> {
  const { error } = await supabase.from('savings_goals').delete().eq('id', id);
  if (error) throw error;
}
