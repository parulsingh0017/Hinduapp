import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { IconBtn, Row, Txt } from '@/components/ui';
import { MEDITATIONS, type Meditation } from '@/data/meditations';
import { useApp } from '@/lib/store';
import { R } from '@/theme';
import { cropX } from '@/data/photos';

/** Journeys start at once: no settings screen between a sad person and the voice. */
const start = (m: Meditation, lang: 'hi' | 'en') =>
  m.kind === 'journey'
    ? router.push({ pathname: '/meditation/session', params: { id: m.id, mins: String(m.defaultMinutes), bg: m.bg ?? 'tanpura', gl: lang, voice: '' } })
    : router.push(`/meditation/${m.id}`);

export default function Meditations() {
  const insets = useSafeAreaInsets();
  const { lang, meditation } = useApp();
  const hi = lang === 'hi';
  const { width } = useWindowDimensions();
  const cardW = (Math.min(width, 600) - 16 * 2 - 12) / 2;
  const journeys = MEDITATIONS.filter((m) => m.kind === 'journey');
  const practices = MEDITATIONS.filter((m) => m.kind === 'practice');

  return (
    <View style={{ flex: 1, backgroundColor: '#140806' }}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: insets.bottom + 40 }} showsVerticalScrollIndicator={false}>
        <Row style={{ paddingHorizontal: 8, alignItems: 'center' }}>
          <IconBtn name="chevron-back" color="#F6E6CF" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} label="back" />
          <Txt size={22} weight="bold" color="#F6E6CF" style={{ marginLeft: 4 }}>
            {hi ? 'ध्यान' : 'Meditation'}
          </Txt>
          {meditation.sessions > 0 ? (
            <Txt size={13} color="#C9A46A" style={{ marginLeft: 'auto', marginRight: 12 }}>
              {meditation.sessions} {hi ? 'बार' : 'sessions'} · {meditation.minutes} {hi ? 'मिनट' : 'min'}
            </Txt>
          ) : null}
        </Row>

        <View style={{ paddingHorizontal: 16 }}>
          <Txt size={26} weight="display" color="#F3C776" style={{ marginTop: 12 }}>
            {hi ? 'आज मन कैसा है?' : 'How is your heart today?'}
          </Txt>
          <Txt size={15} color="rgba(246,230,207,0.75)" style={{ marginBottom: 14 }}>
            {hi ? 'जो सबसे पास लगे, उसे छुइए। आवाज़ आपको साथ ले चलेगी।' : 'Touch the one closest to you. A voice will take you along.'}
          </Txt>

          <View style={{ gap: 14 }}>
            {journeys.map((m) => (
              <Pressable key={m.id} onPress={() => start(m, lang)} style={styles.journey} accessibilityRole="button" accessibilityLabel={m.need?.[lang]}>
                <Image source={m.art} style={StyleSheet.absoluteFill} contentFit="cover" contentPosition={{ top: `${Math.round((m.artFocus ?? 0) * 100)}%`, left: cropX(m.art) }} />
                <LinearGradient colors={['rgba(20,8,6,0.05)', 'rgba(20,8,6,0.55)', 'rgba(20,8,6,0.92)']} locations={[0, 0.45, 1]} style={StyleSheet.absoluteFill} />
                <View style={styles.journeyText}>
                  <Txt size={22} weight="bold" color="#fff">
                    {m.need?.[lang]}
                  </Txt>
                  <Row gap={8} style={{ alignItems: 'center', marginTop: 2 }}>
                    <Txt size={15} color="#F3C776">
                      {m.title[lang]}
                    </Txt>
                    <Txt size={13} color="rgba(255,255,255,0.7)">
                      · {m.defaultMinutes} {hi ? 'मिनट' : 'min'}
                    </Txt>
                  </Row>
                </View>
                <View style={styles.play}>
                  <Txt size={18} color="#140806">
                    ▶
                  </Txt>
                </View>
              </Pressable>
            ))}
          </View>

          <Txt size={20} weight="bold" color="#F6E6CF" style={{ marginTop: 32 }}>
            {hi ? 'साँस और प्राणायाम' : 'Breath and pranayama'}
          </Txt>
          <Txt size={14} color="rgba(246,230,207,0.7)" style={{ marginBottom: 12 }}>
            {hi ? 'जिन्हें अभ्यास करना है, उनके लिए। समय और आवाज़ आप चुनें।' : 'For those who want to practise. You choose the length and voice.'}
          </Txt>
          <View style={styles.grid}>
            {practices.map((m) => (
              <Pressable key={m.id} onPress={() => start(m, lang)} style={{ width: cardW }} accessibilityRole="button">
                <Image source={m.art} style={[styles.practiceImg, { width: cardW, height: cardW * 0.75 }]} contentFit="cover" contentPosition="top" />
                <Txt size={16} weight="bold" color="#F6E6CF" style={{ marginTop: 6 }} numberOfLines={1}>
                  {m.title[lang]}
                </Txt>
                <Txt size={13} color="rgba(246,230,207,0.65)" numberOfLines={1}>
                  {m.defaultMinutes} {hi ? 'मिनट' : 'min'} · {m.tags[0][lang]}
                </Txt>
              </Pressable>
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  journey: { height: 190, borderRadius: R.lg, overflow: 'hidden', backgroundColor: '#2a120a', borderWidth: 1, borderColor: 'rgba(243,199,118,0.25)' },
  journeyText: { position: 'absolute', left: 16, right: 70, bottom: 14 },
  play: { position: 'absolute', right: 16, bottom: 18, width: 44, height: 44, borderRadius: 22, backgroundColor: '#F3C776', alignItems: 'center', justifyContent: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, rowGap: 18 },
  practiceImg: { borderRadius: R.md },
});
