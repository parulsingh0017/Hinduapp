import { memo, useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import Svg, { Defs, Path, RadialGradient, Stop } from 'react-native-svg';

export type PetalSpec = { id: number; x: number; endY: number; delay: number; rot: number; drift: number; kind: 0 | 1 | 2 };

const COLORS: [string, string][] = [
  ['#FFB13B', '#E8650C'], // marigold
  ['#FFE07A', '#E9A80F'], // yellow marigold
  ['#E8435E', '#9E0F2A'], // rose
];

const PetalShape = memo(function PetalShape({ kind }: { kind: 0 | 1 | 2 }) {
  const [a, b] = COLORS[kind];
  return (
    <Svg width={18} height={22} viewBox="0 0 18 22">
      <Defs>
        <RadialGradient id={`p${kind}`} cx="40%" cy="35%" r="70%">
          <Stop offset="0" stopColor={a} />
          <Stop offset="1" stopColor={b} />
        </RadialGradient>
      </Defs>
      <Path d={kind === 2 ? 'M9 1 C 17 5, 17 15, 9 21 C 1 15, 1 5, 9 1 Z' : 'M9 1 C 14 4, 17 10, 14 17 C 12 21, 6 21, 4 17 C 1 10, 4 4, 9 1 Z'} fill={`url(#p${kind})`} />
      <Path d="M9 3 L 9 18" stroke={b} strokeOpacity={0.4} strokeWidth={0.7} />
    </Svg>
  );
});

function Petal({ p }: { p: PetalSpec }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.set(withDelay(p.delay, withTiming(1, { duration: 1700 + (p.id % 5) * 160, easing: Easing.out(Easing.quad) })));
  }, [p, t]);
  const style = useAnimatedStyle(() => {
    const v = t.get();
    return {
      opacity: v === 0 ? 0 : 1,
      transform: [
        { translateX: p.x + Math.sin(v * Math.PI * 2.2) * p.drift * (1 - v) },
        { translateY: -40 + (p.endY + 40) * v },
        { rotate: `${p.rot * v}deg` },
        { scaleY: 0.75 + 0.25 * Math.abs(Math.cos(v * 6)) },
      ],
    };
  });
  return (
    <Animated.View style={[styles.petal, style]}>
      <PetalShape kind={p.kind} />
    </Animated.View>
  );
}

/** Petals that fall from above and settle at the deity's feet, and stay there. */
export function PetalLayer({ petals }: { petals: PetalSpec[] }) {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {petals.map((p) => (
        <Petal key={p.id} p={p} />
      ))}
    </View>
  );
}

let nextId = 1;
export function makeShower(width: number, floorY: number, n = 14): PetalSpec[] {
  return Array.from({ length: n }, (_, i) => ({
    id: nextId++,
    x: width * (0.2 + Math.random() * 0.6) - 9,
    endY: floorY + (Math.random() - 0.5) * 50,
    delay: i * 70 + Math.random() * 120,
    rot: (Math.random() - 0.5) * 540,
    drift: 14 + Math.random() * 24,
    kind: (Math.random() < 0.25 ? 2 : Math.random() < 0.5 ? 1 : 0) as 0 | 1 | 2,
  }));
}

const styles = StyleSheet.create({ petal: { position: 'absolute', left: 0, top: 0 } });
