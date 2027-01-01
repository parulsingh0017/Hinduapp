import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import { photoForPick } from '../../data/photos';
import { result } from '../../engine/group';
import { openState } from '../../engine/hours';
import { deckOut } from '../../engine/picks';
import { PLANS } from '../../engine/plans';
import { signals } from '../../engine/signals';
import { daypart } from '../../engine/util';
import { useFood } from '../../store/food';
import { Btn, Card, RoundBtn, Screen, T } from '../../ui/kit';
import { PendingCard } from '../../ui/PendingCard';
import { ON_PHOTO, PhotoTile } from '../../ui/Photo';
import { useTheme } from '../../ui/theme';

const WHEN = { morning: 'this morning', lunch: 'for lunch', snack: 'this evening', dinner: 'tonight', late: 'tonight' } as const;
const white = { color: ON_PHOTO.text };

/** One question, one answer, and the group first: deciding together is the hard part. */
export default function Tonight() {
  const { state, learned, now, places, placesStatus, sample, credit, group: session, setGroup, pastGroups, skips } = useFood();
  const t = useTheme();
  const rejected = Object.keys(skips).filter((k) => !k.includes('|')).map((k) => ({ key: k, restaurant: k, craving: null, km: null, price: null, reason: 'other' as const }));
  const top = deckOut(places, learned, state, now, { rejected }, 1)[0];
  const open = openState(top?.place?.hours, now);
  // Once a place is chosen the plan is over, even if nobody pressed Done.
  const group = session && pastGroups.some((g) => g.id === session.id) ? null : session;
  const going = group && result(group, pastGroups);
  const note = signals(learned, now).find((n) => n.kind === 'visit' || n.kind === 'rut');
  const unrated = state.events.length >= 5 && state.verdicts.length < 5;
  const plans = PLANS.filter((p) => p.id !== 'saved' || state.saved.length);
  return (
    <Screen tabs>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ flex: 1 }}>
          <T s="title" w="semi">Where are we eating {WHEN[daypart(now.hour)]}?</T>
          {sample ? <T s="small" c="mute">Sample data, all made up</T> : null}
        </View>
        <RoundBtn icon="plus" label="Log a meal" onPress={() => router.push('/log')} />
      </View>
      <PendingCard />

      <Pressable accessibilityRole="button" accessibilityLabel={group ? 'Continue the group plan' : 'Decide with friends'} onPress={() => { if (!group) setGroup(null); router.push('/group'); }} style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}>
        <PhotoTile photo="mexican2" style={{ height: 232 }}>
          <View style={{ padding: 20, gap: 12 }}>
            <View style={{ gap: 4 }}>
              <T s="display" w="semi" style={white}>{group ? 'Your group is deciding' : 'Decide with friends'}</T>
              <T style={white}>{going ? `${going.voters.length} of ${group.members.length} have answered` : 'Everyone swipes the same eight places. What you all like wins'}</T>
            </View>
            <View style={{ alignSelf: 'flex-start', minHeight: 40, borderRadius: 10, paddingHorizontal: 16, justifyContent: 'center', backgroundColor: t.accent }}><T w="medium" c="onAccent">{group ? 'Continue' : 'Start a group'}</T></View>
          </View>
        </PhotoTile>
      </Pressable>

      {top ? (
        <View style={{ gap: 12 }}>
          <T s="head" w="semi">Or just for you</T>
          <Pressable accessibilityRole="button" accessibilityLabel={`Top pick: ${top.title}. Start swiping`} onPress={() => router.push('/swipe')} style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}>
            <PhotoTile photo={photoForPick(top).src} style={{ height: 200 }}>
              <View style={{ padding: 20, gap: 4 }}>
                <T s="title" w="semi" style={white}>{top.title}</T>
                <T s="small" style={white}>{[top.subtitle, open?.text].filter(Boolean).join(' · ')}</T>
                <T s="small" numberOfLines={2} style={white}>{top.reason.text}</T>
              </View>
            </PhotoTile>
          </Pressable>
          <Btn label="Swipe through more" icon="layers" onPress={() => router.push('/swipe')} />
        </View>
      ) : (
        <Card>
          <T w="medium">{placesStatus === 'loading' ? 'Looking for restaurants near you' : 'No restaurants to show yet'}</T>
          {placesStatus === 'loading' ? null : <Btn label="Choose my city" icon="map-pin" onPress={() => router.push('/start')} />}
        </Card>
      )}

      <View style={{ gap: 12 }}>
        <T s="head" w="semi">What is the plan?</T>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
          {plans.map((p, i) => (
            <Pressable key={p.id} accessibilityRole="button" onPress={() => router.push({ pathname: '/swipe', params: { plan: p.id } })} style={({ pressed }) => ({ flexBasis: '45%', flexGrow: 1, maxWidth: i === plans.length - 1 && plans.length % 2 ? '100%' : '50%', opacity: pressed ? 0.85 : 1 })}>
              <PhotoTile photo={p.photo} style={{ height: 120 }}>
                <View style={{ padding: 12 }}>
                  <T w="semi" style={white}>{p.title}</T>
                  <T s="small" style={white}>{p.sub}</T>
                </View>
              </PhotoTile>
            </Pressable>
          ))}
        </View>
      </View>

      {unrated || note ? (
        <Card>
          <T w="medium">{unrated ? 'Make the picks smarter' : note!.text}</T>
          {unrated ? <T s="small" c="soft">You have {state.events.length} meals here, but orders do not show what you liked. Ten quick questions fix that</T> : null}
          {unrated ? <Btn label="Answer a few" onPress={() => router.push('/quiz')} /> : null}
        </Card>
      ) : !sample && places.length && learned.places.size < 5 ? (
        <Card>
          <T w="medium">Been around here before?</T>
          <T s="small" c="soft">Swipe the places you know, so they stop showing up as new</T>
          <Btn label="Show me some" onPress={() => router.push('/deck')} />
        </Card>
      ) : null}
      {credit ? <T s="small" c="mute">{credit}. Photos show the kind of food, not the restaurant</T> : null}
    </Screen>
  );
}
