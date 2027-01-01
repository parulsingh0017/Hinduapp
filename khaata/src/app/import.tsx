import * as DocumentPicker from 'expo-document-picker';
import { File } from 'expo-file-system';
import { router } from 'expo-router';
import { useState } from 'react';
import { Platform, Pressable, View } from 'react-native';
import { parseImport, type ImportResult } from '../engine/importer';
import { rupees } from '../engine/util';
import { useFood } from '../store/food';
import { Btn, Card, Field, Icon, Line, Screen, T } from '../ui/kit';
import { useTheme } from '../ui/theme';

export default function Import() {
  const { state, addEvents, addVerdicts } = useFood();
  const t = useTheme();
  const [paste, setPaste] = useState('');
  const [result, setResult] = useState<ImportResult | null>(null);
  const [off, setOff] = useState<Set<string>>(new Set());
  const [limit, setLimit] = useState(30);
  const read = (text: string) => { setOff(new Set()); setResult(parseImport(text, state.events)); };
  const pick = async () => {
    try {
      const r = await DocumentPicker.getDocumentAsync({ type: ['application/json', 'text/plain', '*/*'], copyToCacheDirectory: true });
      if (r.canceled) return;
      const a = r.assets[0];
      if (Platform.OS === 'web') return read(await a.file!.text());
      const f = new File(a.uri);
      const text = await f.text();
      // The picker leaves a copy in the cache: this is private, so remove it once read.
      f.delete();
      read(text);
    } catch {
      setResult({ ok: false, error: 'Could not read that file. Try pasting its contents instead.' });
    }
  };

  if (result?.ok) {
    const kept = result.events.filter((e) => !off.has(e.id));
    const save = () => { addEvents(kept); addVerdicts(result.verdicts); router.replace('/quiz'); };
    const many = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;
    const count = (type: string, word: string) => many(result.events.filter((e) => e.type === type).length, word);
    const nothing = !result.events.length && !result.verdicts.length;
    return (
      <Screen footer={<><Btn kind="primary" label={nothing ? 'Nothing new to save' : `Save ${many(kept.length, 'meal')}`} disabled={nothing} onPress={save} /><Btn kind="quiet" label="Use another file" onPress={() => setResult(null)} /></>}>
        <T s="title" w="semi">Check before saving</T>
        <T c="soft">{[count('delivery', 'order'), count('dine_in', 'visit'), count('booking_only', 'booking'), many(result.verdicts.length, 'rating')].join(', ')}{result.duplicates ? `. ${result.duplicates} repeats left out` : ''}</T>
        {result.coverage.gaps.length ? <Card><T w="medium">Missing from this file</T>{result.coverage.gaps.map((g) => <T key={g} s="small" c="soft">{g}</T>)}</Card> : null}
        {result.skipped.length ? <Card><T w="medium">{result.skipped.length} could not be read</T>{result.skipped.slice(0, 6).map((g) => <T key={g} s="small" c="soft">{g}</T>)}</Card> : null}
        <T s="small" c="soft">Tap anything you don’t want kept</T>
        <Card style={{ paddingVertical: 4, gap: 0 }}>
          {result.events.slice(0, limit).map((e, i) => {
            const on = !off.has(e.id);
            return (
              <View key={e.id}>
                {i ? <Line /> : null}
                <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: on }} onPress={() => setOff((o) => { const n = new Set(o); if (on) n.add(e.id); else n.delete(e.id); return n; })} style={{ flexDirection: 'row', gap: 12, alignItems: 'center', minHeight: 64, paddingVertical: 12, opacity: on ? 1 : 0.5 }}>
                  <Icon name={on ? 'check-square' : 'square'} color={on ? t.accent : t.mute} />
                  <View style={{ flex: 1 }}>
                    <T w="medium">{e.restaurant}</T>
                    <T s="small" c="soft">{[e.date, e.items.map((x) => x.name).join(', ') || null, e.total != null ? rupees(e.total) : null, e.status === 'completed' || e.status === 'unknown' ? null : e.status].filter(Boolean).join(' · ')}</T>
                  </View>
                </Pressable>
              </View>
            );
          })}
        </Card>
        {result.events.length > limit ? <Btn label={`Show more (${result.events.length - limit} left)`} onPress={() => setLimit(limit + 60)} /> : null}
      </Screen>
    );
  }
  return (
    <Screen>
      <Btn kind="quiet" small label="Back" icon="arrow-left" style={{ alignSelf: 'flex-start' }} onPress={() => router.back()} />
      <View style={{ gap: 8 }}>
        <T s="title" w="semi">Import food_history.json</T>
        <T c="soft">It is read on this phone and not sent anywhere. You can check every entry before it is saved.</T>
      </View>
      <Btn kind="primary" label="Choose the file" icon="file-text" onPress={() => void pick()} />
      <Field label="Or paste what is inside it" multiline numberOfLines={8} style={{ minHeight: 160, textAlignVertical: 'top' }} value={paste} onChangeText={setPaste} autoCapitalize="none" autoCorrect={false} placeholder='{ "events": [ … ] }' />
      <Btn label="Read pasted text" disabled={!paste.trim()} onPress={() => read(paste)} />
      {result && !result.ok ? <T c="bad" accessibilityLiveRegion="polite">{result.error}</T> : null}
    </Screen>
  );
}
