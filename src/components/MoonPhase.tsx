import Svg, { Circle, Path } from 'react-native-svg';

/**
 * Moon disc lit according to elongation (0 = new, 180 = full). The terminator
 * is an ellipse whose half-width is r·cos(elongation).
 */
export function MoonPhase({ elongation, size = 64, lit = '#F2C14E', dark = '#2B1A14' }: { elongation: number; size?: number; lit?: string; dark?: string }) {
  const r = size / 2 - 1;
  const c = size / 2;
  const e = ((elongation % 360) + 360) % 360;
  const waxing = e < 180;
  const k = Math.cos((e * Math.PI) / 180); // 1 new … -1 full
  const rx = Math.abs(k) * r;
  // Lit limb on the right while waxing (northern-hemisphere view).
  const sweepLimb = waxing ? 1 : 0;
  const sweepTerm = k > 0 ? (waxing ? 0 : 1) : waxing ? 1 : 0;
  const d = `M ${c} ${c - r} A ${r} ${r} 0 0 ${sweepLimb} ${c} ${c + r} A ${rx} ${r} 0 0 ${sweepTerm} ${c} ${c - r} Z`;
  return (
    <Svg width={size} height={size}>
      <Circle cx={c} cy={c} r={r} fill={dark} />
      <Path d={d} fill={lit} />
    </Svg>
  );
}
