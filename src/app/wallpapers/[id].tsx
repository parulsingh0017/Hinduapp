import { Asset } from 'expo-asset';
import { File, Paths } from 'expo-file-system';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import * as MediaLibrary from 'expo-media-library';
import { router, useLocalSearchParams } from 'expo-router';
import * as Sharing from 'expo-sharing';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Linking, Platform, Pressable, ScrollView, Share, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FavButton, Icon, IconBtn, Row, Txt } from '@/components/ui';
import { deityById } from '@/data/deities';
import { wallpaperById, wallpaperList } from '@/data/visuals';
import { useApp } from '@/lib/store';
import { BRAND, C, F, R } from '@/theme';

/** Resolves a bundled wallpaper to a local image file with a readable name (sankalp-<id>.jpg) that the gallery / share sheet can use. */
async function wallpaperFile(src: number, id: string): Promise<{ uri: string; mime: string }> {
  const asset = Asset.fromModule(src);
  await asset.downloadAsync();
  const local = asset.localUri ?? asset.uri;
  const ext = (asset.type || 'jpg').toLowerCase();
  const mime = ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg';
  try {
    const dest = new File(Paths.cache, `sankalp-${id}.${ext}`);
    await new File(local).copy(dest, { overwrite: true });
    return { uri: dest.uri, mime };
  } catch {
    return { uri: local, mime };
  }
}

/** Web: a normal browser download of the picture. */
function downloadOnWeb(src: number, id: string) {
  const asset = Asset.fromModule(src);
  const a = document.createElement('a');
  a.href = asset.uri;
  a.download = `sankalp-${id}.${asset.type || 'jpg'}`;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  a.remove();
}

type Toast = { text: string; kind: 'ok' | 'error' | 'settings' } | null;

