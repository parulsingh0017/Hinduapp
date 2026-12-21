/** Home: tonight's bedtime story, the app's hook, one tap from the top of the screen. */
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { DeityArt } from '@/components/Art';
import { Icon, Row, Txt } from '@/components/ui';
import { kathaForDay } from '@/data/kathas';
import { dateKey, parseDateKey } from '@/lib/astro/time';
import { useApp } from '@/lib/store';
import { R, shadow } from '@/theme';

export function KathaTonight() {
  const { lang, city } = useApp();
  const hi = lang === 'hi';
  const { y, m, d } = parseDateKey(dateKey(new Date(), city.tz));
  const day = Math.round(Date.UTC(y, m - 1, d) / 86400000);
  const k = kathaForDay(day);
  if (!k) return null;
  return (
    <Pressable onPress={() => router.push(`/katha/${k.id}`)} style={[styles.card, shadow]} accessibilityRole="button">
      <DeityArt deityId={k.deity} width={1000} height={150} radius={0} style={{ width: '100%' }} variant={3} />
      <View style={styles.tag}>
        <Txt size={12} weight="bold" color="#2A1206">
          {hi ? 'आज रात की कहानी' : "Tonight's story"}
        </Txt>
      </View>
      <Row gap={12} style={{ padding: 14, alignItems: 'center' }}>
        <View style={{ flex: 1, gap: 2 }}>
          <Txt size={18} weight="bold" color="#F6E6CF" numberOfLines={2}>
            {k.title[lang]}
          </Txt>
          <Txt size={13} color="rgba(246,230,207,0.75)">
            {hi ? 'ऋषि दादा सुनाएँगे' : 'Told by the rishi'} · {Math.max(1, Math.round(k.duration / 60))} {hi ? 'मिनट' : 'min'}
          </Txt>
        </View>
        <View style={styles.play}>
          <Icon name="play" size={22} color="#2A1206" />
        </View>
      </Row>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: R.lg, overflow: 'hidden', backgroundColor: '#2A120A', marginTop: 16 },
  tag: { position: 'absolute', left: 12, top: 12, backgroundColor: '#F3C776', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  play: { width: 50, height: 50, borderRadius: 25, backgroundColor: '#F3C776', alignItems: 'center', justifyContent: 'center' },
});
