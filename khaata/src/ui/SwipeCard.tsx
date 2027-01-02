import { useImperativeHandle, useState, type ReactNode, type Ref } from 'react';
import { Animated, PanResponder, Platform, Pressable, StyleSheet, useWindowDimensions, View, type ViewStyle } from 'react-native';
import { T } from './kit';
import { radius, useTheme } from './theme';

export type Direction = 'left' | 'right' | 'up';
export type SwipeHandle = { swipe: (d: Direction) => void };
const THRESHOLD = 90;
const FAST = 0.6;
/** Dark enough for white words on any photo. */
export const STAMP: Record<Direction, string> = { right: '#1B6540', left: '#A3321F', up: '#1F5C9C' };

/**
 * One card that follows the finger. The buttons below a deck call the same
 * swipe(), so everything works without the gesture too.
 */
export function SwipeCard({ children, labels, onSwipe, onTap, ref }: { children: ReactNode; labels: Partial<Record<Direction, string>>; onSwipe: (d: Direction) => void; onTap?: () => void; ref?: Ref<SwipeHandle> }) {
  const t = useTheme();
  const { width, height } = useWindowDimensions();
  const [pos] = useState(() => new Animated.ValueXY());
  const [leaving, setLeaving] = useState(false);

  const fly = (d: Direction, dy = 0) => {
    if (leaving || !labels[d]) return;
    setLeaving(true);
    const to = d === 'up' ? { x: 0, y: -height } : { x: (d === 'right' ? 1.3 : -1.3) * width, y: dy };
    Animated.timing(pos, { toValue: to, duration: 190, useNativeDriver: Platform.OS !== 'web' }).start(() => onSwipe(d));
  };
  const settle = () => Animated.timing(pos, { toValue: { x: 0, y: 0 }, duration: 160, useNativeDriver: Platform.OS !== 'web' }).start();
  useImperativeHandle(ref, () => ({ swipe: fly }));

  const pan = PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) => !leaving && (Math.abs(g.dx) > 8 || g.dy < -8),
    onPanResponderMove: (_, g) => pos.setValue({ x: g.dx, y: Math.min(24, g.dy) }),
    onPanResponderTerminationRequest: () => false,
    onPanResponderRelease: (_, g) => {
      const up = g.dy < -THRESHOLD || (g.vy < -FAST && g.dy < -30);
      const side = Math.abs(g.dx) > THRESHOLD || (Math.abs(g.vx) > FAST && Math.abs(g.dx) > 30);
      const d: Direction | null = up && Math.abs(g.dy) > Math.abs(g.dx) ? 'up' : side ? (g.dx > 0 ? 'right' : 'left') : null;
      if (d && labels[d]) fly(d, g.dy);
      else settle();
    },
    onPanResponderTerminate: settle,
  });
  const stamp = (d: Direction, style: ViewStyle, opacity: Animated.AnimatedInterpolation<number>) =>
    labels[d] ? (
      <Animated.View pointerEvents="none" style={[styles.stamp, { backgroundColor: STAMP[d], opacity }, style]}>
        <T s="title" w="semi" style={{ color: '#FFFFFF' }}>{labels[d]}</T>
      </Animated.View>
    ) : null;
  return (
    <Animated.View {...pan.panHandlers} style={[styles.fill, styles.noSelect, { transform: [{ translateX: pos.x }, { translateY: pos.y }, { rotate: pos.x.interpolate({ inputRange: [-300, 300], outputRange: ['-9deg', '9deg'] }) }] }]}>
      <View style={[styles.card, { backgroundColor: t.card, borderColor: t.line }]}>{onTap ? <Pressable accessibilityRole="button" accessibilityLabel="Open details" onPress={onTap} style={{ flex: 1 }}>{children}</Pressable> : children}</View>
      {stamp('right', { left: 20, transform: [{ rotate: '-10deg' }] }, pos.x.interpolate({ inputRange: [20, THRESHOLD], outputRange: [0, 1], extrapolate: 'clamp' }))}
      {stamp('left', { right: 20, transform: [{ rotate: '10deg' }] }, pos.x.interpolate({ inputRange: [-THRESHOLD, -20], outputRange: [1, 0], extrapolate: 'clamp' }))}
      {stamp('up', { alignSelf: 'center', bottom: 200, top: undefined }, pos.y.interpolate({ inputRange: [-THRESHOLD, -20], outputRange: [1, 0], extrapolate: 'clamp' }))}
    </Animated.View>
  );
}
/** The card waiting underneath. */
export const UnderCard = ({ children }: { children: ReactNode }) => {
  const t = useTheme();
  return (
    <View aria-hidden importantForAccessibility="no-hide-descendants" accessibilityElementsHidden pointerEvents="none" style={[styles.fill, { transform: [{ scale: 0.96 }, { translateY: 12 }] }]}>
      <View style={[styles.card, { backgroundColor: t.card, borderColor: t.line }]}>{children}</View>
    </View>
  );
};
const styles = StyleSheet.create({
  fill: StyleSheet.absoluteFill as ViewStyle,
  // The browser would otherwise select text or scroll the page while dragging.
  noSelect: Platform.select({ web: { userSelect: 'none', touchAction: 'none', cursor: 'grab' } as unknown as ViewStyle, default: {} }),
  card: { flex: 1, borderRadius: 20, borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden' },
  stamp: { position: 'absolute', top: 28, paddingHorizontal: 16, paddingVertical: 8, borderRadius: radius.control },
});
