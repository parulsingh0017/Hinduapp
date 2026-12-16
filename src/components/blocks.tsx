/** Composite pieces reused across screens. */
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { deityById } from '@/data/deities';
import type { Puja } from '@/data/pujas';
import { trackById, type Track } from '@/data/tracks';
import type { Festival } from '@/lib/astro/festivals';
import { addDaysToKey, parseDateKey, weekdayOfKey } from '@/lib/astro/time';
import { WEEKDAY } from '@/lib/astro/names';
import { formatINR, monthName, type Lang } from '@/lib/i18n';
import { usePlayer } from '@/lib/player';
import { diyaLevel, useApp } from '@/lib/store';
import { C, R } from '@/theme';

import { DeityArt } from './Art';
import { Card, D, Icon, Row, Txt, usePalette, useTone } from './ui';

export function formatDateKey(key: string, lang: Lang, withWeekday = true) {
  const { m, d } = parseDateKey(key);
  const wd = WEEKDAY[weekdayOfKey(key)][lang];
  return withWeekday ? `${d} ${monthName(lang, m)}, ${wd}` : `${d} ${monthName(lang, m)}`;
}

export function relativeDay(key: string, todayKey: string, lang: Lang) {
  if (key === todayKey) return lang === 'hi' ? 'आज' : 'Today';
  if (key === addDaysToKey(todayKey, 1)) return lang === 'hi' ? 'कल' : 'Tomorrow';
  const a = Date.UTC(...(Object.values(parseDateKey(key)) as [number, number, number]));
  const b = Date.UTC(...(Object.values(parseDateKey(todayKey)) as [number, number, number]));
  const n = Math.round((a - b) / 86400000);
  return lang === 'hi' ? `${n} दिन में` : `in ${n} days`;
}

export function FestivalRow({ f, todayKey }: { f: Festival; todayKey: string }) {
  const { lang } = useApp();
  const dark = useTone() === 'dark';
  const pal = usePalette();
  const major = f.kind === 'major';
  const { d, m } = parseDateKey(f.dateKey);
  return (
    <Pressable onPress={() => (f.deityId ? router.push(`/deities/${f.deityId}`) : router.push('/festivals'))} style={[styles.festRow, dark && { borderBottomColor: D.lineSoft }]}>
      <View style={[styles.dateBox, dark && styles.dateBoxDark, major && { backgroundColor: C.primary }]}>
        <Txt size={18} weight="bold" color={major || dark ? '#fff' : C.primary} style={{ lineHeight: 22 }}>
          {d}
        </Txt>
        <Txt size={11} color={major ? '#fff' : dark ? 'rgba(255,255,255,0.85)' : C.inkSoft} style={{ lineHeight: 14 }}>
          {monthName(lang, m)}
        </Txt>
      </View>
      <View style={{ flex: 1 }}>
        <Txt size={dark ? 16 : 15} weight="bold" numberOfLines={1}>
          {f.name[lang]}
        </Txt>
        <Txt size={13} color={pal.inkSoft}>
          {WEEKDAY[weekdayOfKey(f.dateKey)][lang]} · {relativeDay(f.dateKey, todayKey, lang)}
        </Txt>
      </View>
      {f.deityId ? <DeityArt deityId={f.deityId} size={40} radius={10} glyph={false} /> : null}
    </Pressable>
  );
}

export function TrackCard({ track, queue, width = 150 }: { track: Track; queue?: string[]; width?: number }) {
  const { lang } = useApp();
  const pal = usePalette();
  const p = usePlayer();
  const ids = queue ?? [track.id];
  return (
    <Pressable
      onPress={() => {
        p.play(ids, ids.indexOf(track.id));
        router.navigate('/player');
      }}
      style={{ width }}>
      <DeityArt deityId={track.deityId} size={width} radius={18} variant={track.id.length} />
      <Txt size={14} weight="bold" numberOfLines={1} style={{ marginTop: 8 }}>
        {track.title[lang]}
      </Txt>
      <Row gap={4}>
        <Icon name="volume-medium-outline" size={14} color={pal.inkSoft} />
        <Txt size={12} color={pal.inkSoft}>
          {lang === 'hi' ? 'ऑडियो' : 'Audio'} · {track.verses.length} {lang === 'hi' ? 'पद' : 'verses'}
        </Txt>
      </Row>
    </Pressable>
  );
}

