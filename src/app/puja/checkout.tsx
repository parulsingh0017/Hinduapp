import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Switch, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { formatDateKey, nextWeekdayKey } from '@/components/blocks';
import { Button, Card, Icon, Row, Screen, Txt } from '@/components/ui';
import { pujaById } from '@/data/pujas';
import { NAKSHATRA, RASHI } from '@/lib/astro/names';
import { dateKey } from '@/lib/astro/time';
import { formatINR } from '@/lib/i18n';
import { useApp } from '@/lib/store';
import { C, F, R } from '@/theme';

const PRASAD_FEE = 99;
const GST = 0.18;

export default function Checkout() {
  const { id, pkg } = useLocalSearchParams<{ id: string; pkg: string }>();
  const insets = useSafeAreaInsets();
  const { lang, t, city, profile, setProfile, addBooking } = useApp();
  const puja = pujaById(id);
  const pack = puja?.packages.find((p) => p.id === pkg) ?? puja?.packages[0];
  const [names, setNames] = useState<string[]>(() => Array.from({ length: pack?.people ?? 1 }, (_, i) => (i === 0 ? (profile.name ?? '') : '')));
  const [gotra, setGotra] = useState(profile.gotra ?? '');
  const [wish, setWish] = useState('');
  const [prasad, setPrasad] = useState(false);
  const [paying, setPaying] = useState(false);
  if (!puja || !pack) return <Screen title="—">{null}</Screen>;

  const when = nextWeekdayKey(dateKey(new Date(), city.tz), puja.weekday);
  const subtotal = pack.price + (prasad ? PRASAD_FEE : 0);
  const tax = Math.round(subtotal * GST);
  const total = subtotal + tax;
  const valid = names[0].trim().length > 1 && gotra.trim().length > 1;

  const pay = () => {
    setPaying(true);
    setProfile({ name: names[0].trim(), gotra: gotra.trim() });
    // Payment gateway goes here (see README → Payments). Demo resolves immediately.
    setTimeout(() => {
      const b = addBooking({ pujaId: puja.id, packageId: pack.id, dateKey: when, names: names.map((n) => n.trim()).filter(Boolean), gotra: gotra.trim(), wish: wish.trim(), prasad, amount: total });
      router.replace(`/puja/success?id=${b.id}`);
    }, 900);
  };

  return (
    <View style={{ flex: 1 }}>
      <Screen title={t('sankalpDetails')} subtitle={`${puja.title[lang]} · ${pack.title[lang]}`} bottomInset={150}>
        <Txt size={14} color={C.inkSoft}>
          {t('sankalpHint')}
        </Txt>
        <Card style={{ marginTop: 12, gap: 12 }}>
          {names.map((n, i) => (
            <View key={i}>
              <Txt size={13} color={C.inkSoft}>
                {t('personN')} {i + 1} · {t('name')} {i === 0 ? `(${t('required')})` : ''}
              </Txt>
              <TextInput
                value={n}
                onChangeText={(v) => setNames((arr) => arr.map((x, j) => (j === i ? v : x)))}
                style={styles.input}
                placeholder={lang === 'hi' ? 'पूरा नाम' : 'Full name'}
                placeholderTextColor={C.inkFaint}
              />
            </View>
          ))}
          <View>
            <Txt size={13} color={C.inkSoft}>
              {t('gotra')} ({t('required')})
            </Txt>
            <TextInput
              value={gotra}
              onChangeText={setGotra}
              style={styles.input}
              placeholder={lang === 'hi' ? 'जैसे: कश्यप, भारद्वाज' : 'e.g. Kashyapa, Bharadwaja'}
              placeholderTextColor={C.inkFaint}
            />
            <Pressable onPress={() => setGotra(lang === 'hi' ? 'कश्यप' : 'Kashyapa')}>
              <Txt size={12} color={C.saffron} style={{ marginTop: 4 }}>
                {t('gotraUnknown')}
              </Txt>
            </Pressable>
          </View>
          <View>
            <Txt size={13} color={C.inkSoft}>
              {t('wish')}
            </Txt>
            <TextInput value={wish} onChangeText={setWish} style={[styles.input, { height: 80, textAlignVertical: 'top', paddingTop: 10 }]} multiline />
          </View>
          {profile.rashi !== undefined ? (
            <Row>
              <Icon name="sparkles-outline" size={16} color={C.goldDeep} />
              <Txt size={13} color={C.inkSoft}>
                {RASHI[profile.rashi][lang]}
                {profile.nakshatra !== undefined ? ` · ${NAKSHATRA[profile.nakshatra][lang]}` : ''} {lang === 'hi' ? 'संकल्प में जोड़ा जाएगा' : 'will be included in the sankalp'}
              </Txt>
            </Row>
          ) : null}
        </Card>

        <Card style={{ marginTop: 12 }}>
          <Row style={{ justifyContent: 'space-between' }}>
            <Txt size={15} style={{ flex: 1 }}>
              {t('prasad')}
            </Txt>
            <Switch value={prasad} onValueChange={setPrasad} trackColor={{ true: C.saffron, false: C.line }} thumbColor="#fff" />
          </Row>
        </Card>

        <Card style={{ marginTop: 12 }}>
          <Txt size={17} weight="bold" color={C.primaryDeep}>
            {t('review')}
          </Txt>
          <Sum k={formatDateKey(when, lang)} v="" />
          <Sum k={`${puja.title[lang]} (${pack.title[lang]})`} v={formatINR(pack.price)} />
          {prasad ? <Sum k={t('prasad').replace(/\s*\(.*\)/, '')} v={formatINR(PRASAD_FEE)} /> : null}
          <Sum k="GST 18%" v={formatINR(tax)} />
          <View style={{ height: 1, backgroundColor: C.line, marginVertical: 8 }} />
          <Sum k={t('total')} v={formatINR(total)} bold />
        </Card>
      </Screen>

      {/* Pinned footer: always visible above the home indicator, never inside the scroll. */}
      <View style={[styles.bottom, { paddingBottom: insets.bottom + 12 }]}>
        {!valid ? (
          <Txt size={13} color={C.inkSoft} center style={{ marginBottom: 8 }}>
            {lang === 'hi' ? 'आगे बढ़ने के लिए नाम और गोत्र भरें' : 'Fill in name and gotra to continue'}
          </Txt>
        ) : null}
        <Button title={paying ? '…' : `${t('pay')} ${formatINR(total)}`} disabled={!valid || paying} onPress={pay} />
        <Txt size={12} color={C.inkSoft} center style={{ marginTop: 6 }}>
          {t('paymentDemo')}
        </Txt>
      </View>
    </View>
  );
}

function Sum({ k, v, bold }: { k: string; v: string; bold?: boolean }) {
  return (
    <Row style={{ justifyContent: 'space-between', paddingVertical: 4 }}>
      <Txt size={14} weight={bold ? 'bold' : 'regular'} color={bold ? C.ink : C.inkSoft} style={{ flex: 1 }}>
        {k}
      </Txt>
      <Txt size={bold ? 18 : 14} weight={bold ? 'bold' : 'medium'}>
        {v}
      </Txt>
    </Row>
  );
}

const styles = StyleSheet.create({
  input: { marginTop: 4, height: 46, borderRadius: R.sm, borderWidth: 1, borderColor: C.line, paddingHorizontal: 12, fontFamily: F.ui, fontSize: 16, color: C.ink, backgroundColor: '#FFFDF9' },
  bottom: { position: 'absolute', left: 0, right: 0, bottom: 0, padding: 16, backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: C.line },
});
