import { StyleSheet, View } from 'react-native';
import { photoForPick, photoNote } from '../data/photos';
import { openState } from '../engine/hours';
import type { Pick } from '../engine/types';
import { useFood } from '../store/food';
import { T } from './kit';
import { ON_PHOTO, Photo, Shade } from './Photo';
import { Thali } from './Thali';

const SURE = { high: null, medium: 'Going on one or two ratings', low: 'Low confidence' } as const;
/** What a pick looks like on a card: the food first, then what you need to decide. */
export function PickFace({ pick, plain }: { pick: Pick; /** For a group card: no personal reason, since it is not about the person holding the phone. */ plain?: boolean }) {
  const { now } = useFood();
  const photo = photoForPick(pick);
  const open = openState(pick.place?.hours, now);
  const sure = plain || pick.reason.factor === 'guess' ? null : SURE[pick.confidence];
  const soft = { color: ON_PHOTO.soft };
  return (
    <View style={{ flex: 1, justifyContent: 'flex-end' }}>
      <Photo src={photo.src} style={StyleSheet.absoluteFill} />
      <Shade from={0.38} />
      <View style={{ padding: 20, gap: 8 }}>
        {plain ? null : <T s="small" w="medium" style={{ color: ON_PHOTO.text }}>{pick.slotLabel}</T>}
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 12 }}>
          <T s="display" w="semi" numberOfLines={2} style={{ flex: 1, color: ON_PHOTO.text }}>{pick.title}</T>
          <Thali flavour={pick.flavour} size={48} />
        </View>
        {pick.subtitle ? <T s="small" numberOfLines={2} style={{ color: ON_PHOTO.text }}>{pick.subtitle}</T> : null}
        {pick.place && pick.place.source !== 'user' ? <T s="small" w="medium" style={open && !open.open ? { color: '#FFC9A8' } : { color: ON_PHOTO.text }}>{open?.text ?? 'Opening hours not listed'}</T> : null}
        {plain ? (pick.place?.dishes.length ? <T numberOfLines={2} style={{ color: ON_PHOTO.text }}>{pick.place.dishes.slice(0, 3).join(', ')}</T> : null) : <T numberOfLines={3} style={{ color: ON_PHOTO.text }}>{pick.reason.text}</T>}
        <T s="tiny" numberOfLines={2} style={soft}>{[sure, photoNote(photo)].filter(Boolean).join('. ')}</T>
      </View>
    </View>
  );
}