/** One wallpaper, full screen: preview it with a lock-screen clock, switch between pictures, save it to the gallery, share the picture, or go to e-puja. */
export default function WallpaperView() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { lang, addRecent } = useApp();
  const hi = lang === 'hi';
  const all = wallpaperList();
  const [sel, setSel] = useState(wallpaperById(id) ? id : all[0].id);
  const [preview, setPreview] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const [busy, setBusy] = useState<'save' | 'share' | null>(null);
  const [toast, setToast] = useState<Toast>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const w = wallpaperById(sel)!;
  const d = w.deityId ? deityById(w.deityId) : undefined;
  const strip = w.deityId ? all.filter((x) => x.deityId === w.deityId).concat(all.filter((x) => x.deityId !== w.deityId)) : all;

  useEffect(() => {
    if (!preview) return;
    const t = setInterval(() => setNow(new Date()), 15000);
    return () => clearInterval(t);
  }, [preview]);

  useEffect(
    () => () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    },
    [],
  );

  const showToast = (t: NonNullable<Toast>, ms = 4000) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast(t);
    toastTimer.current = setTimeout(() => setToast(null), ms);
  };

  const shareText = () => Share.share({ message: `${d?.mantra ?? ''}\n— ${BRAND.name[lang]}` }).catch(() => {});

  const save = async () => {
    if (busy) return;
    addRecent(`wall:${sel}`);
    if (Platform.OS === 'web') {
      try {
        downloadOnWeb(w.src, sel);
        showToast({ kind: 'ok', text: hi ? 'तस्वीर डाउनलोड हो रही है' : 'Downloading the picture' });
      } catch {
        showToast({ kind: 'error', text: hi ? 'डाउनलोड नहीं हो सका' : 'Could not download' });
      }
      return;
    }
    setBusy('save');
    try {
      const perm = await MediaLibrary.requestPermissionsAsync(true, ['photo']);
      if (!perm.granted) {
        showToast(
          {
            kind: 'settings',
            text: hi ? 'फ़ोटो सेव करने की अनुमति नहीं मिली। यहाँ दबाकर सेटिंग्स में फ़ोटो की अनुमति दें।' : 'No permission to save photos. Tap here to allow it in Settings.',
          },
          7000,
        );
        return;
      }
      const file = await wallpaperFile(w.src, sel);
      await MediaLibrary.Asset.create(file.uri);
      showToast({ kind: 'ok', text: hi ? 'गैलरी में सेव हो गया — सेटिंग्स से वॉलपेपर लगाएँ' : 'Saved to your gallery — set it as wallpaper from Settings' }, 5000);
    } catch (e) {
      console.warn('[wallpaper] save failed', e);
      showToast({ kind: 'error', text: hi ? 'सेव नहीं हो सका, फिर से कोशिश करें' : 'Could not save, please try again' });
    } finally {
      setBusy(null);
    }
  };

  const share = async () => {
    if (busy) return;
    addRecent(`wall:${sel}`);
    if (Platform.OS === 'web') {
      shareText();
      return;
    }
    setBusy('share');
    try {
      if (!(await Sharing.isAvailableAsync())) {
        shareText();
        return;
      }
      const file = await wallpaperFile(w.src, sel);
      await Sharing.shareAsync(file.uri, {
        mimeType: file.mime,
        UTI: file.mime === 'image/png' ? 'public.png' : 'public.jpeg',
        dialogTitle: hi ? 'वॉलपेपर शेयर करें' : 'Share wallpaper',
      });
    } catch (e) {
      console.warn('[wallpaper] image share failed, sharing text instead', e);
      shareText();
    } finally {
      setBusy(null);
    }
  };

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
            <Pressable style={styles.ghost} onPress={() => setPreview(true)} accessibilityRole="button">
              <Icon name="phone-portrait-outline" size={18} color="#fff" />
              <Txt size={13} color="#fff" center>
                {hi ? 'फ़ोन पर देखें' : 'Preview'}
              </Txt>
            </Pressable>
            <Pressable style={styles.ghost} onPress={save} disabled={busy !== null} accessibilityRole="button" accessibilityState={{ busy: busy === 'save' }}>
              {busy === 'save' ? <ActivityIndicator size="small" color="#fff" /> : <Icon name="download-outline" size={18} color="#fff" />}
              <Txt size={13} color="#fff" center>
                {hi ? 'डाउनलोड करें' : 'Save'}
              </Txt>
            </Pressable>
            <Pressable style={styles.ghost} onPress={share} disabled={busy !== null} accessibilityRole="button" accessibilityState={{ busy: busy === 'share' }}>
              {busy === 'share' ? <ActivityIndicator size="small" color="#fff" /> : <Icon name="share-social-outline" size={18} color="#fff" />}
              <Txt size={13} color="#fff" center>
                {hi ? 'शेयर करें' : 'Share'}
              </Txt>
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

      {toast ? (
        <Pressable
          style={[styles.toast, { top: insets.top + 64 }, toast.kind === 'ok' ? styles.toastOk : styles.toastBad]}
          onPress={() => {
            if (toast.kind === 'settings') Linking.openSettings().catch(() => {});
            setToast(null);
          }}
          accessibilityRole="alert"
          accessibilityLiveRegion="polite">
          <Icon name={toast.kind === 'ok' ? 'checkmark-circle' : toast.kind === 'settings' ? 'settings-outline' : 'alert-circle-outline'} size={22} color="#fff" />
          <Txt size={15} weight="medium" color="#fff" style={{ flex: 1 }}>
            {toast.text}
          </Txt>
        </Pressable>
      ) : null}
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
  ghost: {
    flex: 1,
    gap: 2,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 56,
    paddingVertical: 6,
    paddingHorizontal: 4,
    borderRadius: R.md,
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
  },
  cta: { marginHorizontal: 16, marginTop: 10, minHeight: 52, borderRadius: R.pill, backgroundColor: C.saffron, alignItems: 'center', justifyContent: 'center' },
  hint: { position: 'absolute', left: 0, right: 0 },
  toast: { position: 'absolute', left: 16, right: 16, flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12, paddingHorizontal: 14, borderRadius: R.md },
  toastOk: { backgroundColor: 'rgba(46,125,79,0.95)' },
  toastBad: { backgroundColor: 'rgba(140,29,47,0.95)' },
});
