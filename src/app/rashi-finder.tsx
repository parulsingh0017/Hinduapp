import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, TextInput, View } from 'react-native';

import { Button, Card, Chip, D, Row, Screen, Txt } from '@/components/ui';
import { CITIES } from '@/data/cities';
import { NAKSHATRA, RASHI } from '@/lib/astro/names';
import { birthChart } from '@/lib/astro/panchang';
import { zonedToUtc } from '@/lib/astro/time';
import { useApp } from '@/lib/store';
import { F, R } from '@/theme';

type Result = { moonRashi: number; nakshatra: number; pada: number; sunRashi: number; ambiguous: boolean };

export default function RashiFinder() {
  const { lang, t, city, setProfile } = useApp();
  const [dd, setDd] = useState('');
  const [mm, setMm] = useState('');
  const [yyyy, setYyyy] = useState('');
  const [hh, setHh] = useState('');
  const [min, setMin] = useState('');
  const [pm, setPm] = useState(false);
  const [timeUnknown, setTimeUnknown] = useState(false);
  const [placeId, setPlaceId] = useState(city.id);
  const [result, setResult] = useState<Result | null>(null);

  const d = Number(dd);
  const m = Number(mm);
  const y = Number(yyyy);
  const dateOk = d >= 1 && d <= 31 && m >= 1 && m <= 12 && y >= 1900 && y <= 2100;
  const h12 = Number(hh);
  const mi = Number(min || 0);
  const timeOk = timeUnknown || (h12 >= 1 && h12 <= 12 && mi >= 0 && mi < 60);

  const calc = () => {
    const place = CITIES.find((c) => c.id === placeId) ?? city;
    const hour = timeUnknown ? 12 : (h12 % 12) + (pm ? 12 : 0);
    const at = zonedToUtc(y, m, d, hour, timeUnknown ? 0 : mi, place.tz);
    const chart = birthChart(at);
    // Without a birth time, check whether the Moon changed sign during that day.
    const early = birthChart(zonedToUtc(y, m, d, 0, 0, place.tz)).moonRashi;
    const late = birthChart(zonedToUtc(y, m, d, 23, 59, place.tz)).moonRashi;
    setResult({ ...chart, ambiguous: timeUnknown && early !== late });
  };

  return (
    <Screen title={t('findRashi')} subtitle={t('dontKnowRashiBody')} tone="dark">
      <Card style={{ gap: 14 }}>
        <View>
          <Txt size={15} color={D.gold}>
            {t('birthDate')}
          </Txt>
          <Row style={{ marginTop: 4 }}>
            <Field value={dd} onChange={setDd} placeholder="DD" max={2} />
            <Field value={mm} onChange={setMm} placeholder="MM" max={2} />
            <Field value={yyyy} onChange={setYyyy} placeholder="YYYY" max={4} flex={1.6} />
          </Row>
        </View>
        <View>
          <Row style={{ justifyContent: 'space-between' }}>
            <Txt size={15} color={D.gold}>
              {t('birthTime')}
            </Txt>
            <Row gap={6}>
              <Txt size={14} color={D.inkSoft}>
                {lang === 'hi' ? 'समय नहीं पता' : "Don't know"}
              </Txt>
              <Switch value={timeUnknown} onValueChange={setTimeUnknown} trackColor={{ true: D.gold, false: 'rgba(246,230,207,0.25)' }} thumbColor="#fff" />
            </Row>
          </Row>
          {!timeUnknown && (
            <Row style={{ marginTop: 4 }}>
              <Field value={hh} onChange={setHh} placeholder="HH" max={2} />
              <Field value={min} onChange={setMin} placeholder="MM" max={2} />
              <Chip label="AM" active={!pm} onPress={() => setPm(false)} />
              <Chip label="PM" active={pm} onPress={() => setPm(true)} />
            </Row>
          )}
        </View>
        <View>
          <Txt size={15} color={D.gold}>
            {t('birthPlace')}
          </Txt>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingTop: 6 }}>
            {CITIES.map((c) => (
              <Chip key={c.id} label={c.name[lang]} active={c.id === placeId} onPress={() => setPlaceId(c.id)} />
            ))}
          </ScrollView>
        </View>
        <Button title={t('calculate')} disabled={!dateOk || !timeOk} onPress={calc} />
      </Card>

      {result && (
        <Card style={{ marginTop: 16, alignItems: 'center' }}>
          <Txt size={14} color={D.inkSoft}>
            {t('yourRashi')}
          </Txt>
          <View style={styles.sign}>
            <Txt size={50} color={D.gold} style={{ lineHeight: 64 }}>
              {`${RASHI[result.moonRashi].symbol}\uFE0E`}
            </Txt>
          </View>
          <Txt size={28} weight="bold" color={D.gold}>
            {RASHI[result.moonRashi][lang]}
          </Txt>
          <Txt size={16} color={D.ink} center>
            {t('nakshatra')}: {NAKSHATRA[result.nakshatra][lang]} ({lang === 'hi' ? 'चरण' : 'pada'} {result.pada})
          </Txt>
          <Txt size={14} color={D.inkSoft} center>
            {t('sunSign')}: {RASHI[result.sunRashi][lang]} · {lang === 'hi' ? 'स्वामी' : 'Lord'}: {RASHI[result.moonRashi].lord[lang]}
          </Txt>
          {result.ambiguous ? (
            <Txt size={14} color={D.bad} center style={{ marginTop: 8 }}>
              {lang === 'hi' ? 'उस दिन चंद्रमा ने राशि बदली थी; सटीक राशि के लिए जन्म समय आवश्यक है।' : 'The Moon changed sign that day; the exact rashi needs your birth time.'}
            </Txt>
          ) : null}
          <Button
            title={t('saveToProfile')}
            style={{ marginTop: 16, alignSelf: 'stretch' }}
            onPress={() => {
              setProfile({ rashi: result.moonRashi, nakshatra: result.nakshatra });
              router.back();
            }}
          />
        </Card>
      )}

      <Txt size={18} weight="bold" color={D.gold} style={{ marginTop: 26, marginBottom: 10 }}>
        {t('pickRashi')}
      </Txt>
      <View style={styles.grid}>
        {RASHI.map((r, i) => (
          <Pressable
            key={r.en}
            style={({ pressed }) => [styles.cell, pressed && { backgroundColor: D.goldWash }]}
            accessibilityRole="button"
            onPress={() => {
              setProfile({ rashi: i });
              router.back();
            }}>
            <Txt size={26} color={D.gold}>
              {`${r.symbol}\uFE0E`}
            </Txt>
            <Txt size={14} weight="medium">
              {lang === 'hi' ? r.hi : r.en.split(' (')[0]}
            </Txt>
          </Pressable>
        ))}
      </View>
    </Screen>
  );
}

function Field({ value, onChange, placeholder, max, flex = 1 }: { value: string; onChange: (v: string) => void; placeholder: string; max: number; flex?: number }) {
  return (
    <TextInput
      value={value}
      onChangeText={(v) => onChange(v.replace(/\D/g, '').slice(0, max))}
      placeholder={placeholder}
      placeholderTextColor="rgba(246,230,207,0.4)"
      keyboardType="number-pad"
      style={[styles.input, { flexGrow: flex, flexBasis: 0, minWidth: 0 }]}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    height: 52,
    borderRadius: R.sm,
    borderWidth: 1,
    borderColor: 'rgba(243,199,118,0.35)',
    textAlign: 'center',
    fontFamily: F.ui,
    fontSize: 18,
    color: D.ink,
    backgroundColor: 'rgba(20,8,6,0.6)',
  },
  sign: {
    width: 88,
    height: 88,
    borderRadius: 44,
    marginVertical: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: D.goldWash,
    borderWidth: 1,
    borderColor: 'rgba(243,199,118,0.4)',
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  cell: { width: '23%', flexGrow: 1, alignItems: 'center', paddingVertical: 10, borderRadius: R.md, backgroundColor: D.card, borderWidth: 1, borderColor: D.line },
});
