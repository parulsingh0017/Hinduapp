import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, Share, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FavButton, Icon, IconBtn, Row, Txt } from '@/components/ui';
import { deityById } from '@/data/deities';
import { wallpaperById, wallpaperList } from '@/data/visuals';
import { useApp } from '@/lib/store';
import { BRAND, C, F, R } from '@/theme';

/** One wallpaper, full screen: preview it with a lock-screen clock, switch between pictures, share, or go to e-puja. */
export default function WallpaperView() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { lang, addRecent } = useApp();
  const hi = lang === 'hi';
  const all = wallpaperList();
  const [sel, setSel] = useState(wallpaperById(id) ? id : all[0].id);
  const [preview, setPreview] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const w = wallpaperById(sel)!;
  const d = w.deityId ? deityById(w.deityId) : undefined;
  const strip = w.deityId ? all.filter((x) => x.deityId === w.deityId).concat(all.filter((x) => x.deityId !== w.deityId)) : all;

  useEffect(() => {
    if (!preview) return;
    const t = setInterval(() => setNow(new Date()), 15000);
    return () => clearInterval(t);
  }, [preview]);

  const time = now.toLocaleTimeString(hi ? 'hi-IN' : 'en-IN', { hour: '2-digit', minute: '2-digit', hour12: false });
  const date = now.toLocaleDateString(hi ? 'hi-IN' : 'en-IN', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      <Pressable style={StyleSheet.absoluteFill} onPress={() => setPreview(!preview)} accessibilityLabel={hi ? 'फ़ोन पर कैसा दिखेगा' : 'Preview on phone'}>
        <Image source={w.src} style={StyleSheet.absoluteFill} contentFit="cover" contentPosition={{ top: `${Math.round(w.focus * 100)}%`, left: '50%' }} transition={250} />
      </Pressable>

      {preview ? (
        <View pointerEvents="none" style={[styles.clock, { top: insets.top + 70 }]}>
          <Txt size={16} color="#fff" center style={styles.shadow}>
            {date}
          </Txt>
          <Txt size={76} color="#fff" center style={[styles.shadow, { lineHeight: 92, fontWeight: '300' }]}>
            {time}
          </Txt>
        </View>
      ) : null}

      <LinearGradient pointerEvents="none" colors={['rgba(0,0,0,0.5)', 'rgba(0,0,0,0)']} style={[styles.topShade, { height: insets.top + 80 }]} />
      <Row style={[styles.top, { paddingTop: insets.top + 6 }]}>
        <IconBtn name="chevron-back" color="#fff" bg="rgba(0,0,0,0.35)" onPress={() => router.back()} label="back" />
        <Row gap={8}>
          <IconBtn name={preview ? 'eye-off-outline' : 'phone-portrait-outline'} color="#fff" bg="rgba(0,0,0,0.35)" onPress={() => setPreview(!preview)} label="preview" />
          <FavButton id={`wall:${sel}`} color="#fff" bg="rgba(0,0,0,0.35)" />
        </Row>
      </Row>

      {!preview ? (
        <LinearGradient colors={['rgba(0,0,0,0)', 'rgba(10,4,2,0.85)', 'rgba(10,4,2,0.95)']} style={[styles.bottom, { paddingBottom: insets.bottom + 14 }]}>
          {d ? (
            <Txt size={20} color="#F3C776" center style={{ fontFamily: F.display, marginBottom: 10, paddingHorizontal: 16 }}>
              {d.mantra}
            </Txt>
          ) : null}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 16 }}>
            {strip.map((x) => (
              <Pressable key={x.id} onPress={() => setSel(x.id)} style={[styles.thumb, x.id === sel && styles.thumbOn]}>
                <Image source={x.src} style={{ width: 52, height: 80, borderRadius: 10 }} contentFit="cover" contentPosition={{ top: `${Math.round(x.focus * 100)}%`, left: '50%' }} />
              </Pressable>
            ))}
          </ScrollView>
          <Row gap={10} style={{ paddingHorizontal: 16, marginTop: 12 }}>
            <Pressable style={styles.ghost} onPress={() => setPreview(true)}>
              <Txt size={14} color="#fff">
                {hi ? 'फ़ोन पर देखें' : 'Preview'}
              </Txt>
              <Icon name="phone-portrait-outline" size={16} color="#fff" />
            </Pressable>
            <Pressable
              style={styles.ghost}
              onPress={() => {
                addRecent(`wall:${sel}`);
                Share.share({ message: `${d?.mantra ?? ''}\n— ${BRAND.name[lang]}` }).catch(() => {});
              }}>
              <Txt size={14} color="#fff">
                {hi ? 'शेयर करें' : 'Share'}
              </Txt>
              <Icon name="share-social-outline" size={16} color="#fff" />
            </Pressable>
          </Row>
          <Pressable style={styles.cta} onPress={() => router.push(w.deityId ? `/epuja/${w.deityId}` : '/epuja')} accessibilityRole="button">
            <Txt size={17} weight="bold" color="#fff">
              {hi ? 'ई-पूजा करें' : 'Do e-puja'}
            </Txt>
          </Pressable>
        </LinearGradient>
      ) : (
        <Txt size={13} color="rgba(255,255,255,0.75)" center style={[styles.hint, { bottom: insets.bottom + 24 }]}>
          {hi ? 'वापस जाने के लिए कहीं भी छुएँ' : 'Tap anywhere to go back'}
        </Txt>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  topShade: { position: 'absolute', left: 0, right: 0, top: 0 },
  top: { position: 'absolute', left: 12, right: 12, top: 0, justifyContent: 'space-between' },
  clock: { position: 'absolute', left: 0, right: 0 },
  shadow: { textShadowColor: 'rgba(0,0,0,0.55)', textShadowRadius: 12 },
  bottom: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingTop: 50 },
  thumb: { borderRadius: 12, borderWidth: 2, borderColor: 'transparent', padding: 1 },
  thumbOn: { borderColor: '#F3C776' },
  ghost: { flex: 1, flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center', minHeight: 44, borderRadius: R.md, backgroundColor: 'rgba(255,255,255,0.14)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.28)' },
  cta: { marginHorizontal: 16, marginTop: 10, minHeight: 52, borderRadius: R.pill, backgroundColor: C.saffron, alignItems: 'center', justifyContent: 'center' },
  hint: { position: 'absolute', left: 0, right: 0 },
});
