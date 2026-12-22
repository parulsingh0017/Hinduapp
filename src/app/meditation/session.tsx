import { useAudioPlayer } from 'expo-audio';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import * as Speech from 'expo-speech';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, Ellipse, Path, RadialGradient, Stop } from 'react-native-svg';

import { Button, Icon, IconBtn, Txt } from '@/components/ui';
import { GUIDANCE } from '@/data/guidance.generated';
import { BACKGROUNDS, BELL, meditationById, schedule, type BreathPhase, type Meditation } from '@/data/meditations';
import type { Lang } from '@/lib/i18n';
import { setLoop, setVolume } from '@/lib/audio';
import { fmtSecs, usePlayer } from '@/lib/player';
import { useApp } from '@/lib/store';
import { track } from '@/lib/backend';
import { cropX } from '@/data/photos';

const RING = 240;
const STROKE = 6;
const BG_VOLUME = 0.55;
const BG_DUCKED = 0.2;

export default function Session() {
  const params = useLocalSearchParams<{ id: string; mins: string; bg: string; gl: Lang; voice: string }>();
  const m = meditationById(params.id);
  if (!m) return null;
  return <SessionView m={m} minutes={Number(params.mins) || m.defaultMinutes} bg={params.bg} gl={params.gl === 'en' ? 'en' : 'hi'} voice={params.voice || undefined} />;
}

