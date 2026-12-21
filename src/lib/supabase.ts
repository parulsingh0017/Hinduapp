/**
 * Supabase client (setup from the Expo guide for SDK 58: docs.expo.dev/guides/using-supabase).
 * The URL and publishable key are public by design; row-level security in supabase/migrations
 * decides what any user can read or write.
 */
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';

import { authStorage } from './authStorage';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

let client: SupabaseClient | null = null;

/** The shared client, or null when the app was built without Supabase settings. */
export function supabase(): SupabaseClient | null {
  if (client || !url || !key) return client;
  client = createClient(url, key, {
    auth: { storage: authStorage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false },
  });
  if (Platform.OS !== 'web') {
    // Refresh the session only while the app is in front (Supabase's recommendation for mobile).
    AppState.addEventListener('change', (state) => {
      if (state === 'active') client?.auth.startAutoRefresh();
      else client?.auth.stopAutoRefresh();
    });
  }
  return client;
}
