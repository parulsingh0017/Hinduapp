import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DeityArt } from '@/components/Art';
import { relativeDay } from '@/components/blocks';
import { IconBtn, Row, Txt } from '@/components/ui';
import { GEN_FESTIVAL_BANNERS } from '@/data/generated-assets';
import { deityImages } from '@/data/visuals';
import { WEEKDAY } from '@/lib/astro/names';
import { parseDateKey, weekdayOfKey } from '@/lib/astro/time';
import { monthName } from '@/lib/i18n';
import { useApp } from '@/lib/store';
import { useFestivals, useTodayPanchang } from '@/lib/usePanchang';
import { C, R } from '@/theme';

const DIYA = require('../../assets/icons3d/diya-lit.png');

export default function Festivals() {
  const insets = useSafeAreaInsets();
  const { lang, t, city } = useApp();
  const hi = lang === 'hi';
  const { key } = useTodayPanchang(city);
  const [filter, setFilter] = useState<'major' | 'all'>('major');
  const all = useFestivals(city, key, 365);
  const list = filter === 'major' ? all.filter((f) => f.kind === 'major') : all;

  const groups: { label: string; items: typeof list }[] = [];
  for (const f of list) {
    const { y, m } = parseDateKey(f.dateKey);
    const label = `${monthName(lang, m)} ${y}`;
    const g = groups[groups.length - 1];
    if (g && g.label === label) g.items.push(f);
    else groups.push({ label, items: [f] });
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#140806' }}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: insets.bottom + 40, paddingHorizontal: 16 }}>
        <Row style={{ alignItems: 'center', marginLeft: -8 }}>
          <IconBtn name="chevron-back" color="#F6E6CF" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} label="back" />
          <View>
            <Txt size={22} weight="bold" color="#F6E6CF">
              {t('festivals')}
            </Txt>
            <Txt size={13} color="rgba(246,230,207,0.7)">
              {city.name[lang]}
            </Txt>
          </View>
        </Row>
        <Row gap={8} style={{ marginTop: 12 }}>
          {(['major', 'all'] as const).map((k) => (
            <Pressable key={k} onPress={() => setFilter(k)} style={[styles.chip, filter === k && styles.chipOn]} accessibilityRole="button">
              <Txt size={14} weight="medium" color={filter === k ? '#140806' : '#F6E6CF'}>
                {k === 'major' ? (hi ? 'प्रमुख त्योहार' : 'Major festivals') : hi ? 'सभी व्रत' : 'All vrats'}
              </Txt>
            </Pressable>
          ))}
        </Row>

        {groups.map((g) => (
          <View key={g.label}>
            <Txt size={15} weight="bold" color="#C9A46A" style={{ marginTop: 22, marginBottom: 8 }}>
              {g.label}
            </Txt>
            <View style={styles.card}>
              {g.items.map((f, i) => {
                const { d, m } = parseDateKey(f.dateKey);
                const banner = GEN_FESTIVAL_BANNERS[f.id];
                const hasArt = !!f.deityId && deityImages(f.deityId).length > 0;
                return (
                  <Pressable
                    key={f.id + f.dateKey}
                    onPress={() => (f.deityId ? router.push(`/deities/${f.deityId}`) : undefined)}
                    style={[styles.row, i < g.items.length - 1 && styles.rowLine]}
                    accessibilityRole="button">
                    <View style={[styles.date, f.kind !== 'major' && styles.dateMinor]}>
                      <Txt size={19} weight="bold" color="#fff" style={{ lineHeight: 22 }}>
                        {d}
                      </Txt>
                      <Txt size={11} color="rgba(255,255,255,0.85)" style={{ lineHeight: 14 }}>
                        {monthName(lang, m)}
                      </Txt>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Txt size={16} weight="bold" color="#F6E6CF" numberOfLines={2}>
                        {f.name[lang]}
                      </Txt>
                      <Txt size={13} color="rgba(246,230,207,0.7)">
                        {WEEKDAY[weekdayOfKey(f.dateKey)][lang]} · {relativeDay(f.dateKey, key, lang)}
                      </Txt>
                    </View>
                    {banner ? (
                      <Image source={banner} style={styles.thumb} contentFit="cover" />
                    ) : hasArt ? (
                      <DeityArt deityId={f.deityId!} size={48} radius={12} glyph={false} />
                    ) : (
                      <View style={[styles.thumb, styles.diya]}>
                        <Image source={DIYA} style={{ width: 40, height: 40 }} contentFit="contain" />
                      </View>
                    )}
                  </Pressable>
                );
              })}
            </View>
          </View>
        ))}
        <Txt size={12} color="rgba(246,230,207,0.5)" style={{ marginTop: 18 }}>
          {t('festivalNote')}
        </Txt>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: R.pill, borderWidth: 1, borderColor: 'rgba(243,199,118,0.4)' },
  chipOn: { backgroundColor: '#F3C776', borderColor: '#F3C776' },
  card: { borderRadius: R.lg, backgroundColor: 'rgba(60,26,10,0.6)', borderWidth: 1, borderColor: 'rgba(243,199,118,0.2)', paddingHorizontal: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  rowLine: { borderBottomWidth: 1, borderBottomColor: 'rgba(243,199,118,0.15)' },
  date: { width: 52, height: 52, borderRadius: 12, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center' },
  dateMinor: { backgroundColor: 'rgba(140,29,47,0.55)' },
  thumb: { width: 48, height: 48, borderRadius: 12 },
  diya: { backgroundColor: '#2A120A', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(243,199,118,0.25)' },
});
