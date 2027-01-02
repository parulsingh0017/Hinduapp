import { View } from 'react-native';
import { T } from './kit';
import { useTheme } from './theme';

// Muted pairs, so a person is recognisable at a glance without shouting over the food.
const PAIRS = [['#DDE8D3', '#33501B'], ['#F2DEC9', '#6B3D12'], ['#D6E3F1', '#1E4770'], ['#F0D9DC', '#73273A'], ['#E3DDF0', '#473478']];
export function Avatar({ name, size = 40 }: { name: string; size?: number }) {
  let h = 0;
  for (const ch of name) h = (h * 7 + ch.charCodeAt(0)) % 997;
  const [bg, ink] = PAIRS[h % PAIRS.length];
  return (
    <View aria-hidden importantForAccessibility="no-hide-descendants" accessibilityElementsHidden style={{ width: size, height: size, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center', backgroundColor: bg }}>
      <T s={size >= 40 ? 'body' : 'small'} w="semi" maxFontSizeMultiplier={1} style={{ color: ink }}>{name.slice(0, 1).toUpperCase()}</T>
    </View>
  );
}
/** Made-up people are always marked, so nobody mistakes one for a real opinion. */
export const Example = () => {
  const t = useTheme();
  return <View style={{ borderRadius: 6, borderWidth: 1, borderColor: t.line, paddingHorizontal: 6 }}><T s="tiny" c="soft">Example person</T></View>;
};
