import { supabase } from './supabase';
import type { Category, CategoryInput, TransactionType } from '../types';

const DEFAULT_CATEGORIES: Array<{
  name: string;
  type: TransactionType;
  icon: string;
  color: string;
}> = [
  { name: 'Food', type: 'expense', icon: 'UtensilsCrossed', color: '#f97316' },
  { name: 'Shopping', type: 'expense', icon: 'ShoppingBag', color: '#ec4899' },
  { name: 'Transport', type: 'expense', icon: 'Car', color: '#3b82f6' },
  { name: 'Bills', type: 'expense', icon: 'ReceiptText', color: '#ef4444' },
  { name: 'Education', type: 'expense', icon: 'GraduationCap', color: '#8b5cf6' },
  { name: 'Health', type: 'expense', icon: 'HeartPulse', color: '#14b8a6' },
  { name: 'Entertainment', type: 'expense', icon: 'Clapperboard', color: '#f59e0b' },
  { name: 'Salary', type: 'income', icon: 'Wallet', color: '#10b981' },
  { name: 'Freelancing', type: 'income', icon: 'Laptop', color: '#06b6d4' },
  { name: 'Investment', type: 'income', icon: 'TrendingUp', color: '#22c55e' },
];

export async function seedDefaultCategories(userId: string) {
  const rows = DEFAULT_CATEGORIES.map((c) => ({ ...c, user_id: userId, is_default: true }));
  await supabase.from('categories').upsert(rows, { onConflict: 'user_id,name,type', ignoreDuplicates: true });
}

export async function fetchCategories(userId: string): Promise<Category[]> {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('user_id', userId)
    .order('is_default', { ascending: false })
    .order('name', { ascending: true });
  if (error) throw error;
  return data as Category[];
}

export async function createCategory(userId: string, input: CategoryInput): Promise<Category> {
  const { data, error } = await supabase
    .from('categories')
    .insert({ ...input, user_id: userId })
    .select('*')
    .maybeSingle();
  if (error) throw error;
  return data as Category;
}

export async function updateCategory(id: string, patch: Partial<CategoryInput>): Promise<void> {
  const { error } = await supabase.from('categories').update(patch).eq('id', id);
  if (error) throw error;
}

export async function deleteCategory(id: string): Promise<void> {
  const { error } = await supabase.from('categories').delete().eq('id', id);
  if (error) throw error;
}
