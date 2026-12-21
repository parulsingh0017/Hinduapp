/**
 * Home: the next vrats and festivals for the user's city, each with the one time that matters
 * (moonrise for Sankashti, sunset for Pradosh), and a switch for evening-before reminders.
 */
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Switch, View } from 'react-native';

import { formatDateKey, relativeDay } from '@/components/blocks';
import { Icon, Row, Txt } from '@/components/ui';
import { dateKey } from '@/lib/astro/time';
import { useApp } from '@/lib/store';
import { cancelVratReminders, comingVrats, keyTime, scheduleVratReminders } from '@/lib/vratReminders';
import { C, R, shadow } from '@/theme';
import { track } from '@/lib/backend';

export function VratSection() {
  const { lang, city, vratReminders, set } = useApp();
  const hi = lang === 'hi';
  const today = dateKey(new Date(), city.tz);
  const list = useMemo(() => {
    const seen = new Set<string>();
    return comingVrats(city, today, 35)
      .filter((f) => {
        const k = f.dateKey;
        if (seen.has(k)) return false;
        seen.add(k);
        return true;
      })
      .slice(0, 4);
  }, [city, today]);
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const toggle = async () => {
    if (busy) return;
    setBusy(true);
    try {
      if (vratReminders) {
        set({ vratReminders: false });
        await cancelVratReminders();
        setNote(null);
        return;
      }
      const r = await scheduleVratReminders(city, lang, true);
      if (r === 'scheduled') {
        set({ vratReminders: true });
        track('vrat_reminders_on');
        setNote(hi ? 'हर व्रत और त्योहार से एक शाम पहले, शाम 7 बजे याद दिलाएँगे।' : "We'll remind you at 7 PM the evening before each vrat and festival.");
      } else if (r === 'denied') {
        setNote(hi ? 'सूचनाएँ बंद हैं। फ़ोन की सेटिंग्स में संकल्प के लिए सूचनाएँ चालू करें।' : 'Notifications are off. Turn them on for Sankalp in phone Settings.');
      } else {
        setNote(hi ? 'यह सुविधा फ़ोन ऐप में काम करेगी।' : 'Reminders work in the phone app.');
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={[styles.card, shadow]}>
      {list.map((f, i) => {
        const t = keyTime(f, city, lang);
        return (
          <Pressable key={f.id} onPress={() => router.push('/festivals')} accessibilityRole="button" style={[styles.row, i > 0 && styles.border]}>
            <View style={styles.when}>
              <Txt size={13} weight="bold" color={C.primary}>
                {relativeDay(f.dateKey, today, lang)}
              </Txt>
              <Txt size={11} color={C.inkSoft}>
                {formatDateKey(f.dateKey, lang, false)}
              </Txt>
            </View>
            <View style={{ flex: 1 }}>
              <Txt size={16} weight="bold" numberOfLines={1}>
                {f.name[lang]}
              </Txt>
              {t ? (
                <Txt size={13} color={C.inkSoft}>
                  {t} · {city.name[lang]}
                </Txt>
              ) : null}
            </View>
            <Icon name="chevron-forward" size={18} color={C.inkFaint} />
          </Pressable>
        );
      })}
      <Row gap={10} style={styles.toggle}>
        <Icon name="notifications-outline" size={22} color={C.primaryDeep} />
        <Txt size={15} weight="medium" style={{ flex: 1 }}>
          {hi ? 'व्रत से एक शाम पहले याद दिलाएँ' : 'Remind me the evening before'}
        </Txt>
        <Switch value={vratReminders} onValueChange={toggle} disabled={busy} trackColor={{ true: C.primary, false: '#D9CBB8' }} thumbColor="#fff" accessibilityLabel={hi ? 'व्रत रिमाइंडर' : 'Vrat reminders'} />
      </Row>
      {note ? (
        <Txt size={13} color={C.inkSoft} style={{ marginTop: 6 }}>
          {note}
        </Txt>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: C.card, borderRadius: R.lg, padding: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, minHeight: 56 },
  border: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.line },
  when: { width: 70 },
  toggle: { alignItems: 'center', marginTop: 8, paddingTop: 12, borderTopWidth: 1, borderTopColor: C.line, minHeight: 52 },
});
