import { Image } from 'expo-image';
import { useId, type ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { photoById } from '../data/photos';

/** Decorative: the words on top carry the meaning, so screen readers skip it. */
export const Photo = ({ src, style }: { src: number; style?: StyleProp<ViewStyle> }) => (
  <View pointerEvents="none" aria-hidden importantForAccessibility="no-hide-descendants" accessibilityElementsHidden style={[{ overflow: 'hidden', backgroundColor: '#2A2D2B' }, style]}>
    <Image source={src} contentFit="cover" transition={120} style={StyleSheet.absoluteFill} />
  </View>
);
/** Darkens the lower part of a photo so white text on it always reads. */
export function Shade({ from = 0.35, to = 0.94 }: { from?: number; to?: number }) {
  const id = `shade${useId().replace(/\W/g, '')}`;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width="100%" height="100%" preserveAspectRatio="none">
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <Stop offset={from} stopColor="#0C0E0D" stopOpacity={0} />
            <Stop offset={from + (1 - from) * 0.42} stopColor="#0C0E0D" stopOpacity={0.74} />
            <Stop offset={1} stopColor="#0C0E0D" stopOpacity={to} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}
export const ON_PHOTO = { text: '#FFFFFF', soft: '#DCE2DF' } as const;
export const PhotoTile = ({ photo, style, children, from }: { photo: string | number; style?: StyleProp<ViewStyle>; children: ReactNode; from?: number }) => (
  <View style={[{ borderRadius: 16, overflow: 'hidden', justifyContent: 'flex-end' }, style]}>
    <Photo src={typeof photo === 'string' ? photoById(photo).src : photo} style={StyleSheet.absoluteFill} />
    <Shade from={from ?? 0.1} />
    {children}
  </View>
);
