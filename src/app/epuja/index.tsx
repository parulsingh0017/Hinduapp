import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Share, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DeityArt } from '@/components/Art';
import { Icon, IconBtn, Row, Txt } from '@/components/ui';
import { DAY_DEITY, DEITIES } from '@/data/deities';
import { deityPaintings } from '@/data/visuals';
import { useApp } from '@/lib/store';
import { C, R } from '@/theme';

/** Choose whom to worship: a large darshan of the deity, a strip to switch, and the e-puja button. */
export default function EPujaChooser() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const insets = useSafeAreaInsets();
  const { lang } = useApp();
  const hi = lang === 'hi';
  const withArt = DEITIES.filter((d) => deityPaintings(d.id).length);
  const first = id ?? DAY_DEITY[new Date().getDay()];
  const [sel, setSel] = useState(withArt.find((d) => d.id === first)?.id ?? withArt[0].id);
  const deity = withArt.find((d) => d.id === sel)!;

  return (
    <View style={{ flex: 1, backgroundColor: '#140806' }}>
      <DeityArt deityId={sel} radius={0} style={StyleSheet.absoluteFill} width={1000} height={1000} />
      <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.08)' }]} />
      <Row style={[styles.top, { paddingTop: insets.top + 6 }]}>
        <IconBtn name="chevron-back" color="#fff" bg="rgba(0,0,0,0.35)" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} label="back" />
        <IconBtn name="expand" color="#fff" bg="rgba(0,0,0,0.35)" onPress={() => router.push(`/deities/${sel}`)} label="details" />
      </Row>

      <View style={[styles.bottom, { paddingBottom: insets.bottom + 14 }]}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingHorizontal: 16 }}>
          {withArt.map((d) => (
            <Pressable key={d.id} onPress={() => setSel(d.id)} style={[styles.thumb, d.id === sel && styles.thumbOn]} accessibilityLabel={d.name[lang]}>
              <DeityArt deityId={d.id} size={64} radius={12} />
            </Pressable>
          ))}
        </ScrollView>
        <Row gap={10} style={{ paddingHorizontal: 16, marginTop: 12 }}>
          <Pressable style={styles.ghost} onPress={() => router.push('/wallpapers')}>
            <Txt size={14} color="#fff">
              {hi ? 'वॉलपेपर सेट करें' : 'Set wallpaper'}
            </Txt>
            <Icon name="phone-portrait-outline" size={16} color="#fff" />
          </Pressable>
          <Pressable style={styles.ghost} onPress={() => Share.share({ message: hi ? `${deity.name.hi} के दर्शन करें — संकल्प ऐप` : `Darshan of ${deity.name.en} on Sankalp` }).catch(() => {})}>
            <Txt size={14} color="#fff">
              {hi ? 'शेयर करें' : 'Share'}
            </Txt>
            <Icon name="share-social-outline" size={16} color="#fff" />
          </Pressable>
        </Row>
        <Pressable style={styles.cta} onPress={() => router.push(`/epuja/${sel}`)} accessibilityRole="button">
          <Txt size={18} weight="bold" color="#fff">
            {hi ? 'ई-पूजा करें' : 'Do e-puja'}
          </Txt>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  top: { position: 'absolute', left: 0, right: 0, top: 0, justifyContent: 'space-between', paddingHorizontal: 12 },
  bottom: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingTop: 24, backgroundColor: 'rgba(20,8,6,0.55)' },
  thumb: { borderRadius: 14, borderWidth: 2, borderColor: 'transparent', padding: 1 },
  thumbOn: { borderColor: '#F3C776' },
  ghost: { flex: 1, flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center', minHeight: 44, borderRadius: R.md, backgroundColor: 'rgba(255,255,255,0.18)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)' },
  cta: { marginHorizontal: 16, marginTop: 12, minHeight: 54, borderRadius: R.pill, backgroundColor: C.saffron, alignItems: 'center', justifyContent: 'center' },
});
