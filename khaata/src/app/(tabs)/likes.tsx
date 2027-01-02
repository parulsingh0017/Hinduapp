import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import { photoForPlace } from '../../data/photos';
import { cravingLabel } from '../../engine/flavours';
import { placeKey } from '../../engine/learn';
import { recsByPlace } from '../../engine/people';
import { placeCravings } from '../../engine/picks';
import { useFood } from '../../store/food';
import { Btn, Card, Icon, RoundBtn, Screen, T } from '../../ui/kit';
import { Avatar } from '../../ui/Person';
import { ON_PHOTO, PhotoTile } from '../../ui/Photo';

const white = { color: ON_PHOTO.text };
/** Everything swiped right, most wanted first: super likes, then shared likes, then the newest. */
export default function Likes() {
  const { state, recs } = useFood();
  const tips = recsByPlace(recs, state.verdicts);
  const list = state.saved.map((s, i) => ({ s, i, tip: tips.get(placeKey(s.place.name)) ?? null }))
    .sort((a, b) => Number(!!b.s.top) - Number(!!a.s.top) || Number(!!b.tip) - Number(!!a.tip) || b.i - a.i);
  return (
    <Screen tabs>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ flex: 1 }}>
          <T s="title" w="semi">Likes</T>
          {list.length ? <T s="small" c="soft">{list.length} {list.length === 1 ? 'place' : 'places'}, most wanted first</T> : null}
        </View>
        {list.length ? <RoundBtn icon="layers" label="Swipe only these" onPress={() => router.push({ pathname: '/swipe', params: { plan: 'saved' } })} /> : null}
      </View>
      {list.length >= 2 ? <Btn kind="primary" label="Let friends pick from these" icon="users" onPress={() => router.push({ pathname: '/group', params: { from: 'likes' } })} /> : null}
      {list.length ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
          {list.map(({ s, tip }) => {
            const kind = placeCravings(s.place)[0];
            return (
              <Pressable key={s.place.id} accessibilityRole="button" accessibilityLabel={`${s.place.name}${s.top ? ', super liked' : ''}${tip ? `, also recommended by ${tip.rec.by}` : ''}`} onPress={() => router.push({ pathname: '/place/[key]', params: { key: placeKey(s.place.name) } })} style={({ pressed }) => ({ flexBasis: '45%', flexGrow: 1, maxWidth: list.length === 1 ? '100%' : '50%', opacity: pressed ? 0.85 : 1 })}>
                <PhotoTile photo={photoForPlace(s.place).src} style={{ height: 208 }} from={0.3}>
                  <View style={{ position: 'absolute', top: 12, left: 12, right: 12, flexDirection: 'row', justifyContent: 'space-between' }}>
                    {tip ? <Avatar name={tip.rec.by} size={32} /> : <View />}
                    {s.top ? <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: '#1F5C9C', alignItems: 'center', justifyContent: 'center' }}><Icon name="star" size={16} color="#FFFFFF" /></View> : null}
                  </View>
                  <View style={{ padding: 12 }}>
                    <T w="semi" numberOfLines={2} style={white}>{s.place.name}</T>
                    <T s="small" numberOfLines={1} style={white}>{[kind ? cravingLabel(kind)[0].toUpperCase() + cravingLabel(kind).slice(1) : null, s.place.area].filter(Boolean).join(' · ')}</T>
                    {tip ? <T s="small" numberOfLines={1} style={white}>{tip.rec.by} likes it too</T> : null}
                  </View>
                </PhotoTile>
              </Pressable>
            );
          })}
        </View>
      ) : (
        <Card>
          <T w="medium">No likes yet</T>
          <T c="soft">Swipe right on a place and it waits here until you go. Swipe up and it goes to the top</T>
          <Btn label="Start swiping" onPress={() => router.push('/')} />
        </Card>
      )}
    </Screen>
  );
}
