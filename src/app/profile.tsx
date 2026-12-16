import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Linking, Pressable, Share, StyleSheet, Switch, View } from 'react-native';

import { Button, Card, Icon, Row, Screen, Txt, type IconName } from '@/components/ui';
import { NAKSHATRA, RASHI } from '@/lib/astro/names';
import { disableDailyReminder, enableDailyReminder, reminderSupported } from '@/lib/reminders';
import { DIYA_LEVELS, diyaLevel, useApp } from '@/lib/store';
import { BRAND, C, R } from '@/theme';

const DIYA = require('../../assets/icons3d/diya-lit.png');

export default function Profile() {
  const { lang, t, profile, streak, bookings, favorites, logout } = useApp();
  const level = diyaLevel(streak.count);
  const nextLevel = DIYA_LEVELS.find((l) => l.min > streak.count);

  return (
    <Screen title={t('profile')}>
      <View style={{ alignItems: 'center' }}>
        <LinearGradient colors={[C.gold, C.saffron]} style={styles.avatar}>
          <Image source={DIYA} style={{ width: 64, height: 64 }} contentFit="contain" />
        </LinearGradient>
        <Txt size={22} weight="bold" color={C.primaryDeep} style={{ marginTop: 10 }}>
          {t('namaste')}
          {profile.name ? `, ${profile.name}` : ''}
        </Txt>
        {profile.phone ? (
          <Txt size={14} color={C.inkSoft}>
            {profile.phone}
          </Txt>
        ) : null}
        {profile.rashi !== undefined ? (
          <Txt size={14} color={C.inkSoft}>
            {RASHI[profile.rashi][lang]}
            {profile.nakshatra !== undefined ? ` · ${NAKSHATRA[profile.nakshatra][lang]}` : ''}
            {profile.gotra ? ` · ${t('gotra')} ${profile.gotra}` : ''}
          </Txt>
        ) : null}
      </View>

      <Card style={{ marginTop: 20, borderColor: C.gold, borderWidth: 1.5 }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <View>
            <Txt size={13} color={C.goldDeep} weight="bold">
              {t('streak')}
            </Txt>
            <Txt size={30} weight="bold">
              {streak.count}{' '}
              <Txt size={15} color={C.inkSoft}>
                {t('streakDays')}
              </Txt>
            </Txt>
            <Txt size={13} color={C.inkSoft}>
              {t('best')}: {streak.best} · {level ? level.name[lang] : '—'}
            </Txt>
          </View>
          <View style={[styles.diya, { borderColor: level?.color ?? C.line }]}>
            <Image source={DIYA} style={{ width: 52, height: 52 }} contentFit="contain" />
          </View>
        </Row>
        <Row style={{ marginTop: 14, justifyContent: 'space-between' }}>
          {DIYA_LEVELS.map((l) => (
            <View key={l.min} style={{ alignItems: 'center', opacity: streak.count >= l.min ? 1 : 0.35 }}>
              <View style={[styles.dot, { backgroundColor: l.color }]} />
              <Txt size={11} color={C.inkSoft}>
                {l.min}
              </Txt>
            </View>
          ))}
        </Row>
        <Txt size={13} color={C.inkSoft} style={{ marginTop: 10 }}>
          {nextLevel ? `${nextLevel.min - streak.count} ${lang === 'hi' ? 'दिन और: ' : 'more days to '}${nextLevel.name[lang]}. ` : ''}
          {t('streakHow')}
        </Txt>
        {!profile.phone ? <Button title={t('login')} icon="log-in-outline" style={{ marginTop: 14 }} onPress={() => router.push('/login')} /> : null}
      </Card>

      <Card style={{ marginTop: 16, paddingVertical: 4 }}>
        <Item icon="receipt-outline" label={t('myBookings')} badge={bookings.length || undefined} to="/bookings" />
        <Item icon="heart-outline" label={t('favourites')} badge={favorites.length || undefined} to="/favorites" />
        <Item icon="sparkles-outline" label={t('findRashi')} to="/rashi-finder" />
        <ReminderSetting />
      </Card>

      <Card style={{ marginTop: 16, backgroundColor: C.goldSoft }}>
        <Txt size={17} weight="bold">
          {t('share')}
        </Txt>
        <Txt size={14} color={C.inkSoft}>
          {t('shareBody')}
        </Txt>
        <Button
          title={t('share')}
          variant="gold"
          icon="share-social-outline"
          style={{ marginTop: 12, alignSelf: 'flex-start' }}
          onPress={() => Share.share({ message: `${BRAND.name[lang]}: ${BRAND.tagline[lang]}` })}
        />
      </Card>

      {profile.phone ? <Button title={t('logout')} variant="ghost" style={{ marginTop: 16 }} onPress={logout} /> : null}
    </Screen>
  );
}

/** Reminder times offered as big chips (no native time picker needed). */
const REMINDER_TIMES = [
  { hour: 5, minute: 0 },
  { hour: 6, minute: 0 },
  { hour: 7, minute: 0 },
  { hour: 8, minute: 0 },
  { hour: 19, minute: 0 },
  { hour: 20, minute: 0 },
];

/** "सुबह 7:00" / "7:00 AM": 12-hour clock with a part-of-day word, easier to read than 19:00. */
function timeLabel({ hour, minute }: { hour: number; minute: number }, hi: boolean) {
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  const hm = `${h12}:${String(minute).padStart(2, '0')}`;
  if (!hi) return `${hm} ${hour < 12 ? 'AM' : 'PM'}`;
  const part = hour < 4 ? 'रात' : hour < 12 ? 'सुबह' : hour < 16 ? 'दोपहर' : hour < 20 ? 'शाम' : 'रात';
  return `${part} ${hm}`;
}

type Notice = { kind: 'ok' | 'denied' | 'web' | 'error'; text: string } | null;

/** Daily puja reminder: on/off switch plus time chips. Schedules a real local notification on Android / iOS. */
function ReminderSetting() {
  const { lang, morningReminder, reminderTime, set } = useApp();
  const hi = lang === 'hi';
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);
  const time = reminderTime ?? { hour: 7, minute: 0 };

  const turnOn = async (at: { hour: number; minute: number }) => {
    if (!reminderSupported()) {
      setNotice({ kind: 'web', text: hi ? 'यह सुविधा फ़ोन ऐप में काम करेगी।' : 'Reminders work in the phone app.' });
      return;
    }
    setBusy(true);
    const res = await enableDailyReminder({ ...at, lang });
    setBusy(false);
    if (res === 'scheduled') {
      set({ morningReminder: true, reminderTime: at });
      setNotice({ kind: 'ok', text: hi ? `हर दिन ${timeLabel(at, true)} बजे पूजा की याद दिलाएँगे 🪔` : `We will remind you every day at ${timeLabel(at, false)} 🪔` });
    } else if (res === 'denied') {
      set({ morningReminder: false });
      setNotice({
        kind: 'denied',
        text: hi
          ? 'सूचनाओं (Notifications) की अनुमति बंद है। फ़ोन की सेटिंग्स में जाएँ → ऐप्स → संकल्प → सूचनाएँ, और इसे चालू करें। फिर यहाँ दोबारा दबाएँ।'
          : 'Notifications are turned off for this app. Open phone Settings → Apps → Sankalp → Notifications, allow them, then try again here.',
      });
    } else {
      set({ morningReminder: false });
      setNotice({ kind: 'error', text: hi ? 'इस फ़ोन पर रिमाइंडर नहीं लग सका। कृपया बाद में फिर कोशिश करें।' : 'Could not set the reminder on this phone. Please try again later.' });
    }
  };

  const turnOff = async () => {
    setBusy(true);
    await disableDailyReminder();
    setBusy(false);
    set({ morningReminder: false });
    setNotice(null);
  };

  const toggle = () => {
    if (busy) return;
    if (morningReminder) turnOff();
    else turnOn(time);
  };

  const pick = (at: { hour: number; minute: number }) => {
    if (busy) return;
    set({ reminderTime: at });
    turnOn(at);
  };

  const noticeColor = notice?.kind === 'ok' ? C.good : notice?.kind === 'web' ? C.inkSoft : C.bad;

  return (
    <View style={{ paddingVertical: 6 }}>
      <Pressable onPress={toggle} style={styles.item} accessibilityRole="switch" accessibilityState={{ checked: morningReminder, busy }}>
        <Icon name="notifications-outline" color={C.primary} />
        <View style={{ flex: 1 }}>
          <Txt size={16}>{hi ? 'रोज़ पूजा की याद' : 'Daily puja reminder'}</Txt>
          <Txt size={13} color={morningReminder ? C.good : C.inkFaint}>
            {morningReminder ? (hi ? `चालू · हर दिन ${timeLabel(time, true)}` : `On · every day at ${timeLabel(time, false)}`) : hi ? 'बंद' : 'Off'}
          </Txt>
        </View>
        {busy ? <ActivityIndicator color={C.primary} /> : null}
        <Switch value={morningReminder} onValueChange={toggle} disabled={busy} trackColor={{ true: C.saffron, false: C.line }} thumbColor="#fff" />
      </Pressable>

      <Txt size={13} color={C.inkSoft} style={{ marginBottom: 8 }}>
        {hi ? 'समय चुनें:' : 'Pick a time:'}
      </Txt>
      <View style={styles.times}>
        {REMINDER_TIMES.map((at) => {
          const active = at.hour === time.hour && at.minute === time.minute;
          return (
            <Pressable
              key={at.hour}
              onPress={() => pick(at)}
              disabled={busy}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              style={({ pressed }) => [styles.time, active && styles.timeOn, pressed && { opacity: 0.7 }]}>
              <Txt size={16} weight="bold" color={active ? '#fff' : C.ink}>
                {timeLabel(at, hi)}
              </Txt>
            </Pressable>
          );
        })}
      </View>

      {notice ? (
        <View style={[styles.notice, { borderColor: noticeColor }]}>
          <Txt size={14} color={noticeColor}>
            {notice.text}
          </Txt>
          {notice.kind === 'denied' ? (
            <Button
              title={hi ? 'फ़ोन सेटिंग्स खोलें' : 'Open phone settings'}
              variant="outline"
              icon="settings-outline"
              style={{ marginTop: 10, alignSelf: 'flex-start' }}
              onPress={() => Linking.openSettings().catch(() => {})}
            />
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

function Item({ icon, label, to, badge }: { icon: IconName; label: string; to: string; badge?: number }) {
  return (
    <Pressable onPress={() => router.push(to as never)} style={[styles.item, styles.border]}>
      <Icon name={icon} color={C.primary} />
      <Txt size={16} style={{ flex: 1 }}>
        {label}
      </Txt>
      {badge ? (
        <View style={styles.badge}>
          <Txt size={12} weight="bold" color="#fff">
            {badge}
          </Txt>
        </View>
      ) : null}
      <Icon name="chevron-forward" size={18} color={C.inkFaint} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  avatar: { width: 96, height: 96, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  diya: { width: 70, height: 70, borderRadius: 35, borderWidth: 3, alignItems: 'center', justifyContent: 'center', backgroundColor: C.goldSoft },
  dot: { width: 14, height: 14, borderRadius: 7, marginBottom: 2 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14 },
  border: { borderBottomWidth: 1, borderBottomColor: C.line },
  times: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 10 },
  time: { minWidth: 96, minHeight: 48, paddingHorizontal: 14, borderRadius: R.md, borderWidth: 1.5, borderColor: C.line, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center' },
  timeOn: { backgroundColor: C.saffron, borderColor: C.saffron },
  notice: { borderWidth: 1, borderRadius: R.md, padding: 12, marginBottom: 10, backgroundColor: C.bg },
  badge: { backgroundColor: C.saffron, borderRadius: R.pill, minWidth: 22, height: 22, paddingHorizontal: 6, alignItems: 'center', justifyContent: 'center' },
});
