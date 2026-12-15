/**
 * Ritual objects drawn as lit brass, not line icons: layered gradients, a real
 * flickering flame and soft glow. Used both full-size in the mandir and small in the tray.
 * These are stand-ins until photographed objects arrive (brief §10.3); the API stays the same.
 */
import { memo, useEffect } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

/** A teardrop flame with an inner core; flickers on its own. */
export function Flame({ size = 40, lit = true, style }: { size?: number; lit?: boolean; style?: StyleProp<ViewStyle> }) {
  const flick = useSharedValue(1);
  const sway = useSharedValue(0);
  const on = useSharedValue(lit ? 1 : 0);

  useEffect(() => {
    flick.set(withRepeat(withSequence(withTiming(1.08, { duration: 140 }), withTiming(0.95, { duration: 190 }), withTiming(1.03, { duration: 120 }), withTiming(0.98, { duration: 230 })), -1, true));
    sway.set(withRepeat(withSequence(withTiming(-3, { duration: 420, easing: Easing.inOut(Easing.sin) }), withTiming(2.5, { duration: 520, easing: Easing.inOut(Easing.sin) })), -1, true));
  }, [flick, sway]);

  useEffect(() => {
    on.set(withTiming(lit ? 1 : 0, { duration: lit ? 600 : 900, easing: Easing.out(Easing.cubic) }));
  }, [lit, on]);

  const a = useAnimatedStyle(() => ({
    opacity: on.get(),
    transform: [{ translateY: size * 0.5 }, { scaleY: flick.get() * (0.3 + 0.7 * on.get()) }, { scaleX: 2 - flick.get() }, { rotate: `${sway.get()}deg` }, { translateY: -size * 0.5 }],
  }));
  const glow = useAnimatedStyle(() => ({ opacity: on.get() * (0.55 + (flick.get() - 0.95) * 2), transform: [{ scale: 0.9 + flick.get() * 0.15 }] }));

  const w = size * 0.6;
  return (
    <View pointerEvents="none" style={[{ width: size * 3, height: size * 2.4, alignItems: 'center', justifyContent: 'flex-end' }, style]}>
      <Animated.View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }, glow]}>
        <Svg width={size * 3} height={size * 3}>
          <Defs>
            <RadialGradient id="g" cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor="#FFD27A" stopOpacity="0.85" />
              <Stop offset="0.35" stopColor="#FF9A2E" stopOpacity="0.35" />
              <Stop offset="1" stopColor="#FF6A00" stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Circle cx={size * 1.5} cy={size * 1.5} r={size * 1.5} fill="url(#g)" />
        </Svg>
      </Animated.View>
      <Animated.View style={[{ width: w, height: size }, a]}>
        <Svg width={w} height={size} viewBox="0 0 30 50">
          <Defs>
            <RadialGradient id="f" cx="50%" cy="75%" r="65%">
              <Stop offset="0" stopColor="#FFFBEA" />
              <Stop offset="0.3" stopColor="#FFE07A" />
              <Stop offset="0.7" stopColor="#FF9B26" />
              <Stop offset="1" stopColor="#E0480E" stopOpacity="0.85" />
            </RadialGradient>
          </Defs>
          <Path d="M15 1 C 22 16, 29 26, 27 36 C 25 45, 19 49, 15 49 C 11 49, 5 45, 3 36 C 1 26, 8 16, 15 1 Z" fill="url(#f)" />
          <Ellipse cx="15" cy="39" rx="4.5" ry="7" fill="#3A6FD8" opacity="0.55" />
          <Ellipse cx="15" cy="34" rx="4" ry="8" fill="#FFFDF2" opacity="0.9" />
        </Svg>
      </Animated.View>
    </View>
  );
}

const METAL: Record<string, [string, string, string, string, string, string]> = {
  // light, mid, dark, deep, rim highlight, rim mid
  clay: ['#D9925A', '#A85A2A', '#6E3416', '#3A1A08', '#E8A878', '#9A4E22'],
  brass: ['#F7D58A', '#D49B3A', '#8E5A17', '#4A2A08', '#FFE7AE', '#C88E2E'],
  silver: ['#F2F2F0', '#BFC3C6', '#7E8488', '#3E4346', '#FFFFFF', '#A9AEB2'],
  gold: ['#FFE9A0', '#F2B92E', '#B07A0E', '#5A3A02', '#FFF6C8', '#E2A41C'],
};

