import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { photoForPick, photoNote } from '../data/photos';
import { cravingLabel } from '../engine/flavours';
import { openState } from '../engine/hours';
import type { Pick } from '../engine/types';
import { useFood } from '../store/food';
import { T } from './kit';
import { Avatar } from './Person';
import { ON_PHOTO, Photo, Shade } from './Photo';
import { Thali } from './Thali';

const SURE = { high: null, medium: 'Going on one or two ratings', low: 'Low confidence' } as const;
const upper = (s: string) => s[0].toUpperCase() + s.slice(1);
/** What a pick looks like on a card: the food first, then what you need to decide. */
export function PickFace({ pick, plain }: { pick: Pick; /** For a group card: no personal reason, since it is not about the person holding the phone. */ plain?: boolean }) {
  const { now } = useFood();
  const short = useWindowDimensions().height < 720;
  const photo = photoForPick(pick);
  const { place, rec } = pick;
  const open = openState(place?.hours, now);
  const sure = plain || !['taste', 'bridge', 'order_to_visit'].includes(pick.reason.factor) ? null : SURE[pick.confidence];
  const white = { color: ON_PHOTO.text };
  return (
    <View style={{ flex: 1, justifyContent: 'flex-end' }}>
      <Photo src={photo.src} style={StyleSheet.absoluteFill} />
      <Shade from={!plain && pick.rec ? (short ? 0.02 : 0.25) : short ? 0.2 : 0.38} />
      <View style={{ padding: 20, gap: 8 }}>
        {plain || pick.slotLabel === 'Also good' || pick.slotLabel === 'Best match' ? null : <T s="small" w="medium" style={white}>{pick.slotLabel}</T>}
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 12 }}>
          <T s="display" w="semi" numberOfLines={2} style={{ flex: 1, color: ON_PHOTO.text }}>{pick.title}</T>
          <Thali flavour={pick.flavour} size={48} />
        </View>
        <T s="small" w="medium" numberOfLines={2} style={white}>{[pick.craving && !pick.dish ? upper(cravingLabel(pick.craving)) : null, pick.subtitle, (place?.branches ?? 1) >= 5 ? `${place!.branches} branches` : null].filter(Boolean).join(' · ')}</T>
        {open ? <T s="small" w="medium" style={open.open ? white : { color: '#FFC9A8' }}>{open.text}</T> : null}
        {plain ? (place?.dishes.length ? <T numberOfLines={2} style={white}>{place.dishes.slice(0, 3).join(', ')}</T> : null) : rec ? (
          <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center', borderTopWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(255,255,255,0.35)', paddingTop: 12 }}>
            <Avatar name={rec.by} />
            <View style={{ flex: 1 }}>
              <T w="medium" numberOfLines={2} style={white}>{pick.reason.factor === 'tip' ? pick.reason.text : `${rec.by} recommends it`}</T>
              {rec.why ? <T s="small" numberOfLines={short ? 1 : 2} style={{ color: ON_PHOTO.soft }}>“{rec.why}”</T> : null}
            </View>
          </View>
        ) : <T numberOfLines={3} style={white}>{pick.reason.text}</T>}
        <T s="tiny" numberOfLines={2} style={{ color: ON_PHOTO.soft }}>{[!plain && rec?.example ? 'Example person, not a real review' : null, sure, photoNote(photo)].filter(Boolean).join('. ')}</T>
      </View>
    </View>
  );
}
