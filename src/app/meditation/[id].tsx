import * as Speech from 'expo-speech';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, IconBtn, Row, Txt } from '@/components/ui';
import { GUIDANCE } from '@/data/guidance.generated';
import { BACKGROUNDS, meditationById, type BackgroundId } from '@/data/meditations';
import type { Lang } from '@/lib/i18n';
import { useApp } from '@/lib/store';
import { C, R } from '@/theme';
import { cropX } from '@/data/photos';

type Opt = 'duration' | 'background' | 'language' | 'voice';

/** Dark-warm tokens shared with the home mandir. */
const K = {
  bg: '#140806',
  card: 'rgba(60,26,10,0.6)',
  line: 'rgba(243,199,118,0.2)',
  ink: '#F6E6CF',
  soft: 'rgba(246,230,207,0.7)',
  faint: 'rgba(246,230,207,0.5)',
  gold: '#F3C776',
};

export default function MeditationDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { t, lang } = useApp();
  const m = meditationById(id);
  const [mins, setMins] = useState(m?.defaultMinutes ?? 10);
  // journeys start straight away with their own sound; if one lands here, keep that sound
  const [bg, setBg] = useState<BackgroundId>(m?.bg ?? (m?.visual === 'flame' ? 'none' : 'ocean'));
  const [gl, setGl] = useState<Lang>(lang);
  const [voice, setVoice] = useState<string | null>(null);
  const [voices, setVoices] = useState<Speech.Voice[]>([]);
  const [editing, setEditing] = useState<Opt | null>(null);

  useEffect(() => {
    Speech.getAvailableVoicesAsync()
      .then((all) => setVoices(all))
      .catch(() => {});
  }, []);

  if (!m) return null;
  const guided = m.cues.length > 0;
  const langVoices = voices.filter((v) => (gl === 'hi' ? v.language.toLowerCase().startsWith('hi') : v.language.toLowerCase().startsWith('en-in'))).slice(0, 6);
  const bgName = BACKGROUNDS.find((b) => b.id === bg)!.name[lang];
  const voiceName = voice ? (voices.find((v) => v.identifier === voice)?.name ?? t('defaultVoice')) : t('defaultVoice');
  const headH = Math.min(360, width * 0.9);

  // Hindi guidance is recorded in the rishi's voice; the phone's own voice is only for English or an unrecorded line.
  const recorded = gl === 'hi' && m.cues.every((c) => GUIDANCE[c.text.hi]);
  const options: { key: Opt; label: string; value: string; show: boolean }[] = [
    { key: 'duration', label: t('duration'), value: `${mins} ${t('minutes')}`, show: true },
    { key: 'background', label: t('background'), value: bgName, show: true },
    { key: 'language', label: t('guideLanguage'), value: gl === 'hi' ? 'हिन्दी' : 'English', show: guided },
    { key: 'voice', label: t('voice'), value: voiceName, show: guided && !recorded },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: K.bg }}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={{ paddingBottom: 130 + insets.bottom }} showsVerticalScrollIndicator={false}>
        {/* the practice's own picture as the header, fading into the page */}
        <View style={{ height: headH }}>
          <Image source={m.art} style={StyleSheet.absoluteFill} contentFit="cover" contentPosition={{ top: `${Math.round((m.artFocus ?? 0.3) * 100)}%`, left: cropX(m.art) }} transition={200} />
          <LinearGradient colors={['rgba(20,8,6,0.55)', 'rgba(20,8,6,0)', 'rgba(20,8,6,0.4)', K.bg]} locations={[0, 0.25, 0.7, 1]} style={StyleSheet.absoluteFill} />
          <Row style={[styles.topBar, { top: insets.top + 8 }]}>
            <IconBtn name="chevron-back" color={K.ink} bg="rgba(20,8,6,0.55)" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} label={lang === 'hi' ? 'वापस' : 'Back'} />
          </Row>
        </View>

        <View style={{ paddingHorizontal: 16, marginTop: -36 }}>
          <Txt size={30} weight="display" color={K.ink}>
            {m.title[lang]}
          </Txt>
          <Row style={{ flexWrap: 'wrap', marginTop: 8 }} gap={6}>
            <Tag label={guided ? t('guided') : t('unguided')} strong />
            {m.tags.map((tg) => (
              <Tag key={tg.en} label={tg[lang]} />
            ))}
            <Tag label={m.level[lang]} />
          </Row>
          <Txt size={17} color={K.soft} style={{ marginTop: 14, lineHeight: 27 }}>
            {m.about[lang]}
          </Txt>

          <View style={styles.optGrid}>
            {options
              .filter((o) => o.show)
              .map((o) => {
                const open = editing === o.key;
                return (
                  <Pressable
                    key={o.key}
                    onPress={() => setEditing(open ? null : o.key)}
                    style={[styles.opt, open && { borderColor: K.gold }]}
                    accessibilityRole="button"
                    accessibilityState={{ expanded: open }}>
                    <View style={{ flex: 1 }}>
                      <Txt size={13} color={K.soft}>
                        {o.label}
                      </Txt>
                      <Txt size={18} weight="bold" color={K.gold} numberOfLines={1}>
                        {o.value}
                      </Txt>
                    </View>
                    <Icon name={open ? 'chevron-up' : 'chevron-down'} size={18} color={K.faint} />
                  </Pressable>
                );
              })}
          </View>

          {editing ? (
            <View style={styles.choices}>
              {editing === 'duration' && m.durations.map((d) => <DarkChip key={d} label={`${d} ${t('minutes')}`} active={d === mins} onPress={() => setMins(d)} />)}
              {editing === 'background' && BACKGROUNDS.map((b) => <DarkChip key={b.id} label={b.name[lang]} active={b.id === bg} onPress={() => setBg(b.id)} />)}
              {editing === 'language' &&
                (['hi', 'en'] as const).map((l) => (
                  <DarkChip
                    key={l}
                    label={l === 'hi' ? 'हिन्दी' : 'English'}
                    active={gl === l}
                    onPress={() => {
                      setGl(l);
                      setVoice(null);
                    }}
                  />
                ))}
              {editing === 'voice' && (
                <>
                  <DarkChip label={t('defaultVoice')} active={!voice} onPress={() => setVoice(null)} />
                  {langVoices.map((v) => (
                    <DarkChip key={v.identifier} label={v.name} active={voice === v.identifier} onPress={() => setVoice(v.identifier)} />
                  ))}
                </>
              )}
            </View>
          ) : null}

          {guided ? (
            <Txt size={13} color={K.faint} style={{ marginTop: 18 }}>
              {recorded ? (lang === 'hi' ? 'निर्देश ऋषि दादा की आवाज़ में हैं, जो AI से बनाई गई है।' : "Guidance is in the rishi's voice, made with AI.") : t('ttsNote')}
            </Txt>
          ) : null}
        </View>
      </ScrollView>

      <LinearGradient colors={['rgba(20,8,6,0)', K.bg]} locations={[0, 0.35]} style={[styles.footer, { paddingBottom: insets.bottom + 14 }]}>
        <Pressable
          onPress={() => router.push({ pathname: '/meditation/session', params: { id: m.id, mins: String(mins), bg, gl, voice: voice ?? '' } })}
          style={({ pressed }) => [styles.cta, pressed && { opacity: 0.85 }]}
          accessibilityRole="button">
          <Icon name="play" size={22} color="#fff" />
          <Txt size={18} weight="bold" color="#fff">
            {t('startMeditation')}
          </Txt>
        </Pressable>
      </LinearGradient>
    </View>
  );
}

