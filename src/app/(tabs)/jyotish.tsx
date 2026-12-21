import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MoonPhase } from '@/components/MoonPhase';
import { Button, Card, D, Icon, Row, Section, ToneContext, Txt } from '@/components/ui';
import { NAKSHATRA, RASHI } from '@/lib/astro/names';
import { elongation } from '@/lib/astro/panchang';
import { dailyReading } from '@/lib/astro/rashifal';
import { formatTime, zonedToUtc, parseDateKey } from '@/lib/astro/time';
import { useApp } from '@/lib/store';
import { useTodayPanchang } from '@/lib/usePanchang';
import { R, TAB_CLEARANCE } from '@/theme';

const CHOG_NAMES: Record<string, { hi: string; en: string; good: boolean }> = {
  amrit: { hi: 'अमृत', en: 'Amrit', good: true },
  shubh: { hi: 'शुभ', en: 'Shubh', good: true },
  labh: { hi: 'लाभ', en: 'Labh', good: true },
  char: { hi: 'चर', en: 'Char', good: true },
  udveg: { hi: 'उद्वेग', en: 'Udveg', good: false },
  kaal: { hi: 'काल', en: 'Kaal', good: false },
  rog: { hi: 'रोग', en: 'Rog', good: false },
};

export default function Jyotish() {
  const insets = useSafeAreaInsets();
  const { lang, t, city, profile } = useApp();
  const { now, key, p } = useTodayPanchang(city);
  const [viewing, setViewing] = useState<number | undefined>(profile.rashi);
  const rashi = viewing ?? profile.rashi;

  const noon = useMemo(() => {
    const { y, m, d } = parseDateKey(key);
    return zonedToUtc(y, m, d, 12, 0, city.tz);
  }, [key, city.tz]);
  const reading = rashi !== undefined ? dailyReading(rashi, noon, p.weekday) : null;

  const chog = p.choghadiya ? [...p.choghadiya.day, ...p.choghadiya.night].find((c) => now >= c.start && now < c.end) : null;

  return (
    <ToneContext.Provider value="dark">
      <View style={{ flex: 1, backgroundColor: D.bg }}>
        <ScrollView contentContainerStyle={{ paddingBottom: TAB_CLEARANCE }} showsVerticalScrollIndicator={false}>
          <LinearGradient colors={['#3B1A0B', '#140806']} style={[styles.hero, { paddingTop: insets.top + 16 }]}>
            <View style={styles.moon} pointerEvents="none">
              <View style={styles.moonGlow} />
              <MoonPhase elongation={elongation(now)} size={92} lit="#F3D9A0" dark="#3A2314" />
            </View>
            <Txt size={30} weight="bold" color={D.ink}>
              {t('jyotish')}
            </Txt>
            <Txt size={15} color={D.gold} style={{ marginRight: 128 }}>
              {t('moonIn')} {RASHI[p.moonRashi][lang]} · {NAKSHATRA[p.nakshatra.value][lang]}
            </Txt>
            {chog ? (
              <View style={[styles.chogNow, { borderColor: CHOG_NAMES[chog.kind].good ? 'rgba(127,211,154,0.6)' : 'rgba(255,138,122,0.6)' }]}>
                <View style={[styles.chogDot, { backgroundColor: CHOG_NAMES[chog.kind].good ? D.good : D.bad }]} />
                <Txt size={14} color={D.ink}>
                  {t('choghadiya')} {t('current')}:{' '}
                  <Txt size={14} weight="bold" color={CHOG_NAMES[chog.kind].good ? D.good : D.bad}>
                    {CHOG_NAMES[chog.kind][lang]}
                  </Txt>{' '}
                  · {formatTime(chog.end, city.tz)} {t('until')}
                </Txt>
              </View>
            ) : null}
          </LinearGradient>

          <View style={{ paddingHorizontal: 16 }}>
            {rashi === undefined ? (
              <Card style={{ marginTop: 4, alignItems: 'center' }}>
                <Txt size={22} weight="bold" color={D.gold} center>
                  {t('dontKnowRashi')}
                </Txt>
                <Txt size={15} color={D.inkSoft} center style={{ marginVertical: 8 }}>
                  {t('dontKnowRashiBody')}
                </Txt>
                <Button title={t('findRashi')} onPress={() => router.push('/rashi-finder')} style={{ alignSelf: 'stretch' }} />
              </Card>
            ) : (
              reading && (
                <Card style={{ marginTop: 4 }}>
                  <Row style={{ justifyContent: 'space-between' }}>
                    <Row>
                      <View style={styles.sign}>
                        <Txt size={28} color={D.gold}>
                          {`${RASHI[rashi].symbol}\uFE0E`}
                        </Txt>
                      </View>
                      <View>
                        <Txt size={14} color={D.inkSoft}>
                          {t('todayFor')}
                        </Txt>
                        <Txt size={21} weight="bold" color={D.gold}>
                          {RASHI[rashi][lang]}
                        </Txt>
                      </View>
                    </Row>
                    <Row gap={2}>
                      {[1, 2, 3, 4, 5].map((i) => (
                        <Icon key={i} name={i <= reading.score ? 'star' : 'star-outline'} size={17} color={D.gold} />
                      ))}
                    </Row>
                  </Row>
                  <Txt size={19} weight="bold" style={{ marginTop: 14 }}>
                    {reading.headline[lang]}
                  </Txt>
                  <Txt size={16} color={D.inkSoft} style={{ marginTop: 4, lineHeight: 25 }}>
                    {reading.body[lang]}
                  </Txt>
                  <View style={styles.facts}>
                    <Fact label={t('focus')} value={reading.focus[lang]} />
                    <Fact label={t('luckyColor')} value={reading.luckyColor[lang]} />
                    <Fact label={t('luckyNumber')} value={String(reading.luckyNumber)} />
                  </View>
                  <Txt size={13} color={D.inkFaint} style={{ marginTop: 10 }}>
                    {t('moonIn')} {RASHI[(rashi + reading.house - 1) % 12][lang]} ({reading.house} {t('house')}). {t('gocharNote')}
                  </Txt>
                </Card>
              )
            )}

            <Section title={t('pickRashi')} />
            <View style={styles.grid}>
              {RASHI.map((r, i) => (
                <Pressable
                  key={r.en}
                  onPress={() => setViewing(i)}
                  style={[styles.rashiCell, rashi === i && styles.rashiActive]}
                  accessibilityRole="button"
                  accessibilityState={{ selected: rashi === i }}>
                  <Txt size={26} color={rashi === i ? D.bg : D.gold}>
                    {`${r.symbol}\uFE0E`}
                  </Txt>
                  <Txt size={14} weight={rashi === i ? 'bold' : 'medium'} color={rashi === i ? D.bg : D.ink}>
                    {lang === 'hi' ? r.hi : r.en.split(' (')[0]}
                  </Txt>
                  {i === profile.rashi ? <View style={[styles.mine, rashi === i && { backgroundColor: D.bg }]} /> : null}
                </Pressable>
              ))}
            </View>

            <Row style={{ marginTop: 16 }} gap={12}>
              <Button title={t('findRashi')} variant="outline" icon="sparkles-outline" onPress={() => router.push('/rashi-finder')} style={{ flex: 1 }} />
              <Button title={t('panchang')} variant="outline" icon="calendar-outline" onPress={() => router.push('/panchang')} style={{ flex: 1 }} />
            </Row>
          </View>
        </ScrollView>
      </View>
    </ToneContext.Provider>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flex: 1 }}>
      <Txt size={13} color={D.goldMuted}>
        {label}
      </Txt>
      <Txt size={15} weight="bold">
        {value}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { paddingHorizontal: 16, paddingBottom: 24, overflow: 'hidden' },
  moon: { position: 'absolute', right: 22, bottom: 22, width: 92, height: 92, alignItems: 'center', justifyContent: 'center' },
  moonGlow: { position: 'absolute', width: 124, height: 124, borderRadius: 62, backgroundColor: 'rgba(243,199,118,0.07)', borderWidth: 1, borderColor: 'rgba(243,199,118,0.12)' },
  chogNow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    alignSelf: 'flex-start',
    marginTop: 14,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: R.pill,
    borderWidth: 1,
    backgroundColor: 'rgba(20,8,6,0.55)',
    maxWidth: '68%',
  },
  chogDot: { width: 8, height: 8, borderRadius: 4 },
  sign: { width: 54, height: 54, borderRadius: 27, backgroundColor: D.goldWash, borderWidth: 1, borderColor: 'rgba(243,199,118,0.35)', alignItems: 'center', justifyContent: 'center' },
  facts: { flexDirection: 'row', gap: 8, marginTop: 14, padding: 12, backgroundColor: D.goldWash, borderRadius: R.md },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  rashiCell: { width: '23%', flexGrow: 1, alignItems: 'center', paddingVertical: 10, borderRadius: R.md, backgroundColor: D.card, borderWidth: 1, borderColor: D.line },
  rashiActive: { backgroundColor: D.gold, borderColor: D.gold },
  mine: { position: 'absolute', top: 6, right: 6, width: 8, height: 8, borderRadius: 4, backgroundColor: D.gold },
});
