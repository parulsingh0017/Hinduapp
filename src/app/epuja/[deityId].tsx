import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Animated, Easing, Platform, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DeityArt } from '@/components/Art';
import { Button, Icon, IconBtn, Row, Txt, type IconName } from '@/components/ui';
import { deityById } from '@/data/deities';
import { diyaLevel, useApp } from '@/lib/store';
import { C, F, R } from '@/theme';

type Offering = 'flowers' | 'aarti' | 'bell' | 'bhog';

const OFFERINGS: { key: Offering; icon: IconName; label: 'offerFlowers' | 'lightDiya' | 'ringBell' | 'offerPrasad' }[] = [
  { key: 'flowers', icon: 'flower', label: 'offerFlowers' },
  { key: 'aarti', icon: 'flame', label: 'lightDiya' },
  { key: 'bell', icon: 'notifications', label: 'ringBell' },
  { key: 'bhog', icon: 'nutrition', label: 'offerPrasad' },
];

const PETALS = ['🌼', '🌸', '🏵️', '🌺', '🌼', '🌸', '🌼', '🌺', '🏵️', '🌸', '🌼', '🌺'];

const haptic = (style = Haptics.ImpactFeedbackStyle.Medium) => {
  if (Platform.OS !== 'web') Haptics.impactAsync(style).catch(() => {});
};

