/**
 * Choose your God. First open (no login, no questions), "change", and "add another".
 * Includes "मेरी तस्वीर": put the photo you already worship into the mandir. It stays on the phone.
 */
import { File, Paths } from 'expo-file-system';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { Txt } from '@/components/ui';
import { CITIES } from '@/data/cities';
import { deityImages, MANDIR_DEITIES, WEEKDAY_DEITY } from '@/data/visuals';
import { feel } from '@/lib/sfx';
import { useApp, type MandirGod } from '@/lib/store';
import { track } from '@/lib/backend';
import { todayWeekday } from '@/lib/astro/time';

const L = (lang: string, hi: string, en: string) => (lang === 'hi' ? hi : en);

async function keepPhoto(uri: string) {
  if (Platform.OS === 'web') return uri;
  try {
    const dest = new File(Paths.document, `mandir-${Date.now()}.jpg`);
    (new File(uri) as unknown as { copy: (d: File) => void }).copy(dest);
    return dest.uri;
  } catch {
    return uri;
  }
}

export default function Gods() {
  const { mode = 'first' } = useLocalSearchParams<{ mode?: 'first' | 'change' | 'add' }>();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const app = useApp();
  const { lang, update, set } = app;
  const [photo, setPhoto] = useState<string | null>(null);
  const today = WEEKDAY_DEITY[todayWeekday(app.city.tz)];
  const col = (width - 16 * 2 - 12) / 2;

  const commit = (g: MandirGod) => {
    feel.blessing();
    track('god_added', { kind: g.kind, mode: String(mode) });
    update((s) => {
      const gods = s.mandir.gods;
      if (mode === 'add') return { mandir: { ...s.mandir, gods: [...gods, g], current: gods.length } };
      if (mode === 'change' && gods.length) {
        const next = [...gods];
        next[Math.min(s.mandir.current, gods.length - 1)] = g;
        return { mandir: { ...s.mandir, gods: next } };
      }
      let tz = '';
      try {
        tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      } catch {
        // keep default city
      }
      const city = CITIES.find((c) => c.tz === tz);
      return { mandir: { ...s.mandir, gods: [g], current: 0 }, onboarded: true, ...(city && s.cityId === 'delhi' ? { cityId: city.id } : {}) };
    });
    if (mode === 'first') router.replace('/mandir');
    else router.back();
  };

  const pickPhoto = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [3, 4], quality: 0.9 });
    if (res.canceled || !res.assets?.[0]) return;
    setPhoto(await keepPhoto(res.assets[0].uri));
  };

  const addAnother = () => {
    router.setParams({ mode: 'add' });
  };

  // After choosing a photo: whose picture is it? (tap a name; nothing to type)
  if (photo) {
    return (
      <View style={[styles.root, { paddingTop: insets.top + 16 }]}>
        <Image source={{ uri: photo }} style={{ width: width - 64, height: (width - 64) * 1.25, alignSelf: 'center', borderRadius: 18 }} contentFit="cover" />
        <Txt size={22} weight="display" color="#FFF3DC" center style={{ marginTop: 18 }}>
          {L(lang, 'यह किनकी तस्वीर है?', 'Whose picture is this?')}
        </Txt>
        <View style={styles.chips}>
          {MANDIR_DEITIES.map((d) => (
            <Pressable key={d.id} onPress={() => commit({ kind: 'photo', uri: photo, name: d.name[lang] })} style={styles.chip}>
              <Txt size={16} color="#F6E6CF">
                {d.name[lang]}
              </Txt>
            </Pressable>
          ))}
          <Pressable onPress={() => commit({ kind: 'photo', uri: photo, name: '' })} style={styles.chip}>
            <Txt size={16} color="#F6E6CF">
              {L(lang, 'मेरे भगवान', 'My God')}
            </Txt>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 20, paddingHorizontal: 16, paddingBottom: insets.bottom + 30 }}>
        <View style={styles.headRow}>
          <Txt size={28} weight="display" color="#FFF3DC" style={{ flex: 1 }}>
            {mode === 'add' ? L(lang, 'एक और भगवान', 'Add another God') : L(lang, 'अपने भगवान चुनिए', 'Choose your God')}
          </Txt>
          {mode === 'first' ? (
            <Pressable onPress={() => set({ lang: lang === 'hi' ? 'en' : 'hi' })} style={styles.langBtn} hitSlop={8}>
              <Txt size={15} color="#F3C776">
                {lang === 'hi' ? 'English' : 'हिन्दी'}
              </Txt>
            </Pressable>
          ) : (
            <Pressable onPress={() => router.back()} style={styles.langBtn} hitSlop={8}>
              <Txt size={15} color="#F3C776">
                {L(lang, 'वापस', 'Back')}
              </Txt>
            </Pressable>
          )}
        </View>

        <View style={styles.grid}>
          <Pressable accessibilityRole="button" onPress={pickPhoto} style={[styles.tile, styles.photoTile, { width: col, height: col * 1.3 }]}>
            <Svg width={56} height={56} viewBox="0 0 56 56">
              <Rect x="6" y="14" width="44" height="32" rx="6" stroke="#F3C776" strokeWidth="2.5" fill="none" />
              <Path d="M20 14 l4 -6 h8 l4 6" stroke="#F3C776" strokeWidth="2.5" fill="none" />
              <Circle cx="28" cy="30" r="9" stroke="#F3C776" strokeWidth="2.5" fill="none" />
            </Svg>
            <Txt size={18} weight="bold" color="#FFF3DC" center style={{ marginTop: 10 }}>
              {L(lang, 'मेरी तस्वीर', 'My own photo')}
            </Txt>
            <Txt size={14} color="#D9C3A3" center>
              {L(lang, 'जिनकी पूजा आप करते हैं', 'the one you pray to')}
            </Txt>
          </Pressable>

          {MANDIR_DEITIES.map((d) => (
            <Pressable key={d.id} accessibilityRole="button" accessibilityLabel={d.name[lang]} onPress={() => commit({ kind: 'art', id: d.id })} style={[styles.tile, { width: col, height: col * 1.3 }]}>
              <Image source={deityImages(d.id)[0]?.src ?? d.image} style={StyleSheet.absoluteFill} contentFit="cover" contentPosition={{ top: `${Math.round((deityImages(d.id)[0]?.focus ?? d.focusY) * 60)}%`, left: '50%' }} />
              <View style={styles.nameStrip}>
                <Txt size={18} weight="bold" color="#FFF3DC" center>
                  {d.name[lang]}
                </Txt>
                {d.id === today && (
                  <Txt size={13} color="#F3C776" center>
                    {L(lang, 'आज का दिन', "Today's day")}
                  </Txt>
                )}
              </View>
            </Pressable>
          ))}
        </View>

        {mode === 'change' && (
          <Pressable onPress={addAnother} style={styles.addBtn}>
            <Txt size={17} weight="medium" color="#F3C776" center>
              {L(lang, '+ मंदिर में एक और भगवान रखें', '+ Keep another God in your mandir')}
            </Txt>
          </Pressable>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#140804' },
  headRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  langBtn: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 8 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  tile: { borderRadius: 18, overflow: 'hidden', backgroundColor: '#2A130A', justifyContent: 'flex-end' },
  photoTile: { alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: 'rgba(243,199,118,0.5)', borderStyle: 'dashed', padding: 10 },
  nameStrip: { backgroundColor: 'rgba(20,8,4,0.78)', paddingVertical: 8, paddingHorizontal: 6 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center', padding: 16 },
  chip: { minHeight: 46, paddingHorizontal: 16, borderRadius: 23, justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(243,199,118,0.45)', backgroundColor: 'rgba(60,26,10,0.7)' },
  addBtn: { marginTop: 20, minHeight: 52, borderRadius: 26, justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(243,199,118,0.4)' },
});
