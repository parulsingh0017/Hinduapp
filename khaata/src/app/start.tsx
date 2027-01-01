import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { CITIES } from '../data/places';
import type { Diet } from '../engine/types';
import { useFood } from '../store/food';
import { Btn, Card, Chip, Chips, Screen, T } from '../ui/kit';
import { useTheme } from '../ui/theme';

const DIETS: { v: Diet; label: string }[] = [{ v: 'none', label: 'Everything' }, { v: 'veg', label: 'Veg' }, { v: 'pure_veg', label: 'Pure veg places only' }, { v: 'jain', label: 'Jain' }];
export default function Start() {
  const { state, setPrefs, loadPlaces, placesStatus, finishOnboarding, onboarded } = useFood();
  const t = useTheme();
  const [city, setCity] = useState(CITIES.find((c) => c.label === state.prefs.home?.label) ?? null);
  const [failed, setFailed] = useState(false);
  const busy = placesStatus === 'loading';
  const go = async () => {
    if (!city) return;
    setFailed(false);
    const found = await loadPlaces(city);
    if (!found.length) return setFailed(true);
    if (onboarded) router.back();
    else {
      finishOnboarding();
      router.replace('/');
    }
  };
  const manual = () => {
    if (!onboarded) finishOnboarding();
    router.replace('/');
    router.push('/log');
  };
  return (
    <Screen footer={failed ? undefined : <Btn kind="primary" label={busy ? 'Finding restaurants' : 'Continue'} disabled={!city || busy} onPress={() => void go()} />}>
      <T s="title" w="semi">Where do you eat?</T>
      <Chips>{CITIES.map((c) => <Chip key={c.label} label={c.label} on={city?.label === c.label} onPress={() => setCity(c)} />)}</Chips>
      <View style={{ gap: 12 }}>
        <T s="head" w="medium">What do you eat?</T>
        <Chips>{DIETS.map((d) => <Chip key={d.v} label={d.label} on={state.prefs.diet === d.v} onPress={() => setPrefs({ diet: d.v })} />)}</Chips>
        <T s="small" c="mute">Strict: a place that has not said it is pure veg or Jain is left out, even if it might be</T>
      </View>
      {busy ? <ActivityIndicator color={t.accent} /> : null}
      {failed ? (
        <Card>
          <T w="medium">Could not get restaurants for {city?.label}</T>
          <T c="soft">You may be offline, or OpenStreetMap is busy. You can still log places yourself, and add the city later.</T>
          <Btn label="Try again" icon="rotate-ccw" onPress={() => void go()} />
          <Btn label="Log places myself" onPress={manual} />
        </Card>
      ) : null}
      <T s="small" c="mute">Restaurants come from OpenStreetMap, within about 6 km of the city centre. Only the city is sent, never your history.</T>
    </Screen>
  );
}