export default function EPuja() {
  const { deityId } = useLocalSearchParams<{ deityId: string }>();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const { lang, t, checkIn, streak, reminderPromptSeen, set } = useApp();
  const d = deityById(deityId) ?? deityById('ganesha')!;
  const [done, setDone] = useState<Set<Offering>>(new Set());
  const [result, setResult] = useState<{ first: boolean; count: number } | null>(null);

  // Animated values created once (lazy state keeps them stable across renders).
  const [petals] = useState(() => PETALS.map(() => new Animated.Value(0)));
  const [aarti] = useState(() => new Animated.Value(0));
  const [bell] = useState(() => new Animated.Value(0));
  const [bhog] = useState(() => new Animated.Value(0));
  const [glow] = useState(() => new Animated.Value(0));

  const offer = (k: Offering) => {
    haptic();
    if (k === 'flowers') {
      petals.forEach((v) => v.setValue(0));
      Animated.stagger(
        70,
        petals.map((v) => Animated.timing(v, { toValue: 1, duration: 1800, easing: Easing.in(Easing.quad), useNativeDriver: true })),
      ).start();
    } else if (k === 'aarti') {
      aarti.setValue(0);
      Animated.timing(aarti, { toValue: 3, duration: 4200, easing: Easing.linear, useNativeDriver: true }).start();
    } else if (k === 'bell') {
      bell.setValue(0);
      Animated.sequence(
        [1, -1, 0.8, -0.8, 0.5, -0.5, 0].map((x) => Animated.timing(bell, { toValue: x, duration: 110, useNativeDriver: true })),
      ).start();
      setTimeout(() => haptic(Haptics.ImpactFeedbackStyle.Heavy), 220);
    } else {
      bhog.setValue(0);
      Animated.timing(bhog, { toValue: 1, duration: 900, easing: Easing.out(Easing.back(1.5)), useNativeDriver: true }).start();
    }
    setDone((s) => new Set(s).add(k));
  };

  useEffect(() => {
    if (done.size === OFFERINGS.length && !result) {
      const r = checkIn();
      Animated.timing(glow, { toValue: 1, duration: 800, useNativeDriver: true }).start();
      const id = setTimeout(() => setResult(r.first ? r : { first: false, count: streak.count }), 1600);
      return () => clearTimeout(id);
    }
  }, [done, result, checkIn, glow, streak.count]);

  // Art fills the screen; the offerings panel overlays its lower part.
  const artH = height - 150;
  const level = diyaLevel(result?.count ?? streak.count);

  return (
    <View style={{ flex: 1, backgroundColor: C.night }}>
      <DeityArt deityId={d.id} width={width} height={height} radius={0} variant={1} style={StyleSheet.absoluteFill} />
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(255, 200, 80, 0.18)', opacity: glow }]} pointerEvents="none" />

      {/* Falling petals */}
      {petals.map((v, i) => (
        <Animated.Text
          key={i}
          style={{
            position: 'absolute',
            left: ((i * 73) % 100) * (width / 100) - 10,
            top: 0,
            fontSize: 26,
            opacity: v.interpolate({ inputRange: [0, 0.05, 0.85, 1], outputRange: [0, 1, 1, 0] }),
            transform: [
              { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [-40, artH * 0.9] }) },
              { rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${(i % 2 ? 1 : -1) * 240}deg`] }) },
            ],
          }}>
          {PETALS[i]}
        </Animated.Text>
      ))}

      {/* Aarti plate circling the deity */}
      <Animated.View
        pointerEvents="none"
        style={{
          position: 'absolute',
          left: width / 2 - 28,
          top: artH / 2 - 28,
          opacity: aarti.interpolate({ inputRange: [0, 0.05, 2.9, 3], outputRange: [0, 1, 1, 0] }),
          transform: [
            { rotate: aarti.interpolate({ inputRange: [0, 3], outputRange: ['0deg', '1080deg'] }) },
            { translateY: -Math.min(width, artH) * 0.32 },
            { rotate: aarti.interpolate({ inputRange: [0, 3], outputRange: ['0deg', '-1080deg'] }) },
          ],
        }}>
        <Txt size={44}>🪔</Txt>
      </Animated.View>

      {/* Bell */}
      <Animated.View
        pointerEvents="none"
        style={{
          position: 'absolute',
          right: 24,
          top: insets.top + 70,
          transform: [{ translateY: -20 }, { rotate: bell.interpolate({ inputRange: [-1, 1], outputRange: ['-25deg', '25deg'] }) }, { translateY: 20 }],
        }}>
        <Txt size={42}>🔔</Txt>
      </Animated.View>

      {/* Bhog thali */}
      <Animated.View
        pointerEvents="none"
        style={{
          position: 'absolute',
          left: width / 2 - 30,
          top: artH - 80,
          opacity: bhog,
          transform: [{ scale: bhog }],
        }}>
        <Txt size={48}>🍯</Txt>
      </Animated.View>

      <View style={[styles.top, { paddingTop: insets.top + 8 }]}>
        <IconBtn name="chevron-back" color="#fff" bg="rgba(0,0,0,0.3)" onPress={() => router.back()} label="back" />
        <View style={styles.titlePill}>
          <Txt size={15} weight="bold" color="#fff">
            {d.name[lang]}
          </Txt>
        </View>
        <View style={{ width: 40 }} />
      </View>

      <View style={[styles.panel, { paddingBottom: insets.bottom + 16 }]}>
        <Txt size={20} color={C.primaryDeep} center style={{ fontFamily: F.display }}>
          {d.mantra}
        </Txt>
        <Txt size={13} color={C.inkSoft} center>
          {done.size === OFFERINGS.length ? t('epujaDone') : `${t('epujaHint')} · ${done.size}/4`}
        </Txt>
        <Row style={{ justifyContent: 'space-between', marginTop: 14 }}>
          {OFFERINGS.map((o) => {
            const isDone = done.has(o.key);
            return (
              <Pressable key={o.key} onPress={() => offer(o.key)} style={styles.offer} accessibilityLabel={t(o.label)}>
                <View style={[styles.offerIcon, isDone && { backgroundColor: C.gold, borderColor: C.gold }]}>
                  <Icon name={o.icon} size={26} color={isDone ? '#fff' : C.primary} />
                </View>
                <Txt size={13} weight="medium">
                  {t(o.label)}
                </Txt>
              </Pressable>
            );
          })}
        </Row>
      </View>

      {result && (
        <View style={styles.overlay}>
          <View style={styles.result}>
            <View style={[styles.diya, { borderColor: level?.color ?? C.gold }]}>
              <Txt size={40}>🪔</Txt>
            </View>
            <Txt size={13} color={C.goldDeep} weight="bold" center style={{ marginTop: 8 }}>
              {t('streak')} · {lang === 'hi' ? `दिन ${result.count}` : `Day ${result.count}`}
            </Txt>
            <Txt size={20} weight="bold" color={C.primaryDeep} center style={{ marginTop: 4 }}>
              {result.count === 1 ? t('streakStarted') : t('streakContinued')}
            </Txt>
            {level ? (
              <Txt size={14} color={C.inkSoft} center>
                {level.name[lang]}
              </Txt>
            ) : null}
            {!reminderPromptSeen ? (
              <>
                <Txt size={15} center style={{ marginTop: 16 }}>
                  {t('dailyReminder')}
                </Txt>
                <Row style={{ marginTop: 12, alignSelf: 'stretch' }}>
                  <Button title={t('notNow')} variant="outline" style={{ flex: 1 }} onPress={() => set({ reminderPromptSeen: true })} />
                  <Button title={t('yes')} style={{ flex: 1 }} onPress={() => set({ reminderPromptSeen: true, morningReminder: true })} />
                </Row>
              </>
            ) : (
              <Button title={t('done')} style={{ marginTop: 16, alignSelf: 'stretch' }} onPress={() => router.back()} />
            )}
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  top: { position: 'absolute', left: 0, right: 0, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 12 },
  titlePill: { backgroundColor: 'rgba(0,0,0,0.35)', paddingHorizontal: 16, paddingVertical: 6, borderRadius: R.pill },
  panel: { position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: C.bg, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 20 },
  offer: { alignItems: 'center', gap: 6, width: '24%' },
  offerIcon: { width: 62, height: 62, borderRadius: 31, borderWidth: 2, borderColor: C.line, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  overlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(20,8,12,0.55)', justifyContent: 'center', padding: 24 },
  result: { backgroundColor: C.bg, borderRadius: R.lg, padding: 22, alignItems: 'center' },
  diya: { width: 84, height: 84, borderRadius: 42, borderWidth: 3, alignItems: 'center', justifyContent: 'center', backgroundColor: C.goldSoft },
});
