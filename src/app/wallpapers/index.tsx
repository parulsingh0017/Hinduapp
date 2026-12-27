import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FavButton, IconBtn, Row, Txt } from '@/components/ui';
import { DAY_DEITY, deityById } from '@/data/deities';
import { wallpaperList, type Wallpaper } from '@/data/visuals';
import { dateKey, weekdayOfKey } from '@/lib/astro/time';
import { useApp } from '@/lib/store';
import { R } from '@/theme';

const pos = (w: Wallpaper) => ({ top: `${Math.round(w.focus * 100)}%` as const, left: '50%' as const });

/** Wallpapers: today's deity, a row of deities to filter by, then a two-column wall of tall pictures. */
export default function Wallpapers() {
  const insets = useSafeAreaInsets();
  const { lang, city } = useApp();
  const hi = lang === 'hi';
  const [filter, setFilter] = useState<string | 'all' | 'mandir'>('all');
  const all = wallpaperList();
  const todayId = DAY_DEITY[weekdayOfKey(dateKey(new Date(), city.tz))];
  const hero = all.find((w) => w.deityId === todayId) ?? all[0];
  const heroName = hero.deityId ? deityById(hero.deityId)?.name[lang] : hi ? 'मंदिर' : 'Mandir';
  const shown = all.filter((w) => filter === 'all' || (filter === 'mandir' ? w.deityId === null : w.deityId === filter));
  // two columns with staggered heights, like a wall of framed pictures
  const cols: Wallpaper[][] = [[], []];
  shown.forEach((w, i) => cols[i % 2].push(w));

  const chips = [
    { key: 'all', label: hi ? 'सभी' : 'All' },
    ...[...new Set(all.map((w) => w.deityId).filter((x): x is string => !!x))].map((id) => ({ key: id, label: deityById(id)?.name[lang] ?? id })),
    { key: 'mandir', label: hi ? 'मंदिर' : 'Mandir' },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: '#140806' }}>
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 40 }} showsVerticalScrollIndicator={false}>
        <Pressable onPress={() => router.push(`/wallpapers/${hero.id}`)}>
          <Image source={hero.src} style={{ width: '100%', height: 360 }} contentFit="cover" contentPosition={pos(hero)} />
          <LinearGradient colors={['rgba(20,8,6,0.6)', 'rgba(20,8,6,0)', 'rgba(20,8,6,1)']} locations={[0, 0.35, 1]} style={StyleSheet.absoluteFill} />
          <View style={styles.heroText}>
            <View style={styles.tag}>
              <Txt size={12} color="#140806" weight="bold">
                {hi ? 'आज का दिन इनका' : 'Today belongs to'}
              </Txt>
            </View>
            <Txt size={28} weight="bold" color="#fff" style={{ marginTop: 6 }}>
              {heroName}
            </Txt>
          </View>
        </Pressable>
        <Row style={[styles.top, { paddingTop: insets.top + 6 }]}>
          <IconBtn name="chevron-back" color="#fff" bg="rgba(0,0,0,0.35)" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} label="back" />
          <Txt size={18} weight="bold" color="#fff" style={styles.title}>
            {hi ? 'वॉलपेपर' : 'Wallpapers'}
          </Txt>
        </Row>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 16, paddingVertical: 12 }}>
          {chips.map((c) => (
            <Pressable key={c.key} onPress={() => setFilter(c.key)} style={[styles.chip, filter === c.key && styles.chipOn]} accessibilityRole="button">
              <Txt size={14} color={filter === c.key ? '#140806' : '#F6E6CF'} weight={filter === c.key ? 'bold' : 'medium'}>
                {c.label}
              </Txt>
            </Pressable>
          ))}
        </ScrollView>

        <Row gap={10} style={{ paddingHorizontal: 12, alignItems: 'flex-start' }}>
          {cols.map((col, ci) => (
            <View key={ci} style={{ flex: 1, gap: 10 }}>
              {col.map((w, i) => (
                <Pressable key={w.id} onPress={() => router.push(`/wallpapers/${w.id}`)} style={styles.cell}>
                  <Image source={w.src} style={{ width: '100%', aspectRatio: (i + ci) % 3 === 0 ? 0.56 : 0.72 }} contentFit="cover" contentPosition={pos(w)} />
                  <View style={styles.fav}>
                    <FavButton id={`wall:${w.id}`} color="#fff" bg="rgba(0,0,0,0.35)" />
                  </View>
                  {w.deityId ? (
                    <LinearGradient colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.6)']} style={styles.cellFoot}>
                      <Txt size={13} color="#fff" weight="medium">
                        {deityById(w.deityId)?.name[lang]}
                      </Txt>
                    </LinearGradient>
                  ) : null}
                </Pressable>
              ))}
            </View>
          ))}
        </Row>
        <Txt size={12} color="rgba(246,230,207,0.5)" center style={{ marginTop: 20, paddingHorizontal: 24 }}>
          {hi ? 'चित्र: राजा रवि वर्मा और समकालीन चित्रकार (पब्लिक डोमेन)।' : 'Paintings: Raja Ravi Varma and contemporaries (public domain).'}
        </Txt>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  top: { position: 'absolute', left: 12, right: 12, top: 0, alignItems: 'center' },
  title: { marginLeft: 8, textShadowColor: 'rgba(0,0,0,0.7)', textShadowRadius: 6 },
  heroText: { position: 'absolute', left: 16, bottom: 14 },
  tag: { alignSelf: 'flex-start', backgroundColor: '#F3C776', paddingHorizontal: 10, paddingVertical: 3, borderRadius: R.pill },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: R.pill, borderWidth: 1, borderColor: 'rgba(243,199,118,0.4)' },
  chipOn: { backgroundColor: '#F3C776', borderColor: '#F3C776' },
  cell: { borderRadius: 16, overflow: 'hidden', backgroundColor: '#2a120a' },
  fav: { position: 'absolute', top: 8, right: 8 },
  cellFoot: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 10, paddingVertical: 8 },
});
