import * as Speech from 'expo-speech';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Image } from 'expo-image';
import { Button, Chip, Icon, IconBtn, Row, Txt } from '@/components/ui';
import { BACKGROUNDS, meditationById, type BackgroundId } from '@/data/meditations';
import type { Lang } from '@/lib/i18n';
import { useApp } from '@/lib/store';
import { C, R } from '@/theme';

type Opt = 'duration' | 'background' | 'language' | 'voice';

export default function MeditationDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { t, lang } = useApp();
  const m = meditationById(id);
  const [mins, setMins] = useState(m?.defaultMinutes ?? 10);
  const [bg, setBg] = useState<BackgroundId>(m?.visual === 'flame' ? 'none' : 'ocean');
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
  const langVoices = voices
    .filter((v) => (gl === 'hi' ? v.language.toLowerCase().startsWith('hi') : v.language.toLowerCase().startsWith('en-in')))
    .slice(0, 6);
  const bgName = BACKGROUNDS.find((b) => b.id === bg)!.name[lang];
  const voiceName = voice ? (voices.find((v) => v.identifier === voice)?.name ?? t('defaultVoice')) : t('defaultVoice');

  const options: { key: Opt; label: string; value: string; show: boolean }[] = [
    { key: 'duration', label: t('duration'), value: `${mins} ${t('minutes')}`, show: true },
    { key: 'background', label: t('background'), value: bgName, show: true },
    { key: 'language', label: t('guideLanguage'), value: gl === 'hi' ? 'हिन्दी' : 'English', show: guided },
    { key: 'voice', label: t('voice'), value: voiceName, show: guided },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 120 + insets.bottom }}>
        <View>
          <Image source={m.art} style={{ width, height: Math.min(320, width * 0.75) }} contentFit="cover" contentPosition="top" />
          <Row style={[styles.topBar, { top: insets.top + 8 }]}>
            <IconBtn name="chevron-back" bg="rgba(255,255,255,0.85)" onPress={() => router.back()} label="back" />
          </Row>
        </View>
        <View style={{ padding: 16 }}>
          <Txt size={30} weight="bold" color={C.primaryDeep}>
            {m.title[lang]}
          </Txt>
          <Row style={{ flexWrap: 'wrap', marginTop: 8 }} gap={6}>
            <View style={[styles.tag, { backgroundColor: '#DCE8FB' }]}>
              <Txt size={13} color="#1E4E8C">
                {guided ? t('guided') : t('unguided')}
              </Txt>
            </View>
            {m.tags.map((tg) => (
              <View key={tg.en} style={styles.tag}>
                <Txt size={13} color={C.goldDeep}>
                  {tg[lang]}
                </Txt>
              </View>
            ))}
            <View style={[styles.tag, { backgroundColor: '#E2F2E7' }]}>
              <Txt size={13} color={C.good}>
                {m.level[lang]}
              </Txt>
            </View>
          </Row>
          <Txt size={16} style={{ marginTop: 12 }}>
            {m.about[lang]}
          </Txt>

          <View style={styles.optGrid}>
            {options
              .filter((o) => o.show)
              .map((o) => (
                <Pressable key={o.key} onPress={() => setEditing(editing === o.key ? null : o.key)} style={[styles.opt, editing === o.key && { borderColor: C.saffron }]}>
                  <View style={{ flex: 1 }}>
                    <Txt size={13} color={C.inkSoft}>
                      {o.label}
                    </Txt>
                    <Txt size={18} weight="bold" color={C.saffron} numberOfLines={1}>
                      {o.value}
                    </Txt>
                  </View>
                  <Icon name={editing === o.key ? 'chevron-up' : 'chevron-forward'} size={18} color={C.inkFaint} />
                </Pressable>
              ))}
          </View>

          {editing ? (
            <Row style={{ flexWrap: 'wrap', marginTop: 12 }}>
              {editing === 'duration' && m.durations.map((d) => <Chip key={d} label={`${d} ${t('minutes')}`} active={d === mins} onPress={() => setMins(d)} />)}
              {editing === 'background' && BACKGROUNDS.map((b) => <Chip key={b.id} label={b.name[lang]} active={b.id === bg} onPress={() => setBg(b.id)} />)}
              {editing === 'language' &&
                (['hi', 'en'] as const).map((l) => (
                  <Chip key={l} label={l === 'hi' ? 'हिन्दी' : 'English'} active={gl === l} onPress={() => (setGl(l), setVoice(null))} />
                ))}
              {editing === 'voice' && (
                <>
                  <Chip label={t('defaultVoice')} active={!voice} onPress={() => setVoice(null)} />
                  {langVoices.map((v) => (
                    <Chip key={v.identifier} label={v.name} active={voice === v.identifier} onPress={() => setVoice(v.identifier)} />
                  ))}
                </>
              )}
            </Row>
          ) : null}

          {guided ? (
            <Txt size={12} color={C.inkFaint} style={{ marginTop: 16 }}>
              {t('ttsNote')}
            </Txt>
          ) : null}
        </View>
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>
        <Button
          title={t('startMeditation')}
          icon="play"
          variant="gold"
          onPress={() => router.push({ pathname: '/meditation/session', params: { id: m.id, mins: String(mins), bg, gl, voice: voice ?? '' } })}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: { position: 'absolute', left: 12, right: 12, justifyContent: 'space-between' },
  tag: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: R.pill, backgroundColor: C.goldSoft },
  optGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 20 },
  opt: { flexBasis: '47%', flexGrow: 1, flexDirection: 'row', alignItems: 'center', padding: 14, borderRadius: R.md, borderWidth: 1.5, borderColor: C.line, backgroundColor: C.card },
  footer: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 16, paddingTop: 12, backgroundColor: C.bg, borderTopWidth: 1, borderTopColor: C.line },
});
