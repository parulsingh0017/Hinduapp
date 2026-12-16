import { useLocalSearchParams } from 'expo-router';
import { useMemo, useRef, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import type { ScrollViewInstance } from 'react-native';

import { formatDateKey } from '@/components/blocks';
import { MoonPhase } from '@/components/MoonPhase';
import { Card, Chip, D, IconBtn, Row, Screen, Section, Txt } from '@/components/ui';
import { karanaName, MASA, NAKSHATRA, PAKSHA, RASHI, RITU, tithiName, YOGA } from '@/lib/astro/names';
import { elongation, type TimeWindow } from '@/lib/astro/panchang';
import { addDaysToKey, dateKey, formatTime } from '@/lib/astro/time';
import { useApp } from '@/lib/store';
import { currentTithi, panchangFor, useNow } from '@/lib/usePanchang';
import { R } from '@/theme';

const CHOG: Record<string, { hi: string; en: string; good: boolean }> = {
  amrit: { hi: 'अमृत', en: 'Amrit', good: true },
  shubh: { hi: 'शुभ', en: 'Shubh', good: true },
  labh: { hi: 'लाभ', en: 'Labh', good: true },
  char: { hi: 'चर', en: 'Char', good: true },
  udveg: { hi: 'उद्वेग', en: 'Udveg', good: false },
  kaal: { hi: 'काल', en: 'Kaal', good: false },
  rog: { hi: 'रोग', en: 'Rog', good: false },
};

export default function PanchangScreen() {
  const { lang, t, city } = useApp();
  const params = useLocalSearchParams<{ section?: string }>();
  const now = useNow();
  const todayKey = dateKey(now, city.tz);
  const [key, setKey] = useState(todayKey);
  const p = useMemo(() => panchangFor(key, city), [key, city]);
  const isToday = key === todayKey;
  const tithi = isToday ? currentTithi(p, now) : { value: p.tithi.value, ends: p.tithi.ends, started: null };
  const e = elongation(isToday ? now : (p.sunrise ?? now));
  const tithiProgress = ((e % 12) / 12) * 100;
  const [chogTab, setChogTab] = useState<'day' | 'night'>('day');
  const scroll = useRef<ScrollViewInstance>(null);
  const tm = (d: Date | null | undefined) => formatTime(d, city.tz);
  const win = (w: TimeWindow | null) => (w ? `${tm(w.start)} – ${tm(w.end)}` : '—');

  const body = (
    <>
      <Row style={{ justifyContent: 'space-between' }}>
        <IconBtn name="chevron-back-circle-outline" color={D.gold} size={34} onPress={() => setKey(addDaysToKey(key, -1))} label="previous day" />
        <View style={{ alignItems: 'center' }}>
          <Txt size={19} weight="bold" color={D.ink}>
            {formatDateKey(key, lang)}
          </Txt>
          {!isToday ? (
            <Txt size={14} weight="bold" color={D.gold} onPress={() => setKey(todayKey)}>
              {t('today')} →
            </Txt>
          ) : (
            <Txt size={14} color={D.inkSoft}>
              {city.name[lang]}
            </Txt>
          )}
        </View>
        <IconBtn name="chevron-forward-circle-outline" color={D.gold} size={34} onPress={() => setKey(addDaysToKey(key, 1))} label="next day" />
      </Row>

      <Card style={{ marginTop: 12 }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <Txt size={24} weight="bold" color={D.gold}>
            {tithiName(tithi.value)[lang]}
          </Txt>
          <Txt size={13} color={D.inkSoft} style={{ flexShrink: 1, textAlign: 'right', marginLeft: 8 }}>
            {tithi.ends ? `${tm(tithi.ends)} ${formatDateKey(dateKey(tithi.ends, city.tz), lang, false)} ${t('until')}` : ''}
          </Txt>
        </Row>
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${tithiProgress}%` }]} />
        </View>
      </Card>

      <Card style={{ marginTop: 12, flexDirection: 'row', alignItems: 'center', gap: 16 }}>
        <MoonPhase elongation={e} size={76} lit="#F3D9A0" dark="#3A2314" />
        <View style={{ flex: 1, gap: 8 }}>
          <Row style={{ justifyContent: 'space-between' }}>
            <Kv k={t('paksha')} v={(tithi.value <= 15 ? PAKSHA.shukla : PAKSHA.krishna)[lang]} />
            <Kv k={`${t('masa')} (${t('purnimanta')})`} v={`${p.adhikMasa ? t('adhik') + ' ' : ''}${MASA[p.masaPurnimanta][lang]}`} />
          </Row>
          <Row style={{ justifyContent: 'space-between' }}>
            <Kv k={t('vikramSamvat')} v={String(p.vikramSamvat)} />
            <Kv k={`${t('masa')} (${t('amanta')})`} v={MASA[p.masaAmanta][lang]} />
          </Row>
        </View>
      </Card>

      <Card style={{ marginTop: 12 }}>
        <Row style={{ flexWrap: 'wrap', rowGap: 14, justifyContent: 'space-between' }}>
          <Time label={t('sunrise')} v={tm(p.sunrise)} icon="☀️" />
          <Time label={t('sunset')} v={tm(p.sunset)} icon="🌇" />
          <Time label={t('moonrise')} v={tm(p.moonrise)} icon="🌙" />
          <Time label={t('moonset')} v={tm(p.moonset)} icon="🌘" />
        </Row>
      </Card>

      <Section title={t('panchang')} />
      <Card style={{ paddingVertical: 4 }}>
        <Line k={t('tithi')} v={tithiName(p.tithi.value)[lang]} until={p.tithi.ends} then={tithiName(p.nextTithi.value)[lang]} tz={city.tz} />
        <Line k={t('nakshatra')} v={NAKSHATRA[p.nakshatra.value][lang]} until={p.nakshatra.ends} then={NAKSHATRA[(p.nakshatra.value + 1) % 27][lang]} tz={city.tz} />
        <Line k={t('yoga')} v={YOGA[p.yoga.value][lang]} until={p.yoga.ends} then={YOGA[(p.yoga.value + 1) % 27][lang]} tz={city.tz} />
        <Line k={t('karana')} v={karanaName(p.karana.value)[lang]} until={p.karana.ends} then={karanaName((p.karana.value + 1) % 60)[lang]} tz={city.tz} />
        <Line k={t('moonSign')} v={RASHI[p.moonRashi][lang]} tz={city.tz} />
        <Line k={t('sunSign')} v={RASHI[p.sunRashi][lang]} tz={city.tz} />
        <Line k={t('ritu')} v={RITU[p.ritu][lang]} tz={city.tz} />
        <Line k={t('shakaSamvat')} v={String(p.shakaSamvat)} tz={city.tz} last />
      </Card>

      <View onLayout={(ev) => params.section === 'muhurat' && scroll.current?.scrollTo({ y: ev.nativeEvent.layout.y - 10, animated: true })}>
        <Section title={t('auspicious')} />
      </View>
      <Card style={{ paddingVertical: 4 }}>
        <Line k={t('brahmaMuhurta')} v={win(p.brahmaMuhurta)} tz={city.tz} good />
        <Line k={t('abhijit')} v={p.abhijit ? win(p.abhijit) : lang === 'hi' ? 'बुधवार को नहीं' : 'Not on Wednesdays'} tz={city.tz} good last />
      </Card>

      <View onLayout={(ev) => params.section === 'kaal' && scroll.current?.scrollTo({ y: ev.nativeEvent.layout.y - 10, animated: true })}>
        <Section title={t('inauspicious')} />
      </View>
      <Card style={{ paddingVertical: 4 }}>
        <Line k={t('rahuKaal')} v={win(p.rahuKaal)} tz={city.tz} bad />
        <Line k={t('yamaganda')} v={win(p.yamaganda)} tz={city.tz} bad />
        <Line k={t('gulika')} v={win(p.gulika)} tz={city.tz} bad last />
      </Card>

      {p.choghadiya ? (
        <>
          <Section title={t('choghadiya')} />
          <Row style={{ marginBottom: 10 }}>
            <Chip label={t('day')} active={chogTab === 'day'} onPress={() => setChogTab('day')} />
            <Chip label={t('night')} active={chogTab === 'night'} onPress={() => setChogTab('night')} />
          </Row>
          <Card style={{ paddingVertical: 4 }}>
            {p.choghadiya[chogTab].map((c, i) => {
              const active = isToday && now >= c.start && now < c.end;
              return (
                <Row key={i} style={[styles.chogRow, i < 7 && styles.border, active && styles.chogActive]}>
                  <View style={[styles.dot, { backgroundColor: CHOG[c.kind].good ? D.good : D.bad }]} />
                  <Txt size={16} weight={active ? 'bold' : 'medium'} color={active ? D.gold : D.ink} style={{ flex: 1 }}>
                    {CHOG[c.kind][lang]}
                    {active ? `  · ${t('current')}` : ''}
                  </Txt>
                  <Txt size={15} color={active ? D.ink : D.inkSoft}>
                    {tm(c.start)} – {tm(c.end)}
                  </Txt>
                </Row>
              );
            })}
          </Card>
        </>
      ) : null}
      <Txt size={12} color={D.inkFaint} style={{ marginTop: 16 }}>
        {lang === 'hi'
          ? 'आपके शहर के सूर्योदय के अनुसार गणना (लाहिड़ी अयनांश, दृक् पंचांग)।'
          : 'Calculated for sunrise in your city (Lahiri ayanamsa, drik panchang).'}
      </Txt>
    </>
  );

  return (
    <Screen title={t('todaysPanchang')} scroll={false} tone="dark">
      <ScrollView ref={scroll} contentContainerStyle={{ padding: 16, paddingBottom: 48 }}>
        {body}
      </ScrollView>
    </Screen>
  );
}

function Kv({ k, v }: { k: string; v: string }) {
  return (
    <View style={{ flex: 1 }}>
      <Txt size={17} weight="bold" color={D.ink}>
        {v}
      </Txt>
      <Txt size={13} color={D.goldMuted}>
        {k}
      </Txt>
    </View>
  );
}

function Time({ label, v, icon }: { label: string; v: string; icon: string }) {
  return (
    <View style={{ width: '46%', flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <Txt size={20}>{icon}</Txt>
      <View>
        <Txt size={13} color={D.goldMuted}>
          {label}
        </Txt>
        <Txt size={18} weight="bold">
          {v}
        </Txt>
      </View>
    </View>
  );
}

function Line({ k, v, until, then, tz, last, good, bad }: { k: string; v: string; until?: Date | null; then?: string; tz: string; last?: boolean; good?: boolean; bad?: boolean }) {
  const { t } = useApp();
  return (
    <View style={[styles.line, !last && styles.border]}>
      <Txt size={15} color={D.inkSoft} style={{ width: 124 }}>
        {k}
      </Txt>
      <View style={{ flex: 1 }}>
        <Txt size={16} weight="bold" color={good ? D.good : bad ? D.bad : D.ink}>
          {v}
        </Txt>
        {until ? (
          <Txt size={13} color={D.inkSoft}>
            {formatTime(until, tz)} {t('until')}
            {then ? `, ${t('then')} ${then}` : ''}
          </Txt>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  track: { height: 6, backgroundColor: 'rgba(243,199,118,0.15)', borderRadius: 3, marginTop: 12, overflow: 'hidden' },
  fill: { height: 6, backgroundColor: D.gold, borderRadius: 3 },
  line: { flexDirection: 'row', paddingVertical: 12 },
  border: { borderBottomWidth: 1, borderBottomColor: D.lineSoft },
  chogRow: { paddingVertical: 12, paddingHorizontal: 8 },
  chogActive: { backgroundColor: D.goldWash, borderRadius: R.sm, borderBottomColor: 'transparent' },
  dot: { width: 10, height: 10, borderRadius: 5 },
});
