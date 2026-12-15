import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DeityArt, Mandala } from '@/components/Art';
import { DailyPrayerCard, nextWeekdayKey, PujaCard, TrackCard } from '@/components/blocks';
import { Card, Icon, Row, Section, Txt, type IconName } from '@/components/ui';
import { DAY_DEITY, deityById } from '@/data/deities';
import { PUJAS } from '@/data/pujas';
import { DAILY_PRAYER, TRACKS } from '@/data/tracks';
import { dateKey, weekdayOfKey } from '@/lib/astro/time';
import type { StringKey } from '@/lib/i18n';
import { useApp } from '@/lib/store';
import { useFestivals } from '@/lib/usePanchang';
import { C, R, TAB_CLEARANCE } from '@/theme';

const GRID: { label: StringKey; icon: IconName; to: string; tint: string }[] = [
  { label: 'bookPuja', icon: 'business-outline', to: '/puja', tint: '#F8E0C8' },
  { label: 'epuja', icon: 'phone-portrait-outline', to: '/epuja/ganesha', tint: '#F6E3E2' },
  { label: 'prayers', icon: 'musical-notes-outline', to: '/prayers', tint: '#E4EFE6' },
  { label: 'deities', icon: 'people-outline', to: '/deities', tint: '#FBEFD3' },
  { label: 'festivals', icon: 'bonfire-outline', to: '/festivals', tint: '#FDE6D6' },
  { label: 'wallpapers', icon: 'images-outline', to: '/wallpapers', tint: '#E3E8F4' },
];

export default function Bhakti() {
  const insets = useSafeAreaInsets();
  const { lang, t, city, addRecent } = useApp();
  const key = dateKey(new Date(), city.tz);
  const weekday = weekdayOfKey(key);
  const prayer = DAILY_PRAYER[weekday];
  const deity = deityById(DAY_DEITY[weekday])!;
  const nextMajor = useFestivals(city, key, 60).find((f) => f.kind === 'major');

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={{ paddingBottom: TAB_CLEARANCE }} showsVerticalScrollIndicator={false}>
        <LinearGradient colors={[C.primaryDeep, C.primary]} style={[styles.hero, { paddingTop: insets.top + 16 }]}>
          <View style={styles.mandala} pointerEvents="none">
            <Mandala size={360} color="#FFE7B0" opacity={0.1} rings={4} />
          </View>
          <Txt size={28} weight="bold" color="#fff" center>
            {t('bhaktiTitle')}
          </Txt>
          <Txt size={14} color="#FFE7B0" center>
            {t('bhaktiSub')}
          </Txt>
          <Row style={{ marginTop: 18, alignItems: 'stretch' }} gap={12}>
            <DailyPrayerCard title={prayer.title[lang]} trackIds={prayer.trackIds} style={{ backgroundColor: 'rgba(0,0,0,0.25)' }} />
            <Pressable style={styles.epuja} onPress={() => router.push(`/epuja/${deity.id}`)}>
              <DeityArt deityId={deity.id} width={400} height={400} radius={0} style={StyleSheet.absoluteFill} variant={3} />
              <LinearGradient colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.55)']} style={StyleSheet.absoluteFill} />
              <View style={styles.tag}>
                <Txt size={12} color="#fff">
                  {t('todaysEpuja')}
                </Txt>
              </View>
              <Txt size={17} weight="bold" color="#fff" style={{ marginTop: 8 }}>
                {t('doEpuja')}
              </Txt>
              <Txt size={12} color="rgba(255,255,255,0.85)">
                {deity.name[lang]}
              </Txt>
            </Pressable>
          </Row>
        </LinearGradient>

        <View style={{ paddingHorizontal: 16 }}>
          <Card style={styles.grid}>
            {GRID.map((g) => (
              <Pressable
                key={g.label}
                style={styles.gridItem}
                onPress={() => {
                  if (g.label !== 'epuja') addRecent(`screen:${g.to.slice(1)}`);
                  router.push(g.to as never);
                }}>
                <View style={[styles.gridIcon, { backgroundColor: g.tint }]}>
                  <Icon name={g.icon} size={26} color={C.primary} />
                </View>
                <Txt size={13} weight="medium" center>
                  {t(g.label)}
                </Txt>
              </Pressable>
            ))}
          </Card>

          {nextMajor ? (
            <Pressable onPress={() => router.push('/festivals')}>
              <LinearGradient colors={[C.goldSoft, '#FFF']} style={styles.festBanner}>
                <Txt size={13} color={C.goldDeep} center>
                  {lang === 'hi' ? 'आने वाला पर्व' : 'Coming up'}
                </Txt>
                <Txt size={24} weight="display" color={C.primary} center>
                  {nextMajor.name[lang]}
                </Txt>
              </LinearGradient>
            </Pressable>
          ) : null}

          <Section title={t('bookPuja')} action={t('seeAll')} onAction={() => router.push('/puja')} />
          <View style={{ gap: 16 }}>
            {PUJAS.slice(0, 2).map((p) => (
              <PujaCard key={p.id} puja={p} nextKey={nextWeekdayKey(key, p.weekday)} />
            ))}
          </View>

          <Section title={t('prayers')} action={t('seeAll')} onAction={() => router.push('/prayers')} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 14 }}>
            {TRACKS.map((tr) => (
              <TrackCard key={tr.id} track={tr} />
            ))}
          </ScrollView>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { paddingHorizontal: 16, paddingBottom: 56, borderBottomLeftRadius: 28, borderBottomRightRadius: 28, overflow: 'hidden' },
  mandala: { position: 'absolute', left: -120, top: -80 },
  epuja: { flex: 1, borderRadius: R.lg, padding: 14, minHeight: 200, overflow: 'hidden' },
  tag: { alignSelf: 'flex-start', backgroundColor: 'rgba(0,0,0,0.3)', paddingHorizontal: 10, paddingVertical: 3, borderRadius: R.pill },
  grid: { marginTop: -36, flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 4 },
  gridItem: { width: '33.33%', alignItems: 'center', paddingVertical: 10, gap: 6 },
  gridIcon: { width: 60, height: 60, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  festBanner: { marginTop: 20, borderRadius: R.lg, padding: 18, borderWidth: 1, borderColor: C.line },
});
