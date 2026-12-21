import type * as NotificationsApi from 'expo-notifications';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { Platform } from 'react-native';

/** One fixed id, so turning the reminder on again (or changing its time) replaces the old one instead of adding a second. */
const REMINDER_ID = 'daily-puja-reminder';
/** Android notification channel; the user sees its name in the phone's notification settings. */
const CHANNEL_ID = 'daily-puja';

export type ReminderResult = 'scheduled' | 'denied' | 'unsupported';

const COPY = {
  hi: { title: 'पूजा का समय 🪔', body: 'आज का दीप जलाइए। भगवान आपकी प्रतीक्षा कर रहे हैं।', channel: 'रोज़ की पूजा का रिमाइंडर' },
  en: { title: 'Time for puja 🪔', body: "Light today's diya. Bhagwan is waiting for you.", channel: 'Daily puja reminder' },
};

/** Local notifications exist only in the phone app (Android / iOS), not on the web. */
export function reminderSupported(): boolean {
  return Platform.OS === 'android' || Platform.OS === 'ios';
}

type Api = typeof NotificationsApi;
let api: Promise<Api> | null = null;

/** expo-notifications is loaded lazily and only on phones, so the web build never imports it (it warns there). */
export function notifications(): Promise<Api> {
  if (!api) {
    api = import('expo-notifications').then((N) => {
      // Show the reminder even when the app happens to be open at that moment.
      N.setNotificationHandler({
        handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
      });
      return N;
    });
  }
  return api;
}

export async function hasPermission(N: Api): Promise<boolean> {
  const ok = (p: NotificationsApi.NotificationPermissionsStatus) => p.granted || p.ios?.status === N.IosAuthorizationStatus.PROVISIONAL;
  const current = await N.getPermissionsAsync();
  if (ok(current)) return true;
  if (!current.canAskAgain) return false;
  return ok(await N.requestPermissionsAsync({ ios: { allowAlert: true, allowSound: true, allowBadge: false } }));
}

/**
 * Asks for notification permission and schedules one local notification every day at `hour:minute` (phone's local time),
 * replacing any earlier puja reminder. Tapping it opens the home tab (see `useReminderTaps`).
 */
export async function enableDailyReminder(opts: { hour: number; minute: number; lang: 'hi' | 'en' }): Promise<ReminderResult> {
  if (!reminderSupported()) return 'unsupported';
  const copy = COPY[opts.lang] ?? COPY.hi;
  try {
    const N = await notifications();
    // On Android 13+ the channel must exist before the permission prompt can appear.
    if (Platform.OS === 'android') {
      await N.setNotificationChannelAsync(CHANNEL_ID, {
        name: copy.channel,
        importance: N.AndroidImportance.HIGH,
        sound: 'default',
        lightColor: '#E8781E',
        vibrationPattern: [0, 250, 150, 250],
      });
    }
    if (!(await hasPermission(N))) {
      await N.cancelScheduledNotificationAsync(REMINDER_ID).catch(() => {});
      return 'denied';
    }
    await N.cancelScheduledNotificationAsync(REMINDER_ID).catch(() => {});
    await N.scheduleNotificationAsync({
      identifier: REMINDER_ID,
      content: { title: copy.title, body: copy.body, sound: 'default', data: { kind: 'daily-puja', url: '/mandir' } },
      trigger: { type: N.SchedulableTriggerInputTypes.DAILY, hour: opts.hour, minute: opts.minute, channelId: CHANNEL_ID },
    });
    return 'scheduled';
  } catch (e) {
    console.warn('[reminders] could not schedule the daily reminder', e);
    return 'unsupported';
  }
}

/** Cancels the daily puja reminder (no-op on web or if none is scheduled). */
export async function disableDailyReminder(): Promise<void> {
  if (!reminderSupported()) return;
  try {
    const N = await notifications();
    await N.cancelScheduledNotificationAsync(REMINDER_ID);
  } catch {}
}

function isReminder(N: Api, r: NotificationsApi.NotificationResponse | null | undefined): r is NotificationsApi.NotificationResponse {
  if (!r || r.actionIdentifier !== N.DEFAULT_ACTION_IDENTIFIER) return false;
  const req = r.notification.request;
  return req.identifier === REMINDER_ID || req.content.data?.kind === 'daily-puja';
}

/** Opens the home tab ('/mandir') when the user taps the daily reminder, including when the tap cold-starts the app. Call once, in the root layout. */
export function useReminderTaps() {
  useEffect(() => {
    if (!reminderSupported()) return;
    let cancelled = false;
    let sub: { remove: () => void } | null = null;
    let handled: string | null = null;
    notifications()
      .then((N) => {
        if (cancelled) return;
        const open = (r: NotificationsApi.NotificationResponse | null | undefined) => {
          if (!isReminder(N, r)) return;
          const key = `${r.notification.request.identifier}:${r.notification.date}`;
          if (key === handled) return;
          handled = key;
          N.clearLastNotificationResponse();
          // Let the navigator finish mounting before navigating (matters when the tap launched the app).
          setTimeout(() => {
            try {
              router.push('/mandir');
            } catch {}
          }, 0);
        };
        sub = N.addNotificationResponseReceivedListener(open);
        open(N.getLastNotificationResponse());
      })
      .catch((e) => console.warn('[reminders] could not listen for reminder taps', e));
    return () => {
      cancelled = true;
      sub?.remove();
    };
  }, []);
}
