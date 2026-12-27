import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { DeityArt } from '@/components/Art';
import { D, Row, Screen, Txt } from '@/components/ui';
import { DAY_DEITY, DEITIES, deityById } from '@/data/deities';
import { deityPaintings } from '@/data/visuals';
import { useApp } from '@/lib/store';
import { C, R } from '@/theme';
import { todayWeekday } from '@/lib/astro/time';

export default function Deities() {
  const { lang, t, addRecent, city } = useApp();
  // deities we hold real art for come first; the rest wait for commissioned art
  const ordered = [...DEITIES].sort((a, b) => Number(deityPaintings(b.id).length > 0) - Number(deityPaintings(a.id).length > 0));
  const todayId = DAY_DEITY[todayWeekday(city.tz)];
  const today = deityPaintings(todayId).length ? deityById(todayId)! : deityById('hanuman')!;
  return (
    <Screen title={t('allDeities')} tone="dark">
      <Pressable onPress={() => router.push(`/epuja?id=${today.id}` as never)} style={styles.hero} accessibilityRole="button">
        <DeityArt deityId={today.id} width={800} height={260} radius={0} variant={1} style={{ width: '100%' }} />
        <LinearGradient colors={['rgba(20,8,6,0)', 'rgba(20,8,6,0.55)', 'rgba(20,8,6,0.95)']} locations={[0.3, 0.6, 1]} style={StyleSheet.absoluteFill} />
        <View style={styles.heroTag}>
          <Txt size={12} weight="bold" color={D.bg}>
            {lang === 'hi' ? 'आज का दिन इनका' : 'Today belongs to'}
          </Txt>
        </View>
        <View style={styles.heroText}>
          <Txt size={28} weight="bold" color="#fff">
            {today.name[lang]}
          </Txt>
          <Txt size={15} color={D.ink} numberOfLines={2}>
            {lang === 'hi' ? 'आज इनकी ई-पूजा करें और दिन की शुरुआत आशीर्वाद से करें।' : 'Do their e-puja today and start the day blessed.'}
          </Txt>
        </View>
      </Pressable>
      <Row gap={10} style={{ marginTop: 22, marginBottom: 12, justifyContent: 'center' }}>
        <View style={styles.rule} />
        <Txt size={18} weight="bold" color={D.gold}>
          {lang === 'hi' ? 'सब भगवान' : 'All Gods'}
        </Txt>
        <View style={styles.rule} />
      </Row>
      <View style={styles.grid}>
        {ordered.map((d) => (
          <Pressable
            key={d.id}
            style={styles.cell}
            onPress={() => {
              addRecent(`deity:${d.id}`);
              router.push(`/deities/${d.id}`);
            }}
            accessibilityRole="button">
            <DeityArt deityId={d.id} size={104} radius={16} style={styles.cellArt} />
            <Txt size={16} weight="bold" center style={{ marginTop: 6 }} numberOfLines={1}>
              {d.name[lang]}
            </Txt>
          </Pressable>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -6 },
  cell: { width: '33.33%', padding: 6, marginBottom: 6 },
  cellArt: { width: '100%', aspectRatio: 0.8, height: undefined },
  hero: { borderRadius: R.lg, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(243,199,118,0.3)', backgroundColor: C.primaryDeep },
  heroTag: { position: 'absolute', left: 14, top: 14, backgroundColor: D.gold, paddingHorizontal: 10, paddingVertical: 3, borderRadius: R.pill },
  heroText: { position: 'absolute', left: 16, right: 16, bottom: 14 },
  rule: { flex: 1, maxWidth: 60, height: 1, backgroundColor: 'rgba(243,199,118,0.35)' },
});
