import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { ALL_BANGALORE, BANGALORE, BANGALORE_AREAS, CITIES, type Home } from '../data/places';
import type { Diet } from '../engine/types';
import { useFood } from '../store/food';
import { Btn, Card, Chip, Chips, Screen, T } from '../ui/kit';
import { useTheme } from '../ui/theme';

const DIETS: { v: Diet; label: string }[] = [{ v: 'none', label: 'Everything' }, { v: 'veg', label: 'Veg' }, { v: 'pure_veg', label: 'Pure veg places only' }, { v: 'jain', label: 'Jain' }];
const FIRST = ['Koramangala', 'Indiranagar', 'HSR Layout', 'MG Road', 'Jayanagar', 'JP Nagar', 'Whitefield', 'BTM Layout', 'Malleshwaram', 'Bellandur', 'Electronic City', 'Hebbal'];
// Other cities need a live map service, which the web preview cannot reach.
const ELSEWHERE = process.env.EXPO_PUBLIC_EXAMPLES !== '1';
export default function Start() {
  const { state, setPrefs, loadPlaces, placesStatus, finishOnboarding, onboarded } = useFood();
  const t = useTheme();
  const [home, setHome] = useState<Home>(state.prefs.home ?? ALL_BANGALORE);
  const [all, setAll] = useState(!!state.prefs.home?.city && !FIRST.includes(state.prefs.home.label) && state.prefs.home.label !== ALL_BANGALORE.label);
  const [away, setAway] = useState(!!state.prefs.home && state.prefs.home.city !== BANGALORE);
  const [failed, setFailed] = useState(false);
  const busy = placesStatus === 'loading';
  const areas = all ? BANGALORE_AREAS : FIRST.map((n) => BANGALORE_AREAS.find((a) => a.label === n)!);
  const go = async () => {
    setFailed(false);
    const found = await loadPlaces(home);
    if (!found.length) return setFailed(true);
    if (!onboarded) finishOnboarding();
    router.replace('/');
  };
  const manual = () => {
    if (!onboarded) finishOnboarding();
    router.replace('/');
    router.push('/log');
  };
  return (
    <Screen footer={failed ? undefined : <Btn kind="primary" label={busy ? 'Finding restaurants' : 'Show me places'} disabled={busy} onPress={() => void go()} />}>
      <T s="title" w="semi">Where do you eat?</T>
      {away ? <Chips>{CITIES.map((c) => <Chip key={c.label} label={c.label} on={home.label === c.label} onPress={() => setHome(c)} />)}</Chips> : (
        <Chips>
          <Chip label={ALL_BANGALORE.label} on={home.label === ALL_BANGALORE.label} onPress={() => setHome(ALL_BANGALORE)} />
          {areas.map((a) => <Chip key={a.label} label={a.label} on={home.label === a.label} onPress={() => setHome(a)} />)}
          {all ? null : <Chip label="More areas" icon="chevron-down" onPress={() => setAll(true)} />}
        </Chips>
      )}
      {ELSEWHERE ? <Btn kind="quiet" small style={{ alignSelf: 'flex-start' }} label={away ? 'Back to Bengaluru' : 'I eat in another city'} onPress={() => { setAway(!away); setHome(away ? ALL_BANGALORE : CITIES[0]); }} /> : null}
      <View style={{ gap: 12 }}>
        <T s="head" w="medium">What do you eat?</T>
        <Chips>{DIETS.map((d) => <Chip key={d.v} label={d.label} on={state.prefs.diet === d.v} onPress={() => setPrefs({ diet: d.v })} />)}</Chips>
        {state.prefs.diet === 'pure_veg' || state.prefs.diet === 'jain' ? <T s="small" c="mute">Strict: only places that say so. Few listings say they are Jain, so you may see very little</T> : null}
      </View>
      {busy ? <ActivityIndicator color={t.accent} /> : null}
      {failed ? (
        <Card>
          <T w="medium">Could not get restaurants for {home.label}</T>
          <T c="soft">You may be offline, or OpenStreetMap is busy. Bengaluru works without a connection.</T>
          <Btn label="Try again" icon="rotate-ccw" onPress={() => void go()} />
          <Btn label="Log places myself" onPress={manual} />
        </Card>
      ) : null}
      {away ? <T s="small" c="mute">Places here come from OpenStreetMap. Only the city is sent, never your history.</T> : null}
    </Screen>
  );
}