function SessionView({ m, minutes, bg, gl, voice }: { m: Meditation; minutes: number; bg: string; gl: Lang; voice?: string }) {
  const insets = useSafeAreaInsets();
  const { t, lang, update, checkIn, streak } = useApp();
  const main = usePlayer();
  const total = minutes * 60;
  const bgPlayer = useAudioPlayer(BACKGROUNDS.find((b) => b.id === bg)?.source ?? null);
  const bell = useAudioPlayer(BELL);
  // The recorded guiding voice (Hindi); English, or a line not yet recorded, uses the phone's voice.
  const guide = useAudioPlayer(null);
  const cues = useMemo(() => schedule(m, total), [m, total]);
  const sleep = m.tags.some((tg) => tg.en === 'Sleep');

  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(true);
  const [done, setDone] = useState(false);
  const [caption, setCaption] = useState<string | null>(null);
  const clock = useRef({ base: 0, startedAt: 0, nextCue: 0, nextBell: m.intervalBell ? m.intervalBell * 60 : Infinity, queue: [] as string[], voiceUntil: 0, ducked: false, phaseKey: -1 });

  // Opening bell, and stop the prayer player so sounds don't overlap.
  useEffect(() => {
    if (main.playing) main.toggle();
    bell.seekTo(0);
    bell.play();
    return () => {
      Speech.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!running) return;
    const c = clock.current;
    c.startedAt = Date.now();
    setLoop(bgPlayer, true);
    setVolume(bgPlayer, BG_VOLUME);
    bgPlayer.play();

    const ring = () => {
      bell.seekTo(0);
      bell.play();
    };
    const recorded = (text: string) => (gl === 'hi' ? GUIDANCE[text] : undefined);
    // Recorded lines wait their turn, so two never overlap; the music dips while one plays.
    const playClip = (text: string, e: number) => {
      const clip = recorded(text)!;
      guide.replace(clip.audio);
      guide.play();
      setVolume(bgPlayer, BG_DUCKED);
      c.ducked = true;
      c.voiceUntil = e + clip.dur + 0.4;
    };
    const speak = (text: string) => {
      if (recorded(text)) {
        c.queue.push(text);
        return;
      }
      setCaption(text);
      setVolume(bgPlayer, BG_DUCKED);
      const restore = () => setVolume(bgPlayer, BG_VOLUME);
      Speech.speak(text, { language: gl === 'hi' ? 'hi-IN' : 'en-IN', voice, rate: m.kind === 'journey' ? 0.78 : 0.85, onDone: restore, onStopped: restore, onError: restore });
    };

    const id = setInterval(() => {
      const e = c.base + (Date.now() - c.startedAt) / 1000;
      if (e >= total) {
        clearInterval(id);
        c.base = total;
        setElapsed(total);
        setRunning(false);
        setDone(true);
        Speech.stop();
        guide.pause();
        bgPlayer.pause();
        if (!sleep) ring();
        update((s) => ({ meditation: { sessions: s.meditation.sessions + 1, minutes: s.meditation.minutes + minutes } }));
        track('meditation_done', { minutes });
        checkIn();
        return;
      }
      setElapsed(e);
      while (c.nextCue < cues.length && cues[c.nextCue].at <= e) speak(cues[c.nextCue++].text[gl]);
      if (e >= c.voiceUntil) {
        const next = c.queue.shift();
        if (next) {
          setCaption(next);
          playClip(next, e);
        } else if (c.ducked) {
          setVolume(bgPlayer, BG_VOLUME);
          c.ducked = false;
        }
      }
      // Breathing practices: the voice calls the in- and out-breaths for the first rounds, when it is free.
      if (m.breath) {
        const { key, phase } = phaseAt(m.breath, e);
        if (key !== c.phaseKey) {
          c.phaseKey = key;
          const round = Math.floor(key / m.breath.length);
          if (round >= 1 && round <= 3 && e >= c.voiceUntil && !c.queue.length && recorded(phase.label.hi)) playClip(phase.label.hi, e);
        }
      }
      if (e >= c.nextBell) {
        ring();
        c.nextBell += (m.intervalBell ?? Infinity) * 60;
      }
    }, 100);

    return () => {
      clearInterval(id);
      if (c.base < total) c.base += (Date.now() - c.startedAt) / 1000;
      guide.pause();
      bgPlayer.pause();
      Speech.stop();
    };
  }, [running, bgPlayer, bell, guide, cues, gl, voice, total, minutes, m.intervalBell, m.kind, m.breath, sleep, update, checkIn]);

  const progress = Math.min(1, elapsed / total);
  const circ = Math.PI * (RING - STROKE);

  if (m.visual === 'journey') {
    return (
      <View style={{ flex: 1, backgroundColor: '#0b0503' }}>
        <SlowZoom source={m.art} focus={m.artFocus ?? 0} total={total} running={running} />
        <LinearGradient colors={['rgba(11,5,3,0.6)', 'rgba(11,5,3,0.1)', 'rgba(11,5,3,0.75)', 'rgba(11,5,3,0.96)']} locations={[0, 0.3, 0.65, 1]} style={StyleSheet.absoluteFill} />
        {sleep ? <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: '#000', opacity: Math.min(0.75, progress * 1.2) }]} /> : null}
        <View style={{ paddingTop: insets.top + 8, paddingHorizontal: 8, flexDirection: 'row', alignItems: 'center' }}>
          <IconBtn name="close" color="#fff" onPress={() => router.back()} label="close" />
          <Txt size={15} color="rgba(255,255,255,0.8)" style={{ marginLeft: 4 }}>
            {m.title[lang]}
          </Txt>
        </View>
        <View style={{ position: 'absolute', left: 24, right: 24, bottom: insets.bottom + 120 }}>
          {done ? (
            <View style={{ alignItems: 'center', gap: 6 }}>
              <Txt size={24} weight="display" color="#F3C776" center>
                {lang === 'hi' ? 'ॐ शान्तिः' : 'Om shanti'}
              </Txt>
              <Txt size={15} color="rgba(255,255,255,0.8)" center>
                {minutes} {t('minutes')} · 🪔 {streak.count}
              </Txt>
              <Button title={t('done')} variant="gold" onPress={() => router.back()} style={{ alignSelf: 'stretch', marginTop: 12 }} />
            </View>
          ) : (
            <Txt size={22} color="#FFF6E6" center style={{ lineHeight: 34, textShadowColor: 'rgba(0,0,0,0.8)', textShadowRadius: 10 }}>
              {caption ?? (lang === 'hi' ? 'आँखें बंद कर सकते हैं। आवाज़ साथ रहेगी।' : 'You can close your eyes. The voice will stay with you.')}
            </Txt>
          )}
        </View>
        {!done ? (
          <View style={{ position: 'absolute', left: 0, right: 0, bottom: insets.bottom + 28, alignItems: 'center', gap: 6 }}>
            <Pressable onPress={() => setRunning(!running)} accessibilityRole="button" accessibilityLabel="play pause" style={styles.jBtn}>
              <Icon name={running ? 'pause' : 'play'} size={30} color="#140806" />
            </Pressable>
            <Txt size={13} color="rgba(255,255,255,0.6)">
              {fmtSecs(total - elapsed)}
            </Txt>
          </View>
        ) : null}
      </View>
    );
  }

  // practices: the practice's picture stays visible behind a soft veil; in the middle a lit diya
  // breathes with you (grows on the in-breath, settles on the out-breath), ringed by the session's progress.
  return (
    <View style={{ flex: 1, backgroundColor: '#140806' }}>
      <Image source={m.art} style={StyleSheet.absoluteFill} contentFit="cover" contentPosition={{ top: `${Math.round((m.artFocus ?? 0.3) * 100)}%`, left: cropX(m.art) }} blurRadius={6} />
      <LinearGradient colors={['rgba(20,8,6,0.55)', 'rgba(20,8,6,0.35)', 'rgba(20,8,6,0.9)']} style={StyleSheet.absoluteFill} />
      <Aura />
      <View style={{ paddingTop: insets.top + 8, paddingHorizontal: 8, flexDirection: 'row', alignItems: 'center' }}>
        <IconBtn name="close" color="#fff" onPress={() => router.back()} label="close" />
        <Txt size={15} color="rgba(255,255,255,0.85)" style={{ marginLeft: 4 }}>
          {m.title[lang]}
        </Txt>
      </View>

      <View style={styles.center}>
        {m.visual === 'breath' && m.breath ? <BreathGuide phases={m.breath} elapsed={elapsed} running={running} lang={gl} /> : null}
        {m.visual === 'flame' ? <Flame /> : null}

        <View style={{ width: RING, height: RING, alignItems: 'center', justifyContent: 'center', marginTop: m.visual === 'aura' ? 0 : 28 }}>
          <Svg width={RING} height={RING} style={[StyleSheet.absoluteFill, { transform: [{ rotate: '-90deg' }] }]}>
            <Circle cx={RING / 2} cy={RING / 2} r={(RING - STROKE) / 2} stroke="rgba(243,199,118,0.25)" strokeWidth={STROKE} fill="none" />
            <Circle
              cx={RING / 2}
              cy={RING / 2}
              r={(RING - STROKE) / 2}
              stroke="#F3C776"
              strokeWidth={STROKE}
              fill="none"
              strokeDasharray={`${circ} ${circ}`}
              strokeDashoffset={circ * (1 - progress)}
              strokeLinecap="round"
            />
          </Svg>
          {done ? <Icon name="checkmark" size={72} color="#fff" /> : m.visual === 'aura' ? <BreathingDiya elapsed={elapsed} lang={gl} /> : <DiyaGlow />}
        </View>
        <Txt size={24} color="#fff" style={{ marginTop: 16, letterSpacing: 1 }}>
          {fmtSecs(total - elapsed)}
        </Txt>
        {done ? null : (
          <Pressable onPress={() => setRunning(!running)} style={styles.pauseBtn} accessibilityRole="button" accessibilityLabel={running ? 'pause' : 'play'} hitSlop={16}>
            <Icon name={running ? 'pause' : 'play'} size={26} color="#140806" />
          </Pressable>
        )}
      </View>

      <View style={[styles.captionBox, { paddingBottom: insets.bottom + 28 }]}>
        {done ? (
          <View style={{ alignItems: 'center', gap: 6, width: '100%' }}>
            <Txt size={22} weight="bold" color="#fff">
              {t('sessionDone')}
            </Txt>
            <Txt size={14} color="rgba(255,255,255,0.8)">
              {minutes} {t('minutes')} · 🪔 {streak.count}
            </Txt>
            <Button title={t('done')} variant="gold" onPress={() => router.back()} style={{ alignSelf: 'stretch', marginTop: 12 }} />
          </View>
        ) : caption ? (
          <Txt size={16} color="rgba(255,255,255,0.88)" center style={{ paddingHorizontal: 24 }}>
            {caption}
          </Txt>
        ) : (
          <Txt size={14} color="rgba(246,230,207,0.7)" center>
            {m.title[lang]}
          </Txt>
        )}
      </View>
    </View>
  );
}

