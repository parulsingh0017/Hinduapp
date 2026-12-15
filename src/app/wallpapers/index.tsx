import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { DeityArt } from '@/components/Art';
import { FavButton, Icon, Screen, Section, Txt } from '@/components/ui';
import { DAY_DEITY, DEITIES, deityById } from '@/data/deities';
import { dateKey, weekdayOfKey } from '@/lib/astro/time';
import { useApp } from '@/lib/store';
import { C, F, R } from '@/theme';

export default function Wallpapers() {
  const { lang, t, city } = useApp();
  const [q, setQ] = useState('');
  const today = deityById(DAY_DEITY[weekdayOfKey(dateKey(new Date(), city.tz))])!;
  const query = q.trim().toLowerCase();
  const matches = DEITIES.filter((d) => !query || `${d.name.hi} ${d.name.en} ${d.altNames.hi} ${d.altNames.en}`.toLowerCase().includes(query));
  const items = matches.flatMap((d) => [0, 1, 2].map((v) => ({ id: `${d.id}-${v}`, deityId: d.id, v })));

  return (
    <Screen title={t('wallpapers')} right={<Icon name="heart-outline" color={C.primary} />}>
      <View style={styles.search}>
        <TextInput
          value={q}
          onChangeText={setQ}
          placeholder={`${t('search')}: ${lang === 'hi' ? 'शिव, कृष्ण…' : 'Shiva, Krishna…'}`}
          placeholderTextColor={C.inkFaint}
          style={styles.input}
        />
        <Icon name="search" color={C.saffron} />
      </View>

      {!query && (
        <Pressable onPress={() => router.push(`/wallpapers/${today.id}-1`)} style={{ marginTop: 16 }}>
          <DeityArt deityId={today.id} width={1000} height={220} radius={24} style={{ width: '100%' }} variant={1} />
          <View style={styles.badge}>
            <Txt size={13} color="#fff">
              {t('todaysDeity')}
            </Txt>
          </View>
          <View style={styles.caption}>
            <Txt size={22} weight="bold" color="#fff">
              {today.name[lang]}
            </Txt>
          </View>
        </Pressable>
      )}

      <Section title={t('allCollections')} />
      <View style={styles.grid}>
        {items.map((it) => (
          <Pressable key={it.id} style={styles.cell} onPress={() => router.push(`/wallpapers/${it.id}`)}>
            <DeityArt deityId={it.deityId} width={300} height={460} radius={18} style={{ width: '100%', height: undefined, aspectRatio: 0.65 }} variant={it.v + 1} />
            <View style={styles.fav}>
              <FavButton id={`wall:${it.id}`} color="#fff" bg="rgba(0,0,0,0.3)" />
            </View>
          </Pressable>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  search: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.card, borderRadius: R.pill, borderWidth: 1, borderColor: C.line, paddingHorizontal: 16 },
  input: { flex: 1, height: 48, fontFamily: F.ui, fontSize: 16, color: C.ink },
  badge: { position: 'absolute', top: 14, left: 14, backgroundColor: 'rgba(0,0,0,0.45)', paddingHorizontal: 12, paddingVertical: 4, borderRadius: R.pill },
  caption: { position: 'absolute', left: 16, bottom: 14 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -6 },
  cell: { width: '50%', padding: 6 },
  fav: { position: 'absolute', top: 12, right: 12 },
});
