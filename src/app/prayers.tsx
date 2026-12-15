import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { DeityArt } from '@/components/Art';
import { Card, Chip, FavButton, Icon, Row, Screen, Section, Txt } from '@/components/ui';
import { deityById } from '@/data/deities';
import { DAILY_PRAYER, TRACKS, type TrackKind } from '@/data/tracks';
import { WEEKDAY } from '@/lib/astro/names';
import { usePlayer } from '@/lib/player';
import { useApp } from '@/lib/store';
import { toIAST } from '@/lib/translit';
import { C, F, R } from '@/theme';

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
const fold = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const searchKey = (tr: (typeof TRACKS)[number]) => fold(`${tr.title.en} ${tr.title.hi} ${toIAST(tr.title.hi, tr.lang ?? 'sa')}`);

export default function Prayers() {
  const { lang, t, addRecent } = useApp();
  const p = usePlayer();
  const params = useLocalSearchParams<{ track?: string; deity?: string }>();
  const [kind, setKind] = useState<TrackKind | 'all'>('all');
  const [q, setQ] = useState('');
  const kinds = KINDS.filter((k) => k.key === 'all' || TRACKS.some((tr) => tr.kind === k.key));
  const list = TRACKS.filter(
    (tr) => (kind === 'all' || tr.kind === kind) && (!params.deity || tr.deityId === params.deity) && (!q.trim() || searchKey(tr).includes(fold(q.trim()))),
  );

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
    <Screen title={t('prayers')}>
      <View style={styles.search}>
        <TextInput
          value={q}
          onChangeText={setQ}
          placeholder={lang === 'hi' ? 'खोजें: गायत्री, gayatri…' : 'Search: gayatri, गायत्री…'}
          placeholderTextColor={C.inkFaint}
          style={styles.searchInput}
        />
        <Icon name="search" size={18} color={C.saffron} />
      </View>
      <Section title={t('dailyPrayer')} style={{ marginTop: 4 }} />
      <Row style={{ flexWrap: 'wrap' }}>
        {DAILY_PRAYER.map((d, i) => (
          <Chip key={i} label={WEEKDAY[i][lang]} onPress={() => open(d.trackIds, 0, d.title)} left={<Icon name="play-circle" size={18} color={C.primary} />} />
        ))}
      </Row>

      <Section title={lang === 'hi' ? 'संग्रह' : 'Library'} />
      <Row style={{ flexWrap: 'wrap', marginBottom: 12 }}>
        {kinds.map((k) => (
          <Chip key={k.key} label={k[lang]} active={kind === k.key} onPress={() => setKind(k.key)} />
        ))}
      </Row>
      <Card style={{ paddingVertical: 4 }}>
        {list.map((tr, i) => (
          <Pressable key={tr.id} onPress={() => open(list.map((x) => x.id), i)} style={[styles.row, i < list.length - 1 && styles.border]}>
            <DeityArt deityId={tr.deityId} size={52} radius={12} variant={tr.id.length} />
            <View style={{ flex: 1 }}>
              <Txt size={16} weight="bold" numberOfLines={1}>
                {tr.title[lang]}
              </Txt>
              <Txt size={13} color={C.inkSoft}>
                {deityById(tr.deityId)?.name[lang]} · {tr.verses.length} {t('verses')}
              </Txt>
            </View>
            {p.track?.id === tr.id && p.playing ? <Icon name="volume-high" color={C.saffron} /> : null}
            <FavButton id={`track:${tr.id}`} color={C.inkFaint} />
          </Pressable>
        ))}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  search: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: C.card, borderRadius: R.md, borderWidth: 1, borderColor: C.line, paddingHorizontal: 14 },
  searchInput: { flexGrow: 1, flexBasis: 0, minWidth: 0, height: 46, fontFamily: F.ui, fontSize: 15, color: C.ink, outlineWidth: 0 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  border: { borderBottomWidth: 1, borderBottomColor: C.line },
});
