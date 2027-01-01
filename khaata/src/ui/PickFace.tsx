import { useState } from 'react';
import { View } from 'react-native';
import type { Pick } from '../engine/types';
import { T } from './kit';
import { Thali } from './Thali';

const SURE = { high: null, medium: 'Going on one or two ratings', low: 'Low confidence' } as const;
/** What a pick looks like on a card. The plate takes whatever height the words leave. */
export function PickFace({ pick }: { pick: Pick }) {
  const [room, setRoom] = useState(0);
  const sure = pick.reason.factor === 'guess' ? null : SURE[pick.confidence];
  return (
    <View style={{ flex: 1, padding: 20, gap: 12 }}>
      <View onLayout={(e) => setRoom(Math.min(e.nativeEvent.layout.height, e.nativeEvent.layout.width, 280))} style={{ flex: 1, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
        {room >= 48 ? <Thali flavour={pick.flavour} size={Math.floor(room)} /> : null}
      </View>
      <View style={{ gap: 4 }}>
        <T s="small" w="medium" c={pick.slot === 'stretch' || pick.slot === 'different' ? 'accent' : 'mute'}>{pick.slotLabel}</T>
        <T s="title" w="semi" numberOfLines={2}>{pick.title}</T>
        {pick.subtitle ? <T s="small" c="soft" numberOfLines={2}>{pick.subtitle}</T> : null}
      </View>
      <View>
        <T numberOfLines={3}>{pick.reason.text}</T>
        {sure ? <T s="small" c="mute">{sure}</T> : null}
      </View>
    </View>
  );
}
