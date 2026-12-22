import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, Share, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DeityArt } from '@/components/Art';
import { D, Icon, IconBtn, Row, Txt } from '@/components/ui';
import { beatAt, kathaById } from '@/data/kathas';
import { track } from '@/lib/backend';
import { usePlayer } from '@/lib/player';
import { useApp } from '@/lib/store';
import { BRAND, F } from '@/theme';
import { LinearGradient } from 'expo-linear-gradient';

/** A narrated katha: the deity's picture slowly drifting, each line shown as it is spoken. */
export default function KathaPlayer() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const k = kathaById(id ?? '');
  const insets = useSafeAreaInsets();
  const { lang } = useApp();
  const hi = lang === 'hi';
  const prayers = usePlayer();
  const player = useAudioPlayer(k?.audio ?? null);
  const status = useAudioPlayerStatus(player);
  const [started, setStarted] = useState(false);
  const ended = useRef(false);
  const [finished, setFinished] = useState(false);
  const [drift] = useState(() => new Animated.Value(0));

  useEffect(() => {
    Animated.loop(Animated.timing(drift, { toValue: 1, duration: 24000, easing: Easing.inOut(Easing.sin), useNativeDriver: true })).start();
  }, [drift]);

  useEffect(() => {
    if (status.didJustFinish && !ended.current && k) {
      ended.current = true;
      setFinished(true);
      track('katha_played', { id: k.id, at: 'end' });
    }
  }, [status.didJustFinish, k]);

  if (!k) {
    return (
      <View style={[styles.root, { paddingTop: insets.top + 40, alignItems: 'center' }]}>
        <Txt color={D.ink}>{hi ? 'यह कथा नहीं मिली' : 'Story not found'}</Txt>
      </View>
    );
  }

  const toggle = () => {
    if (status.playing) return player.pause();
    if (prayers.playing) prayers.toggle(); // one voice at a time
    if (!started) {
      setStarted(true);
      track('katha_played', { id: k.id, at: 'start' });
    }
    if (finished) {
      player.seekTo(0);
      setFinished(false);
      ended.current = false;
    }
    player.play();
  };

  const t = status.currentTime ?? 0;
  const i = beatAt(k, t);
  const beat = k.beats[i];
  const duration = status.duration || k.duration;
  const scale = drift.interpolate({ inputRange: [0, 1], outputRange: [1.04, 1.14] });

  const caption = (text: string, key?: string) => {
    if (!key || !text.includes(key)) return <Txt style={styles.caption}>{text}</Txt>;
    const [a, ...rest] = text.split(key);
    return (
      <Txt style={styles.caption}>
        {a}
        <Txt style={[styles.caption, { color: D.gold }]}>{key}</Txt>
        {rest.join(key)}
      </Txt>
    );
  };

  return (
    <View style={styles.root}>
      <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ scale }] }]}>
        <DeityArt deityId={k.deity} width={1000} height={1400} radius={0} style={{ width: '100%', height: '100%' }} />
      </Animated.View>
      <LinearGradient colors={['rgba(20,8,6,0.25)', 'rgba(20,8,6,0.15)', 'rgba(20,8,6,0.75)', 'rgba(20,8,6,0.92)']} locations={[0, 0.35, 0.62, 1]} style={StyleSheet.absoluteFill} />

      <Row style={[styles.top, { paddingTop: insets.top + 8 }]}>
        <IconBtn name="chevron-down" color="#fff" bg="rgba(0,0,0,0.35)" onPress={() => router.back()} label={hi ? 'बंद करें' : 'Close'} />
        <Txt size={14} color="rgba(246,230,207,0.85)" numberOfLines={1} style={{ flex: 1, textAlign: 'center' }}>
          {hi ? 'रात की कहानी' : 'Bedtime story'}
        </Txt>
        <View style={{ width: 40 }} />
      </Row>

      <View style={styles.middle}>
        {!finished && beat?.bubble ? (
          <View style={styles.bubble}>
            <Txt size={13} color="#7A4A2A">
              {hi ? 'बच्चे पूछते हैं' : 'The children ask'}
            </Txt>
            <Txt size={22} color="#3A2416" style={{ fontFamily: F.display, lineHeight: 34 }}>
              {beat.bubble}
            </Txt>
          </View>
        ) : null}
        {!finished && beat?.text ? caption(beat.text, beat.key) : null}
        {!started && !finished ? (
          <Txt style={[styles.caption, { fontSize: 26 }]}>{k.title[lang]}</Txt>
        ) : null}
        {finished ? (
          <View style={styles.end}>
            <Txt size={22} color={D.gold} center style={{ fontFamily: F.display, lineHeight: 34 }}>
              {k.ask[lang]}
            </Txt>
            <Txt size={13} color={D.inkSoft} center style={{ marginTop: 10 }}>
              {hi ? 'कथा: ' : 'Story: '}
              {k.source[lang]}
            </Txt>
            <Pressable
              onPress={() => Share.share({ message: `${k.title[lang]}\n${hi ? 'आज रात बच्चे को सुनाइए, संकल्प ऐप में।' : 'Tell your child tonight, in the Sankalp app.'}\n— ${BRAND.name[lang]}` }).catch(() => {})}
              style={styles.share}>
              <Row gap={8} style={{ alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="logo-whatsapp" size={20} color="#fff" />
                <Txt size={16} weight="bold" color="#fff">
                  {hi ? 'परिवार को भेजें' : 'Send to family'}
                </Txt>
              </Row>
            </Pressable>
          </View>
        ) : null}
      </View>

      <View style={[styles.controls, { paddingBottom: insets.bottom + 20 }]}>
        <View style={styles.bar}>
          <View style={[styles.fill, { width: `${Math.min(100, (t / Math.max(1, duration)) * 100)}%` }]} />
        </View>
        <Row style={{ justifyContent: 'center', alignItems: 'center', gap: 36, marginTop: 16 }}>
          <IconBtn name="play-back" color="#fff" onPress={() => player.seekTo(Math.max(0, t - 10))} label={hi ? '10 सेकंड पीछे' : 'Back 10 seconds'} />
          <Pressable onPress={toggle} style={styles.playBtn} accessibilityRole="button" accessibilityLabel={status.playing ? (hi ? 'रोकें' : 'Pause') : hi ? 'सुनें' : 'Play'}>
            <Icon name={status.playing ? 'pause' : finished ? 'refresh' : 'play'} size={34} color="#2A1206" />
          </Pressable>
          <View style={{ width: 40 }} />
        </Row>
        <Txt size={12} color="rgba(246,230,207,0.55)" center style={{ marginTop: 12 }}>
          {hi ? 'ऋषि दादा की आवाज़ AI से बनाई गई है' : "The rishi's voice is made with AI"}
        </Txt>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: D.bg, overflow: 'hidden' },
  top: { paddingHorizontal: 12, alignItems: 'center' },
  middle: { flex: 1, justifyContent: 'flex-end', paddingHorizontal: 24, paddingBottom: 8, gap: 14 },
  caption: { fontFamily: F.display, fontSize: 32, lineHeight: 50, color: '#F6E6CF', textAlign: 'center', textShadowColor: 'rgba(0,0,0,0.7)', textShadowRadius: 10 },
  bubble: { alignSelf: 'center', backgroundColor: '#FFF6E4', borderRadius: 20, paddingHorizontal: 18, paddingVertical: 12, maxWidth: 340, gap: 2 },
  end: { backgroundColor: 'rgba(20,8,6,0.75)', borderRadius: 20, padding: 20, borderWidth: 1, borderColor: D.line },
  share: { marginTop: 16, minHeight: 50, borderRadius: 25, backgroundColor: '#1F8F4E', justifyContent: 'center' },
  controls: { paddingHorizontal: 24 },
  bar: { height: 4, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.2)', overflow: 'hidden' },
  fill: { height: 4, backgroundColor: D.gold },
  playBtn: { width: 76, height: 76, borderRadius: 38, backgroundColor: D.gold, alignItems: 'center', justifyContent: 'center' },
});
