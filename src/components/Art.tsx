/**
 * Generated devotional art used until commissioned illustrations exist:
 * a deity-coloured gradient, a mandala drawn in SVG and the deity's initial.
 * Every image in the app goes through <DeityArt>, so swapping in real artwork
 * is a one-file change (add `image` to the deity and render it here).
 */
import { LinearGradient } from 'expo-linear-gradient';
import { memo } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, Path, RadialGradient, Stop } from 'react-native-svg';

import { deityById } from '@/data/deities';
import { F } from '@/theme';

import { Txt } from './ui';

function petalPath(r1: number, r2: number, width: number) {
  // A single petal pointing up from radius r1 to r2, centred on x = 0.
  return `M 0 ${-r1} C ${width} ${-(r1 + r2) / 2}, ${width * 0.6} ${-r2}, 0 ${-r2} C ${-width * 0.6} ${-r2}, ${-width} ${-(r1 + r2) / 2}, 0 ${-r1} Z`;
}

export const Mandala = memo(function Mandala({ size, color = '#fff', opacity = 0.28, rings = 3 }: { size: number; color?: string; opacity?: number; rings?: number }) {
  const c = size / 2;
  const layers = Array.from({ length: rings }, (_, i) => i);
  return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <G opacity={opacity} transform={`translate(${c} ${c})`}>
        {layers.map((i) => {
          const count = 8 + i * 4;
          const r1 = c * (0.18 + i * 0.22);
          const r2 = c * (0.38 + i * 0.22);
          return (
            <G key={i}>
              {Array.from({ length: count }, (_, k) => (
                <Path
                  key={k}
                  d={petalPath(r1, r2, (r2 - r1) * 0.45)}
                  fill="none"
                  stroke={color}
                  strokeWidth={1.2}
                  transform={`rotate(${(360 / count) * k + (i % 2 ? 180 / count : 0)})`}
                />
              ))}
              <Circle r={r2 + 2} fill="none" stroke={color} strokeWidth={0.8} />
            </G>
          );
        })}
        <Circle r={c * 0.12} fill="none" stroke={color} strokeWidth={1.5} />
      </G>
    </Svg>
  );
});

type ArtProps = {
  deityId: string;
  size?: number;
  width?: number;
  height?: number;
  radius?: number;
  style?: StyleProp<ViewStyle>;
  /** Show the deity initial in the centre. */
  glyph?: boolean;
  variant?: number;
};

export function DeityArt({ deityId, size = 96, width, height, radius = 18, style, glyph = true, variant = 0 }: ArtProps) {
  const d = deityById(deityId);
  const w = width ?? size;
  const h = height ?? size;
  const colors = d?.colors ?? ['#E3A72F', '#8C1D2F'];
  const m = Math.max(w, h) * (1.1 + (variant % 3) * 0.25);
  const angle = (variant * 47) % 360;
  const dark = colors[0] === '#E9E4D4';
  return (
    <View style={[{ width: w, height: h, borderRadius: radius, overflow: 'hidden' }, style]}>
      <LinearGradient
        colors={variant % 2 ? [colors[1], colors[0]] : colors}
        start={{ x: Math.cos((angle * Math.PI) / 180) * 0.5 + 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>
        <Mandala size={m} color={dark ? '#6B5B3E' : '#FFF6DA'} rings={variant % 2 ? 4 : 3} />
      </View>
      {glyph && d ? (
        <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>
          <Txt
            weight="display"
            color={dark ? '#4A3B22' : '#FFF6DA'}
            style={{ fontFamily: F.display, fontSize: Math.min(w, h) * 0.34, lineHeight: Math.min(w, h) * 0.5, textShadowColor: 'rgba(0,0,0,0.25)', textShadowRadius: 8 }}>
            {d.glyph}
          </Txt>
        </View>
      ) : null}
    </View>
  );
}

/** Meditation cover: night gradient, a soft glow and a seated silhouette. */
export const MeditationArt = memo(function MeditationArt({
  colors,
  width,
  height,
  radius = 18,
  style,
}: {
  colors: readonly [string, string, string];
  width: number;
  height: number;
  radius?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const s = Math.min(width, height);
  const cx = width / 2;
  const base = height * 0.86;
  const u = s / 100; // silhouette unit
  return (
    <View style={[{ width, height, borderRadius: radius, overflow: 'hidden' }, style]}>
      <LinearGradient colors={colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
      <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
        <Defs>
          <RadialGradient id="glow" cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor="#FFD9A0" stopOpacity="0.75" />
            <Stop offset="0.5" stopColor="#FF9E6B" stopOpacity="0.25" />
            <Stop offset="1" stopColor="#FF9E6B" stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Circle cx={cx} cy={base - 40 * u} r={46 * u} fill="url(#glow)" />
        <G fill="#C9D3FF" fillOpacity={0.55}>
          <Circle cx={cx} cy={base - 62 * u} r={8 * u} />
          <Path d={`M ${cx - 9 * u} ${base - 52 * u} Q ${cx} ${base - 56 * u} ${cx + 9 * u} ${base - 52 * u} L ${cx + 14 * u} ${base - 22 * u} L ${cx - 14 * u} ${base - 22 * u} Z`} />
          <Ellipse cx={cx} cy={base - 14 * u} rx={30 * u} ry={9 * u} />
          <Path d={`M ${cx - 12 * u} ${base - 44 * u} Q ${cx - 26 * u} ${base - 30 * u} ${cx - 20 * u} ${base - 18 * u}`} stroke="#C9D3FF" strokeOpacity={0.55} strokeWidth={4 * u} fill="none" strokeLinecap="round" />
          <Path d={`M ${cx + 12 * u} ${base - 44 * u} Q ${cx + 26 * u} ${base - 30 * u} ${cx + 20 * u} ${base - 18 * u}`} stroke="#C9D3FF" strokeOpacity={0.55} strokeWidth={4 * u} fill="none" strokeLinecap="round" />
        </G>
      </Svg>
    </View>
  );
});
