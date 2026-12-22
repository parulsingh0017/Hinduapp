import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TempleArt } from '@/components/TempleArt';
import { Icon, IconBtn, Row, Txt } from '@/components/ui';
import { YouTubeEmbed } from '@/components/YouTubeEmbed';
import { canEmbedVideo } from '@/lib/canEmbed';
import { liveUrl, templeById } from '@/data/media';
import { openExternal } from '@/lib/open';
import { useApp } from '@/lib/store';
import { C, R } from '@/theme';

export default function Darshan() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { lang } = useApp();
  const hi = lang === 'hi';
  const temple = templeById(id);
  const [srcIdx, setSrcIdx] = useState(0);
  if (!temple) return null;
  const src = temple.sources[srcIdx];
  // An official channel plays right here, in the app; only temples without one fall back to YouTube.
  const embed = src.kind === 'channel' && canEmbedVideo();

  return (
    <View style={{ flex: 1, backgroundColor: '#140806' }}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: insets.bottom + 40, paddingHorizontal: 16 }}>
        <Row style={{ alignItems: 'center', marginLeft: -8 }}>
          <IconBtn name="chevron-back" color="#F6E6CF" onPress={() => (router.canGoBack() ? router.back() : router.replace('/darshan'))} label="back" />
          <View style={{ flex: 1 }}>
            <Txt size={20} weight="bold" color="#F6E6CF" numberOfLines={1}>
              {temple.name[lang]}
            </Txt>
            <Txt size={13} color="rgba(246,230,207,0.7)">
              {temple.place[lang]}
            </Txt>
          </View>
        </Row>

        <View style={{ marginTop: 14 }}>
          {embed && src.kind === 'channel' ? (
            <YouTubeEmbed channelId={src.channelId} style={{ borderRadius: R.lg }} />
          ) : (
            <Pressable onPress={() => openExternal(liveUrl(src))} style={styles.poster} accessibilityRole="button">
              <TempleArt templeId={temple.id} style={StyleSheet.absoluteFill} iconSize={0.42} />
              <View style={styles.posterBtn}>
                <Icon name="logo-youtube" size={22} color="#fff" />
                <Txt size={16} weight="bold" color="#fff">
                  {src.kind === 'channel' ? (hi ? 'लाइव दर्शन देखें' : 'Watch live darshan') : hi ? 'आरती के वीडियो देखें' : 'Watch aarti videos'}
                </Txt>
              </View>
            </Pressable>
          )}
        </View>
        {embed ? (
          <Txt size={13} color="rgba(246,230,207,0.6)" onPress={() => openExternal(liveUrl(src))} style={{ marginTop: 8 }}>
            {hi ? 'वीडियो नहीं चल रहा? YouTube ऐप में खोलें' : 'Not playing? Open in the YouTube app'}
          </Txt>
        ) : src.kind === 'channel' ? (
          <Txt size={13} color="rgba(246,230,207,0.6)" style={{ marginTop: 8 }}>
            {hi ? 'इस झलक में वीडियो YouTube पर खुलेगा। फ़ोन ऐप में यहीं चलता है।' : 'In this preview the video opens on YouTube. In the phone app it plays right here.'}
          </Txt>
        ) : null}

        {temple.sources.length > 1 ? (
          <Row gap={8} style={{ marginTop: 14, flexWrap: 'wrap' }}>
            {temple.sources.map((s, i) => (
              <Pressable key={i} onPress={() => setSrcIdx(i)} style={[styles.chip, i === srcIdx && styles.chipOn]}>
                <Txt size={14} color={i === srcIdx ? '#140806' : '#F6E6CF'} weight="medium">
                  {('label' in s && s.label ? s.label[lang] : `${i + 1}`) as string}
                </Txt>
              </Pressable>
            ))}
          </Row>
        ) : null}

        <Row gap={6} style={{ marginTop: 16, alignItems: 'center' }}>
          <Icon name={temple.official ? 'checkmark-circle' : 'information-circle-outline'} size={16} color={temple.official ? '#7BC59A' : '#C9A46A'} />
          <Txt size={14} color={temple.official ? '#7BC59A' : '#C9A46A'}>
            {temple.official ? (hi ? 'मंदिर का अपना चैनल' : "The temple's own channel") : hi ? 'मंदिर का अपना चैनल अभी पक्का नहीं; YouTube पर खोज खुलेगी' : 'Official channel not confirmed yet; opens a YouTube search'}
          </Txt>
        </Row>
        {temple.note ? (
          <Txt size={15} color="#F6E6CF" style={{ marginTop: 10 }}>
            {temple.note[lang]}
          </Txt>
        ) : null}
        <View style={styles.hint}>
          <Txt size={14} color="rgba(246,230,207,0.85)">
            {src.kind === 'channel'
              ? hi
                ? 'चैनल पर कभी-कभी प्रसारण बंद रहता है। आरती के समय फिर देखें।'
                : 'The channel is sometimes off air. Look again at aarti time.'
              : hi
                ? 'यहाँ अभी 24 घंटे का प्रसारण नहीं है। YouTube पर आरती के वीडियो खुलेंगे।'
                : 'No all-day stream here yet. Aarti videos open on YouTube.'}
          </Txt>
        </View>
        {temple.site ? (
          <Pressable onPress={() => openExternal(temple.site!)} style={styles.site}>
            <Icon name="globe-outline" size={18} color="#F3C776" />
            <Txt size={15} color="#F3C776" weight="medium">
              {hi ? 'मंदिर की वेबसाइट' : 'Temple website'}
            </Txt>
          </Pressable>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  poster: { aspectRatio: 16 / 9, borderRadius: R.lg, overflow: 'hidden', alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 16 },
  posterBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: C.saffron, paddingHorizontal: 20, paddingVertical: 10, borderRadius: R.pill },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: R.pill, borderWidth: 1, borderColor: 'rgba(243,199,118,0.4)' },
  chipOn: { backgroundColor: '#F3C776', borderColor: '#F3C776' },
  hint: { marginTop: 16, padding: 14, borderRadius: R.md, backgroundColor: 'rgba(60,26,10,0.6)', borderWidth: 1, borderColor: 'rgba(243,199,118,0.2)' },
  site: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 18, paddingVertical: 12 },
});
