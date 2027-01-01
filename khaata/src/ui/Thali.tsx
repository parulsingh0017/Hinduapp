import { useId } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, RadialGradient, Stop } from 'react-native-svg';
import { FLAVOURS, FLAVOUR_WORD } from '../engine/flavours';
import type { Flavour } from '../engine/types';
import { FLAVOUR_COLOUR, useTheme } from './theme';

/**
 * The app's one picture. Each bowl is a flavour and its size is how strong that
 * flavour is, so the plate reads at a glance: a big red bowl is a spicy meal.
 */
export function Thali({ flavour, size }: { flavour: Flavour | null; size: number }) {
  const t = useTheme();
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const shown = flavour ? FLAVOURS.filter((k) => flavour[k] >= 0.25) : [];
  const biggest = [...shown].sort((a, b) => flavour![b] - flavour![a]);
  // The strongest sits in the middle of the plate, the rest around it.
  const [mid, ...rest] = biggest;
  const bowls = [
    ...(mid ? [{ k: mid, x: 50, y: 50, r: 9 + 8 * flavour![mid] }] : []),
    ...rest.map((k, i) => {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / rest.length;
      return { k, x: 50 + 27.5 * Math.cos(a), y: 50 + 27.5 * Math.sin(a), r: 4.5 + 7 * flavour![k] };
    }),
  ];
  const label = shown.length ? `Estimated flavour: ${biggest.map((k) => FLAVOUR_WORD[k]).join(', ')}` : 'Flavour not known';
  const [hi, mids, lo] = t.dark ? ['#8D9592', '#5E6663', '#3B413F'] : ['#FFFFFF', '#CBD1CE', '#9DA5A2'];
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={label} style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <Defs>
          <LinearGradient id={`${id}rim`} x1="0.1" y1="0" x2="0.9" y2="1">
            <Stop offset="0" stopColor={hi} />
            <Stop offset="0.5" stopColor={mids} />
            <Stop offset="1" stopColor={lo} />
          </LinearGradient>
          <LinearGradient id={`${id}bed`} x1="0.9" y1="1" x2="0.1" y2="0">
            <Stop offset="0" stopColor={t.dark ? '#6A7370' : '#F4F6F5'} />
            <Stop offset="1" stopColor={t.dark ? '#464D4A' : '#C4CAC7'} />
          </LinearGradient>
          {shown.map((k) => (
            <RadialGradient key={k} id={id + k} cx="0.4" cy="0.35" r="0.75">
              <Stop offset="0" stopColor={FLAVOUR_COLOUR[k][0]} />
              <Stop offset="1" stopColor={FLAVOUR_COLOUR[k][1]} />
            </RadialGradient>
          ))}
        </Defs>
        <Circle cx={50} cy={51} r={48.5} fill="#000" opacity={t.dark ? 0.35 : 0.1} />
        <Circle cx={50} cy={50} r={48} fill={`url(#${id}rim)`} />
        <Circle cx={50} cy={50} r={44} fill={`url(#${id}bed)`} />
        <Circle cx={50} cy={50} r={44} fill="none" stroke={lo} strokeWidth={0.6} opacity={0.7} />
        {bowls.map((b) => (
          <G key={b.k}>
            <Circle cx={b.x + 0.6} cy={b.y + 1} r={b.r + 1.9} fill="#000" opacity={0.16} />
            <Circle cx={b.x} cy={b.y} r={b.r + 1.7} fill={`url(#${id}rim)`} />
            <Circle cx={b.x} cy={b.y} r={b.r} fill={`url(#${id}${b.k})`} />
            <Ellipse cx={b.x - b.r * 0.28} cy={b.y - b.r * 0.42} rx={b.r * 0.38} ry={b.r * 0.16} fill="#fff" opacity={0.28} />
          </G>
        ))}
      </Svg>
    </View>
  );
}
