import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { photoFor, photoForPlace, photoNote } from '../../data/photos';
import { cravingFlavour, cravingLabel, flavourOfDish, meanFlavour } from '../../engine/flavours';
import { openState } from '../../engine/hours';
import { placeKey } from '../../engine/learn';
import { recsByPlace } from '../../engine/people';
import { placeCravings, placeFlavour } from '../../engine/picks';
import type { Flavour, Mode } from '../../engine/types';
import { ago, daysBetween, rupees, UNDATED } from '../../engine/util';
import { useFood } from '../../store/food';
import { Btn, Card, Line, Screen, T, verdictWord } from '../../ui/kit';
import { openMaps, openSwiggy, openZomato } from '../../ui/links';
import { Avatar, Example } from '../../ui/Person';
import { Photo } from '../../ui/Photo';
import { Thali } from '../../ui/Thali';
import { VerdictFlow } from '../../ui/VerdictFlow';

export default function PlaceScreen() {
  const { key = '' } = useLocalSearchParams<{ key: string }>();
  const { learned, places, state, now, toggleSaved, updateEvent, setPending, credit, recs } = useFood();
  const tip = recsByPlace(recs, state.verdicts).get(key)?.rec ?? null;
  const [rating, setRating] = useState<string | null>(null);
  const stat = learned.places.get(key);
  const info = state.saved.find((s) => placeKey(s.place.name) === key)?.place ?? places.find((p) => placeKey(p.name) === key) ?? null;
  const name = stat?.restaurant ?? info?.name ?? 'Unknown place';
  const city = state.prefs.home?.city ?? state.prefs.home?.label ?? null;
  const saved = state.saved.some((s) => placeKey(s.place.name) === key);
  const dishes = [...learned.dishes.values()].filter((d) => d.placeKey === key).sort((a, b) => b.orders.length - a.orders.length);
  const events = state.events.filter((e) => placeKey(e.restaurant) === key && e.date !== UNDATED).sort((a, b) => (a.date < b.date ? 1 : -1));
  const flavour = (info && placeFlavour(info)) || meanFlavour(dishes.map((d) => flavourOfDish(d.dish)).filter((v): v is Flavour => !!v).map((v) => ({ v, w: 1 }))) || cravingFlavour(stat?.cravings[0] ?? null);
  const kinds = [...new Set([...(info ? placeCravings(info) : []), ...(stat?.cravings ?? [])])].map(cravingLabel).join(', ');
  const photo = info ? photoForPlace(info) : photoFor({ name, dish: dishes[0]?.dish, craving: stat?.cravings[0] });
  const go = (mode: Mode) => setPending({ restaurant: name, dish: null, mode, date: now.date });

  return (
    <Screen>
      <Btn kind="quiet" small label="Back" icon="arrow-left" style={{ alignSelf: 'flex-start' }} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
      <View style={{ gap: 4 }}>
        <Photo src={photo.src} style={{ height: 200, borderRadius: 16 }} />
        <T s="tiny" c="mute">{photoNote(photo)}</T>
      </View>
      <View style={{ flexDirection: 'row', gap: 16, alignItems: 'center' }}>
        <View style={{ flex: 1, gap: 4 }}>
          <T s="title" w="semi">{name}</T>
          <T c="soft">{[kinds, info?.area ?? stat?.area, info?.priceForTwo != null ? `${rupees(info.priceForTwo)} for two` : null].filter(Boolean).join(' · ')}</T>
          {info && info.source !== 'user' ? <T s="small" c="soft">{openState(info.hours, now)?.text ?? 'Hours and reviews are on Google Maps'}</T> : null}
        </View>
        <Thali flavour={flavour} size={72} />
      </View>
      {tip ? (
        <Card>
          <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
            <Avatar name={tip.by} />
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}><T w="medium">{tip.by} recommends it</T>{tip.example ? <Example /> : null}</View>
              {tip.dish ? <T s="small" c="soft">Order the {tip.dish}</T> : null}
            </View>
          </View>
          {tip.why ? <T>{tip.why}</T> : null}
        </Card>
      ) : null}
      <Btn kind="primary" label={saved ? 'In your likes' : 'Like'} icon={saved ? 'check' : 'heart'} disabled={!info} onPress={() => info && toggleSaved(info)} />
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Btn style={{ flex: 1 }} small label="Google" icon="map-pin" onPress={() => { go('dine_in'); openMaps(info ?? { name, area: stat?.area ?? null, lat: null, lng: null }, city); }} />
        <Btn style={{ flex: 1 }} small label="Swiggy" onPress={() => { go('delivery'); openSwiggy(name); }} />
        <Btn style={{ flex: 1 }} small label="Zomato" onPress={() => { go('delivery'); openZomato(name, city); }} />
      </View>

      <Card>
        {(['dine_in', 'delivery'] as const).map((mode, i) => {
          const v = stat?.verdict[mode];
          return (
            <View key={mode} style={{ gap: 12 }}>
              {i ? <Line /> : null}
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 40 }}>
                <View style={{ flex: 1 }}>
                  <T w="medium">{mode === 'dine_in' ? 'Eating there' : 'Ordering in'}</T>
                  <T s="small" c="soft">{v ? `${verdictWord(v.value)}, ${ago(daysBetween(v.date, now.date))}` : 'Not rated'}</T>
                </View>
                <Btn small kind="quiet" label={rating === mode ? 'Cancel' : v ? 'Change' : 'Rate'} onPress={() => setRating(rating === mode ? null : mode)} />
              </View>
              {rating === mode ? <VerdictFlow restaurant={name} dish={null} mode={mode} onDone={() => setRating(null)} /> : null}
            </View>
          );
        })}
      </Card>

      {dishes.length ? (
        <View style={{ gap: 12 }}>
          <T s="head" w="medium">What you had</T>
          <Card>
            {dishes.map((d, i) => (
              <View key={d.key} style={{ gap: 12 }}>
                {i ? <Line /> : null}
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 40 }}>
                  <View style={{ flex: 1 }}>
                    <T w="medium">{d.dish}</T>
                    <T s="small" c="soft">{[d.orders.length ? `${d.orders.length} ${d.orders.length === 1 ? 'time' : 'times'}` : null, d.verdict ? verdictWord(d.verdict.value, true) : 'Not rated'].filter(Boolean).join(' · ')}</T>
                  </View>
                  <Btn small kind="quiet" label={rating === d.key ? 'Cancel' : d.verdict ? 'Change' : 'Rate'} onPress={() => setRating(rating === d.key ? null : d.key)} />
                </View>
                {rating === d.key ? <VerdictFlow restaurant={name} dish={d.dish} mode={d.orders[0]?.type === 'dine_in' ? 'dine_in' : 'delivery'} onDone={() => setRating(null)} /> : null}
              </View>
            ))}
          </Card>
        </View>
      ) : info?.dishes.length ? <T c="soft">Known for {info.dishes.join(', ')}</T> : null}

      {events.length ? (
        <View style={{ gap: 12 }}>
          <T s="head" w="medium">Every time</T>
          <Card>
            {events.slice(0, 20).map((e, i) => (
              <View key={e.id} style={{ gap: 12 }}>
                {i ? <Line /> : null}
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <View style={{ flex: 1, opacity: e.forMe === false ? 0.55 : 1 }}>
                    <T s="small" w="medium">{[ago(daysBetween(e.date, now.date)), e.type === 'dine_in' ? 'ate there' : e.type === 'delivery' ? 'ordered in' : 'booked'].join(', ')}</T>
                    <T s="small" c="soft">{[e.items.map((x) => x.name).join(', ') || null, e.total != null ? rupees(e.total) : null, e.companions ? `with ${e.companions}` : null, e.note, e.status === 'cancelled' || e.status === 'refunded' ? e.status : null].filter(Boolean).join(' · ')}</T>
                  </View>
                  <Btn small kind="quiet" label={e.forMe === false ? 'It was mine' : 'Not for me'} onPress={() => updateEvent(e.id, { forMe: e.forMe === false })} />
                </View>
              </View>
            ))}
          </Card>
        </View>
      ) : null}
      <View style={{ gap: 8 }}>
        <Btn label="Log a meal here" icon="plus" onPress={() => router.push({ pathname: '/log', params: { name } })} />
        <Btn label="Recommend to friends" icon="message-circle" onPress={() => router.push({ pathname: '/recommend', params: { name } })} />
      </View>
      {info && credit ? <T s="small" c="mute">{credit}</T> : null}
    </Screen>
  );
}