/** The journey's painting, drawing ever so slowly closer over the whole session. */
function SlowZoom({ source, focus, total, running }: { source: number; focus: number; total: number; running: boolean }) {
  const [v] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (!running) return;
    const anim = Animated.timing(v, { toValue: 1, duration: total * 1000, easing: Easing.linear, useNativeDriver: true });
    anim.start();
    return () => anim.stop();
  }, [v, total, running]);
  const scale = v.interpolate({ inputRange: [0, 1], outputRange: [1.02, 1.18] });
  return (
    <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ scale }] }]}>
      <Image source={source} style={StyleSheet.absoluteFill} contentFit="cover" contentPosition={{ top: `${Math.round(focus * 100)}%`, left: cropX(source) }} />
    </Animated.View>
  );
}

const DIYA = require('../../../assets/icons3d/diya-lit.png');
const IN_S = 4;
const OUT_S = 6;

/** A lit diya that swells on a 4-second in-breath and settles on a 6-second out-breath, with the words to follow. */
function BreathingDiya({ elapsed, lang }: { elapsed: number; lang: Lang }) {
  const t = elapsed % (IN_S + OUT_S);
  const inhale = t < IN_S;
  const k = inhale ? t / IN_S : 1 - (t - IN_S) / OUT_S;
  const ease = 0.5 - Math.cos(Math.PI * k) / 2;
  const scale = 0.78 + 0.32 * ease;
  return (
    <View style={{ alignItems: 'center' }}>
      <View style={[styles.diyaHalo, { transform: [{ scale }], opacity: 0.55 + 0.45 * ease }]} />
      <Image source={DIYA} style={{ width: 120, height: 120, transform: [{ scale }] }} contentFit="contain" />
      <Txt size={17} weight="bold" color="#FFE7B0" style={{ marginTop: 6 }}>
        {inhale ? (lang === 'hi' ? 'साँस लें…' : 'Breathe in…') : lang === 'hi' ? 'धीरे से छोड़ें…' : 'Slowly out…'}
      </Txt>
    </View>
  );
}

