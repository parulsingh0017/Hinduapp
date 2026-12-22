import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Share, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DeityArt } from '@/components/Art';
import { Icon, IconBtn, Row, Txt } from '@/components/ui';
import { DAY_DEITY, DEITIES } from '@/data/deities';
import { deityImages, deityPaintings } from '@/data/visuals';
import { useApp } from '@/lib/store';
import { C, R } from '@/theme';
import { todayWeekday } from '@/lib/astro/time';
import { cropX } from '@/data/photos';

/** Choose whom to worship: a large darshan of the deity, a strip to switch, and the e-puja button. */
export default function EPujaChooser() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const insets = useSafeAreaInsets();
  const { lang, city } = useApp();
  const hi = lang === 'hi';
  const withArt = DEITIES.filter((d) => deityPaintings(d.id).length);
  const first = id ?? DAY_DEITY[todayWeekday(city.tz)];
  const [sel, setSel] = useState(withArt.find((d) => d.id === first)?.id ?? withArt[0].id);
  const deity = withArt.find((d) => d.id === sel)!;
  // the main picture of the God, cropped on its face (focus) rather than the left edge
  const pic = deityImages(sel)[0];
  const [wide, setWide] = useState<Record<string, boolean>>({});

  return (
    <View style={{ flex: 1, backgroundColor: '#140806' }}>
      {pic ? (
        <Image
          key={`bg-${sel}`}
          source={pic.src}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          contentPosition={{ top: `${Math.round(pic.focus * 100)}%`, left: cropX(pic.src) }}
          blurRadius={wide[sel] ? 24 : 0}
          transition={200}
          onLoad={(e) => {
            const isWide = e.source.width / Math.max(1, e.source.height) > 0.8;
            setWide((w) => (w[sel] === isWide ? w : { ...w, [sel]: isWide }));
          }}
        />
      ) : null}
      {/* a wide painting is shown whole, so the God is never cropped down to an attendant or an edge */}
      {pic && wide[sel] ? (
        <>
          <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(20,8,6,0.45)' }]} />
          <Image source={pic.src} style={{ position: 'absolute', left: 8, right: 8, top: insets.top + 60, bottom: insets.bottom + 290 }} contentFit="contain" transition={200} />
        </>
      ) : null}
      <LinearGradient colors={['rgba(20,8,6,0.35)', 'rgba(20,8,6,0)', 'rgba(20,8,6,0)', 'rgba(20,8,6,0.85)']} locations={[0, 0.2, 0.5, 1]} style={StyleSheet.absoluteFill} />
      <Row style={[styles.top, { paddingTop: insets.top + 6 }]}>
        <IconBtn name="chevron-back" color="#fff" bg="rgba(0,0,0,0.35)" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} label="back" />
        <IconBtn name="expand" color="#fff" bg="rgba(0,0,0,0.35)" onPress={() => router.push(`/deities/${sel}`)} label="details" />
      </Row>

      <View style={[styles.bottom, { paddingBottom: insets.bottom + 14 }]}>
        <Txt size={13} color="rgba(246,230,207,0.8)" center>
          {hi ? 'आपने चुना है' : 'You have chosen'}
        </Txt>
        <Txt size={30} weight="display" color="#FFF3DC" center style={{ marginBottom: 12, paddingHorizontal: 16 }} numberOfLines={1}>
          {deity.name[lang]}
        </Txt>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingHorizontal: 16 }}>
          {withArt.map((d) => (
            <Pressable
              key={d.id}
              onPress={() => setSel(d.id)}
              style={[styles.thumb, d.id === sel && styles.thumbOn]}
              accessibilityRole="button"
              accessibilityLabel={d.name[lang]}
              accessibilityState={{ selected: d.id === sel }}>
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
            {hi ? `${deity.name.hi} की ई-पूजा करें` : `Do e-puja of ${deity.name.en}`}
          </Txt>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  top: { position: 'absolute', left: 0, right: 0, top: 0, justifyContent: 'space-between', paddingHorizontal: 12 },
  bottom: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingTop: 16, backgroundColor: 'rgba(20,8,6,0.6)', borderTopLeftRadius: 24, borderTopRightRadius: 24 },
  thumb: { borderRadius: 14, borderWidth: 2, borderColor: 'transparent', padding: 1 },
  thumbOn: { borderColor: '#F3C776' },
  ghost: {
    flex: 1,
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
    borderRadius: R.md,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  cta: { marginHorizontal: 16, marginTop: 12, minHeight: 54, borderRadius: R.pill, backgroundColor: C.saffron, alignItems: 'center', justifyContent: 'center' },
});
