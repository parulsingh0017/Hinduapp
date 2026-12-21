/**
 * Vrat reminders: a local notification at 7 PM the evening before each coming vrat or festival
 * (Ekadashi, Sankashti, Pradosh, Purnima, Amavasya, festivals), with the time that matters for it,
 * e.g. moonrise for Sankashti. Dates and times come from the app's own panchang for the user's city.
 * Notifications can only be scheduled a few weeks ahead, so the list is refreshed every time the app opens.
 */
import { Platform } from 'react-native';
import { useEffect } from 'react';

import type { City } from '@/data/cities';

import { festivalsBetween, type Festival } from './astro/festivals';
import { addDaysToKey, dateKey, formatTime, parseDateKey, zonedToUtc } from './astro/time';
import { hasPermission, notifications, reminderSupported, type ReminderResult } from './reminders';
import { panchangFor } from './usePanchang';

const PREFIX = 'vrat-';
const CHANNEL_ID = 'vrat';
const DAYS_AHEAD = 40;
const MAX_SCHEDULED = 16;
const NOTIFY_HOUR = 19;

type Lang = 'hi' | 'en';

/** The one time worth putting in the reminder, by kind of day. */
export function keyTime(f: Festival, city: City, lang: Lang): string | null {
  const p = panchangFor(f.dateKey, city);
  const id = f.id;
  if (id.startsWith('sankashti') || id.startsWith('karwa')) {
    return p.moonrise ? (lang === 'hi' ? `चंद्रोदय ${formatTime(p.moonrise, city.tz, lang)}` : `Moonrise ${formatTime(p.moonrise, city.tz, lang)}`) : null;
  }
  if (id.startsWith('pradosh') || id.startsWith('masik-shivaratri') || id.startsWith('maha-shivaratri')) {
    return p.sunset ? (lang === 'hi' ? `सूर्यास्त ${formatTime(p.sunset, city.tz, lang)}` : `Sunset ${formatTime(p.sunset, city.tz, lang)}`) : null;
  }
  return p.sunrise ? (lang === 'hi' ? `सूर्योदय ${formatTime(p.sunrise, city.tz, lang)}` : `Sunrise ${formatTime(p.sunrise, city.tz, lang)}`) : null;
}

/** Coming vrats and festivals for a city, soonest first (today included). */
export function comingVrats(city: City, fromKey: string, days = DAYS_AHEAD): Festival[] {
  return festivalsBetween(fromKey, days, city).filter((f) => f.kind === 'vrat' || f.kind === 'major');
}

function copy(f: Festival, city: City, lang: Lang) {
  const t = keyTime(f, city, lang);
  const name = f.name[lang];
  if (lang === 'hi') return { title: `कल ${name} 🪔`, body: `${t ? `${city.name.hi} में ${t}। ` : ''}तैयारी कर लीजिए, संकल्प ऐप में पूजा विधि देखें।` };
  return { title: `${name} is tomorrow 🪔`, body: `${t ? `${t} in ${city.name.en}. ` : ''}Get ready; the puja vidhi is in Sankalp.` };
}

/** Cancels every scheduled vrat reminder. */
export async function cancelVratReminders(): Promise<void> {
  if (!reminderSupported()) return;
  try {
    const N = await notifications();
    const all = await N.getAllScheduledNotificationsAsync();
    await Promise.all(all.filter((r) => r.identifier.startsWith(PREFIX)).map((r) => N.cancelScheduledNotificationAsync(r.identifier)));
  } catch {}
}

/**
 * Replaces the scheduled vrat reminders with the next ones for this city. Asks for notification
 * permission only when `ask` is true (the user just turned the switch on).
 */
export async function scheduleVratReminders(city: City, lang: Lang, ask: boolean): Promise<ReminderResult> {
  if (!reminderSupported()) return 'unsupported';
  try {
    const N = await notifications();
    if (Platform.OS === 'android') {
      await N.setNotificationChannelAsync(CHANNEL_ID, {
        name: lang === 'hi' ? 'व्रत और त्योहार' : 'Vrats and festivals',
        importance: N.AndroidImportance.DEFAULT,
        sound: 'default',
      });
    }
    const granted = ask ? await hasPermission(N) : (await N.getPermissionsAsync()).granted;
    if (!granted) return 'denied';
    await cancelVratReminders();
    const now = new Date();
    const today = dateKey(now, city.tz);
    const seen = new Set<string>();
    let count = 0;
    for (const f of comingVrats(city, addDaysToKey(today, 1))) {
      if (count >= MAX_SCHEDULED) break;
      if (seen.has(f.dateKey + f.id.replace(/-\d{4}.*/, ''))) continue;
      seen.add(f.dateKey + f.id.replace(/-\d{4}.*/, ''));
      const eve = parseDateKey(addDaysToKey(f.dateKey, -1));
      const at = zonedToUtc(eve.y, eve.m, eve.d, NOTIFY_HOUR, 0, city.tz);
      if (at <= now) continue;
      const c = copy(f, city, lang);
      await N.scheduleNotificationAsync({
        identifier: `${PREFIX}${f.id}`,
        content: { title: c.title, body: c.body, sound: 'default', data: { kind: 'vrat', url: '/festivals' } },
        trigger: { type: N.SchedulableTriggerInputTypes.DATE, date: at, channelId: CHANNEL_ID },
      });
      count++;
    }
    return 'scheduled';
  } catch (e) {
    console.warn('[vrat reminders] could not schedule', e);
    return 'unsupported';
  }
}

/** Rolls the reminder window forward each time the app opens (no permission prompt). Call once in the root layout. */
export function useVratReminderRefresh(enabled: boolean, city: City, lang: Lang) {
  useEffect(() => {
    if (enabled) scheduleVratReminders(city, lang, false).catch(() => {});
  }, [enabled, city, lang]);
}