/** A steady lit diya for practices that have their own guide above. */
function DiyaGlow() {
  return (
    <View style={{ alignItems: 'center', justifyContent: 'center' }}>
      <View style={styles.diyaHalo} />
      <Image source={DIYA} style={{ width: 110, height: 110 }} contentFit="contain" />
    </View>
  );
}

/** Slow drifting glow behind everything. */
function Aura() {
  const [v] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: 1, duration: 7000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(v, { toValue: 0, duration: 7000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [v]);
  const scale = v.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1.25] });
  const opacity = v.interpolate({ inputRange: [0, 1], outputRange: [0.35, 0.6] });
  return (
    <Animated.View pointerEvents="none" style={[styles.aura, { opacity, transform: [{ scale }] }]}>
      <Svg width={520} height={520}>
        <Defs>
          <RadialGradient id="a" cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor="#FFC873" stopOpacity="0.3" />
            <Stop offset="1" stopColor="#FFC873" stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Circle cx={260} cy={260} r={260} fill="url(#a)" />
      </Svg>
    </Animated.View>
  );
}

/** Which breath phase we are in, from the session clock. */
function phaseAt(phases: BreathPhase[], elapsed: number) {
  const cycle = phases.reduce((a, p) => a + p.secs, 0);
  const n = Math.floor(elapsed / cycle);
  let tIn = elapsed - n * cycle;
  for (let i = 0; i < phases.length; i++) {
    if (tIn < phases[i].secs) return { key: n * phases.length + i, phase: phases[i], left: phases[i].secs - tIn };
    tIn -= phases[i].secs;
  }
  return { key: n * phases.length, phase: phases[0], left: phases[0].secs };
}