/** Oil lamp (deepam) with a flame that lights and dims. Its metal shows how long it has been lit. */
export const Diya = memo(function Diya({ size = 120, lit, tone = 'brass', style }: { size?: number; lit: boolean; tone?: 'clay' | 'brass' | 'silver' | 'gold'; style?: StyleProp<ViewStyle> }) {
  const h = size * 0.55;
  const [c1, c2, c3, c4, r1, r2] = METAL[tone];
  return (
    <View pointerEvents="none" style={[{ width: size, alignItems: 'center' }, style]}>
      <Flame size={size * 0.34} lit={lit} style={{ marginBottom: -size * 0.1 }} />
      <Svg width={size} height={h} viewBox="0 0 200 110">
        <Defs>
          <LinearGradient id={`brass-${tone}`} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={c1} />
            <Stop offset="0.35" stopColor={c2} />
            <Stop offset="0.75" stopColor={c3} />
            <Stop offset="1" stopColor={c4} />
          </LinearGradient>
          <LinearGradient id={`rim-${tone}`} x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor={c3} />
            <Stop offset="0.3" stopColor={r1} />
            <Stop offset="0.6" stopColor={r2} />
            <Stop offset="1" stopColor={c3} />
          </LinearGradient>
          <RadialGradient id="ghee" cx="50%" cy="40%" r="60%">
            <Stop offset="0" stopColor="#FFE9A8" />
            <Stop offset="1" stopColor="#B8862E" />
          </RadialGradient>
        </Defs>
        {/* bowl with spout to the front-right */}
        <Path d="M18 30 Q 100 52 182 30 Q 178 70 140 82 Q 100 92 60 82 Q 22 70 18 30 Z" fill={`url(#brass-${tone})`} />
        <Path d="M150 30 Q 178 22 196 16 Q 186 34 160 44 Z" fill={`url(#brass-${tone})`} />
        <Ellipse cx="100" cy="30" rx="82" ry="12" fill={`url(#rim-${tone})`} />
        <Ellipse cx="100" cy="31" rx="72" ry="8" fill="url(#ghee)" />
        {/* wick */}
        <Path d="M96 30 Q 100 18 104 30 Z" fill="#F4E9D2" />
        {/* stem and base */}
        <Path d="M84 84 L 116 84 L 112 96 L 88 96 Z" fill={`url(#brass-${tone})`} />
        <Ellipse cx="100" cy="100" rx="40" ry="8" fill={`url(#rim-${tone})`} />
        <Path d="M30 46 Q 100 66 170 46" stroke="#FFF1C9" strokeOpacity="0.35" strokeWidth="3" fill="none" />
      </Svg>
    </View>
  );
});

/** Small brass diya for the tray (no animation cost). */
export const DiyaMini = memo(function DiyaMini({ size = 34, lit = true }: { size?: number; lit?: boolean }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40">
      <Defs>
        <LinearGradient id="b" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#F7D58A" />
          <Stop offset="0.6" stopColor="#B87B22" />
          <Stop offset="1" stopColor="#5A3208" />
        </LinearGradient>
        <RadialGradient id="fl" cx="50%" cy="70%" r="60%">
          <Stop offset="0" stopColor="#FFF8D6" />
          <Stop offset="0.5" stopColor="#FFB23E" />
          <Stop offset="1" stopColor="#E85A10" />
        </RadialGradient>
      </Defs>
      {lit && <Path d="M20 4 C 24 11, 26 15, 24.5 19 C 23 22, 17 22, 15.5 19 C 14 15, 16 11, 20 4 Z" fill="url(#fl)" />}
      <Path d="M5 22 Q 20 27 35 22 Q 34 32 20 34 Q 6 32 5 22 Z" fill="url(#b)" />
      <Ellipse cx="20" cy="22" rx="15" ry="3" fill="#E9C27A" />
    </Svg>
  );
});

/** Marigold head: rings of petals, warm centre. */
export const Marigold = memo(function Marigold({ size = 34, hue = 'orange' }: { size?: number; hue?: 'orange' | 'yellow' }) {
  const [a, b, c] = hue === 'orange' ? ['#FFB13B', '#F07A12', '#B9480A'] : ['#FFE27A', '#F5B820', '#C07D0B'];
  const rings = [
    { r: 15, n: 14, w: 6 },
    { r: 11, n: 11, w: 5.5 },
    { r: 7, n: 8, w: 5 },
  ];
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40">
      <Defs>
        <RadialGradient id={`m${hue}`} cx="50%" cy="45%" r="55%">
          <Stop offset="0" stopColor={a} />
          <Stop offset="0.7" stopColor={b} />
          <Stop offset="1" stopColor={c} />
        </RadialGradient>
      </Defs>
      <G transform="translate(20 20)">
        {rings.map((ring, ri) =>
          Array.from({ length: ring.n }, (_, k) => {
            const ang = (360 / ring.n) * k + ri * 13;
            return <Ellipse key={`${ri}-${k}`} cx={0} cy={-ring.r * 0.62} rx={ring.w * 0.5} ry={ring.r * 0.45} fill={`url(#m${hue})`} stroke={c} strokeOpacity={0.35} strokeWidth={0.5} transform={`rotate(${ang})`} />;
          }),
        )}
        <Circle r={3} fill={c} />
      </G>
    </Svg>
  );
});

