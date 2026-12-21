/**
 * Accounts and usage numbers. Everyone gets a silent anonymous account on first open, so every
 * user and every open is counted with no sign-up screen. Events are fire-and-forget: if the phone
 * is offline or Supabase is unreachable, the app carries on and the event is simply dropped.
 */
import Constants from 'expo-constants';
import { useEffect, useRef } from 'react';
import { AppState, Platform } from 'react-native';

import { supabase } from './supabase';

export type EventName =
  | 'app_open'
  | 'diya_lit'
  | 'puja_complete'
  | 'card_shared'
  | 'katha_played'
  | 'track_played'
  | 'meditation_done'
  | 'vrat_reminders_on'
  | 'god_added';

let ready: Promise<string | null> | null = null;

/**
 * Only the phone apps are counted. The web preview is for showing the app to
 * people, and counting it would mix demo visits into the launch numbers.
 */
const COUNTED = Platform.OS === 'android' || Platform.OS === 'ios';

/** Signs in anonymously once (the session persists across launches) and resolves to the user id. */
export function ensureUser(): Promise<string | null> {
  if (!COUNTED) return Promise.resolve(null);
  if (ready) return ready;
  ready = (async () => {
    const sb = supabase();
    if (!sb) return null;
    try {
      const { data } = await sb.auth.getSession();
      if (data.session?.user) return data.session.user.id;
      const { data: signed, error } = await sb.auth.signInAnonymously();
      if (error) throw error;
      return signed.user?.id ?? null;
    } catch (e) {
      console.warn('[backend] sign-in failed; usage will not be counted this session', e);
      ready = null; // try again next time
      return null;
    }
  })();
  return ready;
}

/** Logs one event for the current user. Never throws and never blocks the UI. */
export function track(name: EventName, props: Record<string, string | number | boolean> = {}): void {
  ensureUser()
    .then(async (uid) => {
      const sb = supabase();
      if (!uid || !sb) return;
      const { error } = await sb.from('app_events').insert({ name, props });
      if (error) console.warn('[backend] event not saved', name, error.message);
    })
    .catch(() => {});
}

async function touchProfile(lang: string, cityId: string) {
  const uid = await ensureUser();
  const sb = supabase();
  if (!uid || !sb) return;
  const platform = Platform.OS === 'android' || Platform.OS === 'ios' ? Platform.OS : 'web';
  const { error } = await sb.from('profiles').upsert(
    { id: uid, lang, city_id: cityId, platform, app_version: Constants.expoConfig?.version ?? null, last_seen_at: new Date().toISOString() },
    { onConflict: 'id' },
  );
  if (error) console.warn('[backend] profile not saved', error.message);
}

const REOPEN_AFTER_MS = 30 * 60 * 1000;

/**
 * Counts an "open" at launch and whenever the app comes back after 30 minutes away,
 * and keeps the profile's language, city and last-seen time current. Call once in the root layout.
 */
export function useUsageTracking(enabled: boolean, lang: string, cityId: string) {
  const lastOpen = useRef(0);
  useEffect(() => {
    if (!enabled) return;
    const open = () => {
      const now = Date.now();
      if (now - lastOpen.current < REOPEN_AFTER_MS) return;
      lastOpen.current = now;
      track('app_open');
      touchProfile(lang, cityId).catch(() => {});
    };
    open();
    const sub = AppState.addEventListener('change', (s) => s === 'active' && open());
    return () => sub.remove();
  }, [enabled, lang, cityId]);
}

/**
 * Deletes this user's account and everything stored about them on the server (profile and
 * events cascade), then signs out. A fresh anonymous account starts at the next open.
 * Resolves false if the server could not be reached, so the caller can say so.
 */
export async function deleteMyData(): Promise<boolean> {
  const sb = supabase();
  if (!sb || !COUNTED) return true;
  try {
    const uid = await ensureUser();
    if (!uid) return false;
    const { error } = await sb.rpc('delete_me');
    if (error) throw error;
    await sb.auth.signOut();
    ready = null;
    return true;
  } catch (e) {
    console.warn('[backend] could not delete the account', e);
    return false;
  }
}