function BreathGuide({ phases, elapsed, running, lang }: { phases: BreathPhase[]; elapsed: number; running: boolean; lang: Lang }) {
  const [scale] = useState(() => new Animated.Value(0.55));
  const { key, phase, left } = phaseAt(phases, elapsed);
  useEffect(() => {
    if (!running) return;
    const a = Animated.timing(scale, { toValue: phase.scale, duration: left * 1000, easing: Easing.inOut(Easing.quad), useNativeDriver: true });
    a.start();
    return () => a.stop();
    // Restart only when the phase changes, not on every clock tick.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, running]);
  return (
    <View style={{ alignItems: 'center' }}>
      <View style={{ width: 150, height: 150, alignItems: 'center', justifyContent: 'center' }}>
        <Animated.View style={[styles.breath, { transform: [{ scale }] }]} />
        <Txt size={26} weight="bold" color="#fff">
          {Math.ceil(left)}
        </Txt>
      </View>
      <Txt size={18} weight="medium" color="#fff" style={{ marginTop: 8 }}>
        {phase.label[lang]}
      </Txt>
    </View>
  );
}

/** A diya flame for trataka: a gentle, irregular flicker. */
function Flame() {
  const [v] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: 1, duration: 380, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(v, { toValue: 0.3, duration: 260, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(v, { toValue: 0.8, duration: 520, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(v, { toValue: 0, duration: 420, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [v]);
  const scaleY = v.interpolate({ inputRange: [0, 1], outputRange: [0.94, 1.06] });
  const skew = v.interpolate({ inputRange: [0, 1], outputRange: ['-2deg', '2deg'] });
  return (
    <View style={{ alignItems: 'center' }}>
      <Animated.View style={{ transform: [{ scaleY }, { skewX: skew }], transformOrigin: 'bottom' }}>
        <Svg width={110} height={170}>
          <Defs>
            <RadialGradient id="f" cx="50%" cy="70%" r="60%">
              <Stop offset="0" stopColor="#FFFFFF" />
              <Stop offset="0.35" stopColor="#FFE9A8" />
              <Stop offset="0.75" stopColor="#FF9F2E" />
              <Stop offset="1" stopColor="#E8501E" stopOpacity="0.9" />
            </RadialGradient>
            <RadialGradient id="h" cx="50%" cy="60%" r="50%">
              <Stop offset="0" stopColor="#FFB347" stopOpacity="0.45" />
              <Stop offset="1" stopColor="#FFB347" stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Ellipse cx={55} cy={110} rx={55} ry={62} fill="url(#h)" />
          <Path d="M55 18 C 74 60, 86 88, 80 118 C 75 142, 62 152, 55 152 C 48 152, 35 142, 30 118 C 24 88, 36 60, 55 18 Z" fill="url(#f)" />
          <Path d="M55 96 C 62 112, 63 128, 55 140 C 47 128, 48 112, 55 96 Z" fill="#7FB3FF" fillOpacity={0.55} />
        </Svg>
      </Animated.View>
      <Svg width={120} height={30}>
        <Path d="M10 4 Q60 34 110 4 Z" fill="#B5651D" />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  jBtn: { width: 64, height: 64, borderRadius: 32, backgroundColor: '#F3C776', alignItems: 'center', justifyContent: 'center' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  pauseBtn: { marginTop: 14, width: 56, height: 56, borderRadius: 28, backgroundColor: '#F3C776', alignItems: 'center', justifyContent: 'center' },
  diyaHalo: { position: 'absolute', top: -10, width: 150, height: 150, borderRadius: 75, backgroundColor: 'rgba(255,200,115,0.28)' },
  aura: { position: 'absolute', alignSelf: 'center', top: '18%' },
  breath: { position: 'absolute', width: 150, height: 150, borderRadius: 75, backgroundColor: 'rgba(243,199,118,0.2)', borderWidth: 2, borderColor: 'rgba(243,199,118,0.75)' },
  captionBox: { minHeight: 140, alignItems: 'center', justifyContent: 'flex-end', paddingHorizontal: 16 },
});
