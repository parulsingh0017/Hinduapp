import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { DeityArt } from '@/components/Art';
import { Screen, Txt } from '@/components/ui';
import { DAY_DEITY, DEITIES, deityById } from '@/data/deities';
import { deityPaintings } from '@/data/visuals';
import { useApp } from '@/lib/store';

export default function Deities() {
  const { lang, t, addRecent } = useApp();
  // deities we hold real art for come first; the rest wait for commissioned art
  const ordered = [...DEITIES].sort((a, b) => Number(deityPaintings(b.id).length > 0) - Number(deityPaintings(a.id).length > 0));
  const todayId = DAY_DEITY[new Date().getDay()];
  const today = deityPaintings(todayId).length ? deityById(todayId)! : deityById('hanuman')!;
  return (
    <Screen title={t('allDeities')}>
      <Pressable onPress={() => router.push(`/epuja?id=${today.id}` as never)} style={styles.hero}>
        <DeityArt deityId={today.id} width={800} height={190} radius={20} variant={1} style={{ width: '100%' }} />
        <View style={styles.heroShade} />
        <View style={styles.heroTag}>
          <Txt size={12} color="#fff">
            {lang === 'hi' ? 'आज के देवता' : "Today's deity"}
          </Txt>
        </View>
        <View style={styles.heroText}>
          <Txt size={24} weight="bold" color="#fff">
            {today.name[lang]}
          </Txt>
          <Txt size={13} color="rgba(255,255,255,0.9)" numberOfLines={2}>
            {lang === 'hi' ? 'आज इनकी ई-पूजा करें और दिन की शुरुआत आशीर्वाद से करें।' : 'Do their e-puja today and start the day blessed.'}
          </Txt>
        </View>
      </Pressable>
      <Txt size={16} weight="bold" center style={{ marginVertical: 14 }}>
        — {lang === 'hi' ? 'सभी देवता' : 'All deities'} —
      </Txt>
      <View style={styles.grid}>
        {ordered.map((d) => (
          <Pressable
            key={d.id}
            style={styles.cell}
            onPress={() => {
              addRecent(`deity:${d.id}`);
              router.push(`/deities/${d.id}`);
            }}>
            <DeityArt deityId={d.id} size={104} radius={16} style={{ width: '100%', aspectRatio: 0.8, height: undefined }} />
            <Txt size={15} weight="bold" center style={{ marginTop: 6 }}>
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
  hero: { borderRadius: 20, overflow: 'hidden' },
  heroShade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 110, backgroundColor: 'rgba(0,0,0,0.45)' },
  heroTag: { position: 'absolute', left: 12, top: 12, backgroundColor: 'rgba(0,0,0,0.4)', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  heroText: { position: 'absolute', left: 14, right: 14, bottom: 12 },
});
