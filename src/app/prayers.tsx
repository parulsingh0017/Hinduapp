import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { DeityArt } from '@/components/Art';
import { Card, Chip, D, FavButton, Icon, Row, Screen, Section, Txt } from '@/components/ui';
import { deityById } from '@/data/deities';
import { DAILY_PRAYER, trackById, TRACKS, type TrackKind } from '@/data/tracks';
import { WEEKDAY } from '@/lib/astro/names';
import { usePlayer } from '@/lib/player';
import { useApp } from '@/lib/store';
import { toIAST } from '@/lib/translit';
import { F, R } from '@/theme';
import { todayWeekday } from '@/lib/astro/time';

const KINDS: { key: TrackKind | 'all'; hi: string; en: string }[] = [
  { key: 'all', hi: 'सभी', en: 'All' },
  { key: 'mantra', hi: 'मंत्र', en: 'Mantras' },
  { key: 'aarti', hi: 'आरती', en: 'Aartis' },
  { key: 'chalisa', hi: 'चालीसा', en: 'Chalisa' },
  { key: 'stotra', hi: 'स्तोत्र', en: 'Stotras' },
  { key: 'ashtottara', hi: 'अष्टोत्तर', en: 'Ashtottara' },
  { key: 'bhajan', hi: 'भजन', en: 'Bhajans' },
];

/** Strip diacritics so "gayatri" matches gāyatrī. */
const fold = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
const searchKey = (tr: (typeof TRACKS)[number]) => fold(`${tr.title.en} ${tr.title.hi} ${toIAST(tr.title.hi, tr.lang ?? 'sa')}`);

export default function Prayers() {
  const { lang, t, addRecent, city } = useApp();
  const p = usePlayer();
  const params = useLocalSearchParams<{ track?: string; deity?: string }>();
  const [kind, setKind] = useState<TrackKind | 'all'>('all');
  const [q, setQ] = useState('');
  const today = todayWeekday(city.tz);
  const kinds = KINDS.filter((k) => k.key === 'all' || TRACKS.some((tr) => tr.kind === k.key));
  const list = TRACKS.filter((tr) => (kind === 'all' || tr.kind === kind) && (!params.deity || tr.deityId === params.deity) && (!q.trim() || searchKey(tr).includes(fold(q.trim()))));

  const open = (ids: string[], i: number, title?: { hi: string; en: string }) => {
    p.play(ids, i, title ?? null);
    addRecent(`track:${ids[i]}`);
    router.push('/player');
  };

  // Deep link from a home shortcut (?track=id): start that track once.
  useEffect(() => {
    if (params.track) open([params.track], 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.track]);

  return (
    <Screen title={t('prayers')} tone="dark">
      <View style={styles.search}>
        <Icon name="search" size={20} color={D.gold} />
        <TextInput value={q} onChangeText={setQ} placeholder={lang === 'hi' ? 'खोजें: गायत्री, gayatri…' : 'Search: gayatri, गायत्री…'} placeholderTextColor={D.inkFaint} style={styles.searchInput} />
      </View>
      <Section title={t('dailyPrayer')} style={{ marginTop: 20 }} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingRight: 8 }} style={{ marginHorizontal: -16, paddingLeft: 16 }}>
        {DAILY_PRAYER.map((_, k) => {
          // start the strip at today so its prayer is the first thing under the thumb
          const i = (today + k) % 7;
          const d = DAILY_PRAYER[i];
          const deity = trackById(d.trackIds[1] ?? d.trackIds[0])?.deityId ?? 'ganesha';
          const isToday = i === today;
          return (
            <Pressable
              key={i}
              onPress={() => open(d.trackIds, 0, d.title)}
              style={({ pressed }) => [styles.day, isToday && styles.dayToday, pressed && { opacity: 0.85 }]}
              accessibilityRole="button"
              accessibilityLabel={d.title[lang]}>
              <DeityArt deityId={deity} width={92} height={104} radius={14} glyph={false} />
              <View style={styles.dayPlay}>
                <Icon name="play" size={14} color={D.bg} />
              </View>
              <Txt size={15} weight="bold" color={isToday ? D.gold : D.ink} center style={{ marginTop: 6 }}>
                {WEEKDAY[i][lang]}
              </Txt>
              {isToday ? (
                <Txt size={12} color={D.goldMuted} center style={{ lineHeight: 14 }}>
                  {lang === 'hi' ? 'आज' : 'Today'}
                </Txt>
              ) : null}
            </Pressable>
          );
        })}
      </ScrollView>

      <Section title={lang === 'hi' ? 'संग्रह' : 'Library'} />
      <Row style={{ flexWrap: 'wrap', marginBottom: 14 }}>
        {kinds.map((k) => (
          <Chip key={k.key} label={k[lang]} active={kind === k.key} onPress={() => setKind(k.key)} />
        ))}
      </Row>
      <Card style={{ paddingVertical: 4, paddingHorizontal: 12 }}>
        {list.map((tr, i) => {
          const playing = p.track?.id === tr.id && p.playing;
          return (
            <Pressable
              key={tr.id}
              onPress={() =>
                open(
                  list.map((x) => x.id),
                  i,
                )
              }
              style={[styles.row, i < list.length - 1 && styles.border]}>
              <DeityArt deityId={tr.deityId} size={56} radius={12} variant={tr.id.length} />
              <View style={{ flex: 1 }}>
                <Txt size={17} weight="bold" color={playing ? D.gold : D.ink} numberOfLines={1}>
                  {tr.title[lang]}
                </Txt>
                <Txt size={14} color={D.inkSoft}>
                  {deityById(tr.deityId)?.name[lang]} · {tr.placeholder ? (lang === 'hi' ? 'स्वयं पाठ, तानपुरा संग' : 'chant along, with tanpura') : lang === 'hi' ? 'रिकॉर्डिंग' : 'recording'}
                </Txt>
              </View>
              {playing ? <Icon name="volume-high" color={D.gold} /> : null}
              <FavButton id={`track:${tr.id}`} color={D.inkFaint} />
            </Pressable>
          );
        })}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  search: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: D.card, borderRadius: R.pill, borderWidth: 1, borderColor: 'rgba(243,199,118,0.3)', paddingHorizontal: 16 },
  searchInput: { flexGrow: 1, flexBasis: 0, minWidth: 0, height: 50, fontFamily: F.ui, fontSize: 16, color: D.ink, outlineWidth: 0 },
  day: { width: 104, padding: 6, paddingBottom: 8, borderRadius: R.md, backgroundColor: D.card, borderWidth: 1, borderColor: D.line },
  dayToday: { borderColor: D.gold, borderWidth: 1.5 },
  dayPlay: { position: 'absolute', right: 12, top: 80, width: 26, height: 26, borderRadius: 13, backgroundColor: D.gold, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  border: { borderBottomWidth: 1, borderBottomColor: D.lineSoft },
});
