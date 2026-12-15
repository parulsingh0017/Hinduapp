import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';

import { Chip, IconBtn, Row, Txt } from '@/components/ui';
import { JAPA_MANTRAS } from '@/data/japa';
import { useApp } from '@/lib/store';
import { C, F } from '@/theme';

const BEADS = 108;

export default function Japa() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { t, lang, japa, update, checkIn } = useApp();
  const [count, setCount] = useState(0);
  const [flash, setFlash] = useState(false);
  const mantra = JAPA_MANTRAS.find((m) => m.id === japa.mantraId) ?? JAPA_MANTRAS[0];

  const size = Math.min(width - 48, 340);
  const r = size / 2 - 14;
  const inMala = count % BEADS;
  const malas = Math.floor(count / BEADS);

  const tap = () => {
    const next = count + 1;
    setCount(next);
    const complete = next % BEADS === 0;
    update((s) => ({ japa: { ...s.japa, total: s.japa.total + 1, malas: s.japa.malas + (complete ? 1 : 0) } }));
    if (Platform.OS !== 'web') {
      if (complete) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      else Haptics.selectionAsync().catch(() => {});
    }
    if (complete) {
      setFlash(true);
      setTimeout(() => setFlash(false), 2200);
      checkIn();
    }
  };

  return (
    <LinearGradient colors={[C.primaryDeep, '#3A0A14']} style={{ flex: 1 }}>
      <Row style={{ paddingTop: insets.top + 8, paddingHorizontal: 8, justifyContent: 'space-between' }}>
        <IconBtn name="chevron-back" color="#fff" onPress={() => router.back()} label="back" />
        <Txt size={18} weight="bold" color="#fff">
          {t('japa')}
        </Txt>
        <IconBtn name="refresh" color="rgba(255,255,255,0.8)" onPress={() => setCount(0)} label={t('reset')} />
      </Row>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }} contentContainerStyle={{ gap: 8, paddingHorizontal: 16, paddingVertical: 8 }}>
        {JAPA_MANTRAS.map((m) => (
          <Chip key={m.id} label={m.name[lang]} active={m.id === mantra.id} onPress={() => (setCount(0), update((s) => ({ japa: { ...s.japa, mantraId: m.id } })))} />
        ))}
      </ScrollView>

      <Pressable onPress={tap} style={styles.tapArea} accessibilityRole="button" accessibilityLabel={t('tapToCount')}>
        <Txt size={mantra.text.length > 30 ? 18 : 26} color="#FFE7B0" center style={{ fontFamily: F.display, lineHeight: mantra.text.length > 30 ? 30 : 42, paddingHorizontal: 24 }}>
          {mantra.text}
        </Txt>

        <View style={{ width: size, height: size, marginTop: 20, alignItems: 'center', justifyContent: 'center' }}>
          <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
            {Array.from({ length: BEADS }, (_, i) => {
              const a = (i / BEADS) * Math.PI * 2 - Math.PI / 2;
              const done = i < inMala || (inMala === 0 && count > 0 && flash);
              return <Circle key={i} cx={size / 2 + r * Math.cos(a)} cy={size / 2 + r * Math.sin(a)} r={i === 0 ? 7 : 4.2} fill={done ? C.gold : i === 0 ? '#E8781E' : 'rgba(255,255,255,0.22)'} />;
            })}
          </Svg>
          <Txt size={72} weight="bold" color="#fff" style={{ lineHeight: 84 }}>
            {inMala === 0 && count > 0 ? BEADS : inMala}
          </Txt>
          <Txt size={14} color="rgba(255,255,255,0.7)">
            {flash ? t('malaComplete') : `/ ${BEADS}`}
          </Txt>
        </View>

        <Txt size={13} color="rgba(255,255,255,0.6)" style={{ marginTop: 16 }}>
          {t('tapToCount')}
        </Txt>
      </Pressable>

      <Row style={[styles.stats, { paddingBottom: insets.bottom + 18 }]}>
        <Stat value={String(malas)} label={t('malas')} />
        <Stat value={String(japa.malas)} label={`${t('lifetime')} · ${t('malas')}`} />
        <Stat value={japa.total.toLocaleString('en-IN')} label={t('lifetime')} />
      </Row>
    </LinearGradient>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View style={{ flex: 1, alignItems: 'center' }}>
      <Txt size={22} weight="bold" color="#fff">
        {value}
      </Txt>
      <Txt size={12} color="rgba(255,255,255,0.65)" center>
        {label}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  tapArea: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  stats: { paddingHorizontal: 16, paddingTop: 14, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.12)' },
});
