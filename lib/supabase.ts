import { createClient } from '@supabase/supabase-js';
import * as SecureStore from 'expo-secure-store';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!;

const ExpoSecureStoreAdapter = {
  getItem: (key: string) => SecureStore.getItemAsync(key),
  setItem: (key: string, value: string) => SecureStore.setItemAsync(key, value),
  removeItem: (key: string) => SecureStore.deleteItemAsync(key),
};

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: ExpoSecureStoreAdapter,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// Matches the `events` table schema exactly.
export interface Event {
  id: string;
  title: string;
  description: string | null;
  category: string | null;
  start_date: string | null;
  end_date: string | null;
  location: string | null;
  url: string | null;
  image_url: string | null;
  scraped_at: string | null;
}

/**
 * Fetch all events ordered by start_date.
 * Optionally filter by a single category slug (e.g. "academic").
 */
export async function getEvents(category?: string): Promise<Event[]> {
  let query = supabase
    .from('events')
    .select('*')
    .order('start_date', { ascending: true });

  if (category && category !== 'all') {
    query = query.eq('category', category);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data ?? [];
}

/**
 * Fetch events by an array of IDs, ordered by start_date.
 * Returns an empty array if ids is empty (avoids a Supabase query with an empty IN clause).
 */
export async function getEventsByIds(ids: string[]): Promise<Event[]> {
  if (ids.length === 0) return [];

  const { data, error } = await supabase
    .from('events')
    .select('*')
    .in('id', ids)
    .order('start_date', { ascending: true });

  if (error) throw error;
  return data ?? [];
}

/**
 * Fetch the next N upcoming events from today onwards.
 */
export async function getUpcomingEvents(limit = 20): Promise<Event[]> {
  const now = new Date().toISOString();

  const { data, error } = await supabase
    .from('events')
    .select('*')
    .gte('start_date', now)
    .order('start_date', { ascending: true })
    .limit(limit);

  if (error) throw error;
  return data ?? [];
}