/** Brass temple bell, clapper visible. */
export const Bell = memo(function Bell({ size = 60 }: { size?: number }) {
  return (
    <Svg width={size} height={size * 1.25} viewBox="0 0 80 100">
      <Defs>
        <LinearGradient id="bell" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#6B3E0C" />
          <Stop offset="0.28" stopColor="#F9DE9C" />
          <Stop offset="0.55" stopColor="#C88E2E" />
          <Stop offset="1" stopColor="#5A3208" />
        </LinearGradient>
      </Defs>
      <Rect x="37" y="0" width="6" height="14" rx="2" fill="#8E5A17" />
      <Circle cx="40" cy="16" r="6" fill="url(#bell)" />
      <Path d="M40 18 C 22 18, 18 34, 18 52 C 18 66, 14 74, 8 80 L 72 80 C 66 74, 62 66, 62 52 C 62 34, 58 18, 40 18 Z" fill="url(#bell)" />
      <Ellipse cx="40" cy="80" rx="32" ry="5" fill="#4A2A08" />
      <Path d="M10 78 Q 40 86 70 78" stroke="#FFE7AE" strokeOpacity="0.6" strokeWidth="2" fill="none" />
      <Circle cx="40" cy="90" r="6" fill="url(#bell)" />
    </Svg>
  );
});

/** Aarti plate: brass thali with a camphor flame and a few flowers. */
export function Thali({ size = 110, lit = true }: { size?: number; lit?: boolean }) {
  return (
    <View pointerEvents="none" style={{ width: size, height: size * 0.95, alignItems: 'center', justifyContent: 'flex-end' }}>
      <Flame size={size * 0.28} lit={lit} style={{ position: 'absolute', top: -size * 0.02 }} />
      <Svg width={size} height={size * 0.55} viewBox="0 0 120 66">
        <Defs>
          <RadialGradient id="plate" cx="45%" cy="40%" r="60%">
            <Stop offset="0" stopColor="#FFE7AE" />
            <Stop offset="0.55" stopColor="#D49B3A" />
            <Stop offset="1" stopColor="#7A4A12" />
          </RadialGradient>
        </Defs>
        <Ellipse cx="60" cy="40" rx="58" ry="22" fill="#5A3208" />
        <Ellipse cx="60" cy="37" rx="56" ry="20" fill="url(#plate)" />
        <Ellipse cx="60" cy="37" rx="44" ry="14" fill="none" stroke="#8E5A17" strokeOpacity="0.5" />
        <Circle cx="26" cy="38" r="6" fill="#F07A12" />
        <Circle cx="94" cy="38" r="6" fill="#F5B820" />
        <Circle cx="40" cy="48" r="4" fill="#C8102E" />
        <Circle cx="82" cy="48" r="4" fill="#E23A5A" />
        <Ellipse cx="60" cy="34" rx="10" ry="4" fill="#F4E9D2" />
      </Svg>
    </View>
  );
}

/** Garland (toran) swag across the top of the sanctum. */
export const Garland = memo(function Garland({ width, sag = 60, count = 22 }: { width: number; sag?: number; count?: number }) {
  const pts = Array.from({ length: count }, (_, i) => {
    const t = i / (count - 1);
    return { x: t * width, y: 4 + Math.sin(Math.PI * t) * sag, hue: (i % 3 === 1 ? 'yellow' : 'orange') as 'orange' | 'yellow' };
  });
  const s = Math.max(26, (width / count) * 1.5);
  return (
    <View pointerEvents="none" style={{ width, height: sag + s + 10 }}>
      {pts.map((p, i) => (
        <View key={i} style={{ position: 'absolute', left: p.x - s / 2, top: p.y }}>
          <Marigold size={s} hue={p.hue} />
        </View>
      ))}
      {/* mango leaves hanging between flowers */}
      <Svg width={width} height={sag + s + 10} style={StyleSheet.absoluteFill}>
        {pts
          .filter((_, i) => i % 3 === 0 && i > 0 && i < count - 1)
          .map((p, i) => (
            <Path key={i} d={`M ${p.x} ${p.y + s * 0.7} q 6 14 0 30 q -6 -16 0 -30 Z`} fill="#2F6B2A" stroke="#1C4419" strokeWidth={0.8} />
          ))}
      </Svg>
    </View>
  );
});