function Tag({ label, strong }: { label: string; strong?: boolean }) {
  return (
    <View style={[styles.tag, strong && { backgroundColor: 'rgba(243,199,118,0.18)', borderColor: 'rgba(243,199,118,0.45)' }]}>
      <Txt size={13} color={strong ? K.gold : K.soft}>
        {label}
      </Txt>
    </View>
  );
}

function DarkChip({ label, active, onPress }: { label: string; active?: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityState={{ selected: !!active }} style={({ pressed }) => [styles.chip, active && styles.chipOn, pressed && { opacity: 0.75 }]}>
      <Txt size={16} weight={active ? 'bold' : 'medium'} color={active ? K.bg : K.ink}>
        {label}
      </Txt>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  topBar: { position: 'absolute', left: 12, right: 12, justifyContent: 'space-between' },
  tag: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: R.pill, backgroundColor: K.card, borderWidth: 1, borderColor: K.line },
  optGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 22 },
  opt: { flexBasis: '47%', flexGrow: 1, flexDirection: 'row', alignItems: 'center', minHeight: 64, padding: 14, borderRadius: R.md, borderWidth: 1.5, borderColor: K.line, backgroundColor: K.card },
  choices: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 14 },
  chip: { minHeight: 46, paddingHorizontal: 18, borderRadius: R.pill, justifyContent: 'center', backgroundColor: K.card, borderWidth: 1, borderColor: 'rgba(243,199,118,0.35)' },
  chipOn: { backgroundColor: K.gold, borderColor: K.gold },
  footer: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 16, paddingTop: 28 },
  cta: { flexDirection: 'row', gap: 8, minHeight: 56, borderRadius: R.pill, alignItems: 'center', justifyContent: 'center', backgroundColor: C.saffron },
});
