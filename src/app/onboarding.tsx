import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DeityArt, Mandala } from '@/components/Art';
import { MoonPhase } from '@/components/MoonPhase';
import { Button, Icon, Txt } from '@/components/ui';
import { MASA, RASHI, tithiName } from '@/lib/astro/names';
import { elongation } from '@/lib/astro/panchang';
import { formatTime } from '@/lib/astro/time';
import type { StringKey } from '@/lib/i18n';
import { useApp } from '@/lib/store';
import { currentTithi, useTodayPanchang } from '@/lib/usePanchang';
import { BRAND, C, R } from '@/theme';

const SLIDES: { title: StringKey; body: StringKey }[] = [
  { title: 'onb1Title', body: 'onb1Body' },
  { title: 'onb2Title', body: 'onb2Body' },
  { title: 'onb3Title', body: 'onb3Body' },
  { title: 'onb4Title', body: 'onb4Body' },
];

export default function Onboarding() {
  const insets = useSafeAreaInsets();
  const { lang, t, set, city } = useApp();
  const { now, p } = useTodayPanchang(city);
  const [i, setI] = useState(-1); // -1 = language picker

  const finish = () => {
    set({ onboarded: true });
    router.replace('/');
  };

  if (i === -1) {
    return (
      <LinearGradient colors={[C.primaryDeep, C.primary]} style={[styles.full, { paddingTop: insets.top + 60, paddingBottom: insets.bottom + 24 }]}>
        <View style={styles.mandala} pointerEvents="none">
          <Mandala size={420} color="#FFE7B0" opacity={0.14} rings={5} />
        </View>
        <Txt size={56} center>
          🪔
        </Txt>
        <Txt size={36} weight="bold" color="#fff" center>
          {BRAND.name.hi} · {BRAND.name.en}
        </Txt>
        <Txt size={16} color="#FFE7B0" center>
          {BRAND.tagline.hi}
        </Txt>
        <View style={{ flex: 1 }} />
        <Txt size={16} color="#fff" center style={{ marginBottom: 12 }}>
          भाषा चुनें · Choose language
        </Txt>
        {(['hi', 'en'] as const).map((l) => (
          <Pressable key={l} onPress={() => set({ lang: l })} style={[styles.lang, lang === l && styles.langOn]}>
            <Txt size={18} weight="bold" color={lang === l ? C.primaryDeep : '#fff'}>
              {l === 'hi' ? 'हिन्दी' : 'English'}
            </Txt>
            {lang === l ? <Icon name="checkmark-circle" color={C.primary} /> : null}
          </Pressable>
        ))}
        <Button title={t('next')} variant="gold" style={{ marginTop: 16 }} onPress={() => setI(0)} />
      </LinearGradient>
    );
  }

  const s = SLIDES[i];
  const last = i === SLIDES.length - 1;
  return (
    <View style={[styles.full, { backgroundColor: C.night, paddingTop: insets.top + 12, paddingBottom: insets.bottom + 24 }]}>
      <View style={styles.bars}>
        {SLIDES.map((_, k) => (
          <View key={k} style={[styles.bar, k <= i && { backgroundColor: '#fff' }]} />
        ))}
      </View>
      <Pressable onPress={finish} style={styles.skip} hitSlop={10}>
        <Txt size={14} color="rgba(255,255,255,0.8)">
          {t('skip')}
        </Txt>
      </Pressable>

      <Pressable style={{ flex: 1, justifyContent: 'center' }} onPress={() => (last ? finish() : setI(i + 1))}>
        {i === 0 && <DeityArt deityId="ganesha" width={300} height={300} radius={150} style={{ alignSelf: 'center' }} />}
        {i === 1 && (
          <View style={styles.preview}>
            <Row2>
              <MoonPhase elongation={elongation(now)} size={64} />
              <View style={{ marginLeft: 14 }}>
                <Txt size={22} weight="bold" color={C.primaryDeep}>
                  {tithiName(currentTithi(p, now).value)[lang]}
                </Txt>
                <Txt size={14} color={C.inkSoft}>
                  {MASA[p.masaPurnimanta][lang]} · {city.name[lang]}
                </Txt>
              </View>
            </Row2>
            <Txt size={14} color={C.ink} style={{ marginTop: 12 }}>
              {t('sunrise')} {formatTime(p.sunrise, city.tz)} · {t('rahuKaal')} {formatTime(p.rahuKaal?.start, city.tz)}
            </Txt>
          </View>
        )}
        {i === 2 && (
          <View style={{ alignItems: 'center' }}>
            <View style={styles.wheel}>
              {RASHI.map((r, k) => {
                const a = (k / 12) * Math.PI * 2 - Math.PI / 2;
                return (
                  <Txt key={r.en} size={26} color="#FFE7B0" style={{ position: 'absolute', left: 125 + Math.cos(a) * 110 - 13, top: 125 + Math.sin(a) * 110 - 18 }}>
                    {r.symbol}
                  </Txt>
                );
              })}
              <Mandala size={150} color="#FFE7B0" opacity={0.5} rings={2} />
            </View>
          </View>
        )}
        {i === 3 && <DeityArt deityId="lakshmi" width={300} height={300} radius={24} style={{ alignSelf: 'center' }} variant={2} />}

        <Txt size={28} weight="bold" color="#FFE7B0" center style={{ marginTop: 32 }}>
          {t(s.title)}
        </Txt>
        <Txt size={16} color="rgba(255,255,255,0.85)" center style={{ marginTop: 8, paddingHorizontal: 12 }}>
          {t(s.body)}
        </Txt>
      </Pressable>
      <Button title={last ? t('start') : t('next')} variant="gold" onPress={() => (last ? finish() : setI(i + 1))} />
    </View>
  );
}

function Row2({ children }: { children: React.ReactNode }) {
  return <View style={{ flexDirection: 'row', alignItems: 'center' }}>{children}</View>;
}

const styles = StyleSheet.create({
  full: { overflow: 'hidden', flex: 1, paddingHorizontal: 24 },
  mandala: { position: 'absolute', alignSelf: 'center', top: 80 },
  lang: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', height: 56, borderRadius: R.md, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.4)', paddingHorizontal: 18, marginBottom: 10 },
  langOn: { backgroundColor: '#fff', borderColor: '#fff' },
  bars: { flexDirection: 'row', gap: 4 },
  bar: { flex: 1, height: 3, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.3)' },
  skip: { alignSelf: 'flex-end', marginTop: 12 },
  preview: { backgroundColor: C.bg, borderRadius: R.lg, padding: 20 },
  wheel: { width: 250, height: 250, borderRadius: 125, borderWidth: 1, borderColor: 'rgba(255,231,176,0.4)', alignItems: 'center', justifyContent: 'center' },
});
