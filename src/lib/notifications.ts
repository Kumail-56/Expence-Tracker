import { supabase } from './supabase';
import type { Notification } from '../types';

export async function fetchNotifications(userId: string): Promise<Notification[]> {
  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(50);
  if (error) throw error;
  return (data as Notification[]) ?? [];
}

export async function createNotification(
  userId: string,
  input: { type: string; title: string; message: string }
): Promise<void> {
  const { error } = await supabase
    .from('notifications')
    .insert({ ...input, user_id: userId });
  if (error) throw error;
}

export async function markNotificationRead(id: string, read = true): Promise<void> {
  const { error } = await supabase.from('notifications').update({ read }).eq('id', id);
  if (error) throw error;
}

export async function markAllNotificationsRead(userId: string): Promise<void> {
  const { error } = await supabase
    .from('notifications')
    .update({ read: true })
    .eq('user_id', userId)
    .eq('read', false);
  if (error) throw error;
}

export async function deleteNotification(id: string): Promise<void> {
  const { error } = await supabase.from('notifications').delete().eq('id', id);
  if (error) throw error;
}