export function PujaCard({ puja, nextKey }: { puja: Puja; nextKey: string }) {
  const { lang, t } = useApp();
  const pal = usePalette();
  const d = deityById(puja.deityId);
  return (
    <Card style={{ padding: 0, overflow: 'hidden' }} onPress={() => router.push(`/puja/${puja.id}`)}>
      <DeityArt deityId={puja.deityId} width={1000} height={150} radius={0} style={{ width: '100%' }} variant={2} />
      <View style={{ padding: 16 }}>
        <Txt size={18} weight="bold" color={pal.heading}>
          {puja.title[lang]}
        </Txt>
        <Txt size={13} color={pal.inkSoft}>
          {d?.name[lang]} · {puja.venue[lang]}
        </Txt>
        <Row style={{ justifyContent: 'space-between', marginTop: 12 }}>
          <View>
            <Txt size={12} color={pal.inkSoft}>
              {t('nextOn')}: {formatDateKey(nextKey, lang)}
            </Txt>
            <Txt size={18} weight="bold">
              {formatINR(puja.packages[0].price)}{' '}
              <Txt size={13} color={pal.inkSoft}>
                {t('from')}
              </Txt>
            </Txt>
          </View>
          <View style={styles.bookBtn}>
            <Txt size={14} weight="bold" color="#fff">
              {t('bookPuja')} →
            </Txt>
          </View>
        </Row>
      </View>
    </Card>
  );
}

export function nextWeekdayKey(fromKey: string, weekday: number) {
  const wd = weekdayOfKey(fromKey);
  return addDaysToKey(fromKey, (weekday - wd + 7) % 7);
}

export function StreakBadge({ onPress }: { onPress?: () => void }) {
  const { streak } = useApp();
  const dark = useTone() === 'dark';
  const level = diyaLevel(streak.count);
  return (
    <Pressable
      onPress={onPress}
      style={[styles.streak, dark && { backgroundColor: 'rgba(30,12,6,0.75)' }, { borderColor: level?.color ?? (dark ? 'rgba(243,199,118,0.45)' : 'rgba(255,255,255,0.5)') }]}
      accessibilityLabel="streak">
      <Icon name="flame" size={16} color={level?.color ?? '#FFE7B0'} />
      <Txt size={14} weight="bold" color="#fff" style={{ marginLeft: 2 }}>
        {streak.count}
      </Txt>
    </Pressable>
  );
}

export function DailyPrayerCard({ title, trackIds, style }: { title: string; trackIds: string[]; style?: object }) {
  const { lang, t } = useApp();
  const dark = useTone() === 'dark';
  const p = usePlayer();
  const first = trackById(trackIds[1] ?? trackIds[0]);
  return (
    <Pressable
      style={[styles.dark, dark && styles.darkTone, style]}
      onPress={() => {
        p.play(trackIds, 0, { hi: title, en: title });
        router.navigate('/player');
      }}>
      <View style={[styles.tag, dark && { backgroundColor: D.gold }]}>
        <Txt size={12} color={dark ? D.bg : '#fff'} weight={dark ? 'bold' : 'regular'}>
          {t('dailyPrayer')}
        </Txt>
      </View>
      <Txt size={17} weight="bold" color={dark ? D.ink : '#fff'} style={{ marginTop: 8 }} numberOfLines={2}>
        {title}
      </Txt>
      <Txt size={12} color={dark ? D.inkSoft : 'rgba(255,255,255,0.75)'}>
        {trackIds.length} {lang === 'hi' ? 'पाठ' : 'parts'}
      </Txt>
      {first ? <DeityArt deityId={first.deityId} size={84} radius={42} style={{ alignSelf: 'flex-end', marginTop: 8 }} /> : null}
      <View style={[styles.cornerBtn, dark && { backgroundColor: D.gold }]}>
        <Icon name="play" size={16} color={dark ? D.bg : C.primary} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  festRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: C.line },
  dateBox: { width: 48, height: 52, borderRadius: 12, backgroundColor: C.primarySoft, alignItems: 'center', justifyContent: 'center' },
  dateBoxDark: { backgroundColor: 'rgba(140,29,47,0.55)' },
  bookBtn: { backgroundColor: C.saffron, paddingHorizontal: 16, paddingVertical: 10, borderRadius: R.pill },
  streak: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, height: 34, borderRadius: 17, borderWidth: 1.5, backgroundColor: 'rgba(0,0,0,0.15)' },
  dark: { flex: 1, backgroundColor: C.primaryDeep, borderRadius: R.lg, padding: 14, minHeight: 200, overflow: 'hidden' },
  darkTone: { backgroundColor: 'rgba(60,26,10,0.85)', borderWidth: 1, borderColor: D.line },
  tag: { alignSelf: 'flex-start', backgroundColor: 'rgba(255,255,255,0.15)', paddingHorizontal: 10, paddingVertical: 3, borderRadius: R.pill },
  cornerBtn: { position: 'absolute', left: 12, bottom: 12, width: 34, height: 34, borderRadius: 17, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
});
