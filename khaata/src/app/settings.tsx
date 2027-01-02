import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { backtest, type Backtest } from '../engine/backtest';
import { toExport } from '../engine/exportFile';
import { FLAVOURS, FLAVOUR_WORD } from '../engine/flavours';
import type { Diet } from '../engine/types';
import { exportJson } from '../store/exporter';
import { useFood } from '../store/food';
import { Btn, Card, Chip, Chips, Line, Screen, T } from '../ui/kit';
import { Thali } from '../ui/Thali';
import { FLAVOUR_COLOUR } from '../ui/theme';

const DIETS: { v: Diet; label: string }[] = [{ v: 'none', label: 'Everything' }, { v: 'veg', label: 'Veg' }, { v: 'pure_veg', label: 'Pure veg places only' }, { v: 'jain', label: 'Jain' }];
const level = (v: number) => (v >= 0.7 ? 'a lot' : v >= 0.45 ? 'some' : v >= 0.2 ? 'a little' : 'hardly any');

export default function Settings() {
  const { state, learned, now, sample, setPrefs, reset, credit } = useFood();
  const [test, setTest] = useState<Backtest | null>(null);
  const [sure, setSure] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const nudge = state.prefs.flavourNudge;
  const pc = (n: number, of: number) => `${Math.round((n / of) * 100)}%`;
  return (
    <Screen>
      <Btn kind="quiet" small label="Back" icon="arrow-left" style={{ alignSelf: 'flex-start' }} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
      <T s="title" w="semi">Your plate</T>
      {learned.flavour ? (
        <>
          <View style={{ alignItems: 'center' }}><Thali flavour={learned.flavour} size={232} /></View>
          <T c="soft">What you lean towards, from the meals you liked. Each bowl is a flavour, and bigger means more. Correct it if it is wrong.</T>
          <Card>
            {FLAVOURS.map((k, i) => (
              <View key={k} style={{ gap: 12 }}>
                {i ? <Line /> : null}
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                  <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: FLAVOUR_COLOUR[k][0] }} />
                  <View style={{ flex: 1 }}>
                    <T w="medium">{FLAVOUR_WORD[k][0].toUpperCase() + FLAVOUR_WORD[k].slice(1)}</T>
                    <T s="small" c="soft">{level(learned.flavour![k])}</T>
                  </View>
                  <Chip label="Less" on={(nudge[k] ?? 0) < 0} onPress={() => setPrefs({ flavourNudge: { ...nudge, [k]: (nudge[k] ?? 0) < 0 ? 0 : -1 } })} />
                  <Chip label="More" on={(nudge[k] ?? 0) > 0} onPress={() => setPrefs({ flavourNudge: { ...nudge, [k]: (nudge[k] ?? 0) > 0 ? 0 : 1 } })} />
                </View>
              </View>
            ))}
          </Card>
        </>
      ) : <T c="soft">Rate a few meals and your taste will show up here</T>}

      <View style={{ gap: 12 }}>
        <T s="head" w="medium">What you eat</T>
        <Chips>{DIETS.map((d) => <Chip key={d.v} label={d.label} on={state.prefs.diet === d.v} onPress={() => setPrefs({ diet: d.v })} />)}</Chips>
      </View>

      <View style={{ gap: 12 }}>
        <T s="head" w="medium">Is it any good yet?</T>
        <T c="soft">Hides your newest orders and checks if it would have suggested them, against simply repeating your three most frequent</T>
        {test?.ok ? (
          <Card>
            <T w="medium">Khaata {pc(test.engine, test.tested)}, most frequent {pc(test.baseline, test.tested)}</T>
            <T s="small" c="soft">Over {test.tested} hidden orders. {test.engine > test.baseline ? 'It is earning its place.' : 'Not better than simple repetition yet.'} This only tests repeats, not new discoveries.{sample ? ' Sample data, so it says nothing about real life.' : ''}</T>
          </Card>
        ) : test ? <T s="small" c="soft">{test.why}</T> : null}
        <Btn label="Run the check" onPress={() => setTest(backtest(state))} />
      </View>

      <View style={{ gap: 12 }}>
        <T s="head" w="medium">Your data</T>
        <T c="soft">{state.events.length} meals and {state.verdicts.length} ratings, kept on this phone only</T>
        {sample ? null : <Btn label={state.prefs.home ? `Where: ${state.prefs.home.label}` : 'Choose where I eat'} icon="map-pin" onPress={() => router.push('/start')} />}
        {sample ? null : <Btn label="Import more" icon="download" onPress={() => router.push('/import')} />}
        <Btn label="Save a copy" icon="share" onPress={() => void exportJson('food_history_export.json', JSON.stringify(toExport(state, now.date), null, 2)).catch(() => setError('Could not make the file. Nothing was changed.'))} />
        {error ? <T s="small" c="bad">{error}</T> : null}
        {sure ? (
          <Card>
            <T w="medium">{sample ? 'Clear the sample and start with your own?' : 'Delete every meal, rating and saved place?'}</T>
            {sample ? null : <T s="small" c="soft">This cannot be undone. Save a copy first if you might want it back.</T>}
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Btn style={{ flex: 1 }} kind={sample ? 'primary' : 'danger'} label={sample ? 'Start with mine' : 'Delete everything'} onPress={() => void reset().then(() => router.replace('/welcome')).catch(() => setError('Could not delete. Try again.'))} />
              <Btn style={{ flex: 1 }} label="Cancel" onPress={() => setSure(false)} />
            </View>
          </Card>
        ) : <Btn kind={sample ? 'secondary' : 'danger'} label={sample ? 'Use my own data' : 'Delete everything'} icon={sample ? 'user' : 'trash-2'} onPress={() => setSure(true)} />}
      </View>
      {credit ? <T s="small" c="mute">{credit}</T> : null}
    </Screen>
  );
}
