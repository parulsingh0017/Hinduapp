import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DeityArt } from '@/components/Art';
import { formatDateKey, nextWeekdayKey } from '@/components/blocks';
import { Icon, IconBtn, Row, Txt } from '@/components/ui';
import { deityById } from '@/data/deities';
import { GEN_PUJA_CARDS } from '@/data/generated-assets';
import { HOW_IT_WORKS, PUJAS } from '@/data/pujas';
import { dateKey } from '@/lib/astro/time';
import { formatINR } from '@/lib/i18n';
import { useApp } from '@/lib/store';
import { C, R, shadow } from '@/theme';

const HERO = require('../../../assets/icons3d/card-epuja-shiv.png');

/** Temple pujas in your name: a "how it works" hero, then every puja with its next date and price. */
export default function PujaList() {
  const insets = useSafeAreaInsets();
  const { city, lang } = useApp();
  const hi = lang === 'hi';
  const key = dateKey(new Date(), city.tz);
  const [how, setHow] = useState(false);
  const sorted = [...PUJAS].sort((a, b) => (nextWeekdayKey(key, a.weekday) < nextWeekdayKey(key, b.weekday) ? -1 : 1));

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 40 + insets.bottom }}>
        <Pressable onPress={() => setHow(!how)}>
          <Image source={HERO} style={{ width: '100%', height: 300 }} contentFit="cover" />
          <LinearGradient colors={['rgba(0,0,0,0.45)', 'rgba(0,0,0,0)', 'rgba(0,0,0,0.6)']} style={StyleSheet.absoluteFill} />
          <View style={styles.play}>
            <Icon name={how ? 'close' : 'play'} size={30} color={C.primary} />
          </View>
          <Txt size={16} weight="medium" color="#fff" center style={styles.heroLine}>
            {hi ? 'पूजा बुक करना कैसे काम करता है, देखें' : 'See how booking a puja works'}
          </Txt>
        </Pressable>
        <Row style={[styles.top, { paddingTop: insets.top + 6 }]}>
          <IconBtn name="chevron-back" color="#fff" bg="rgba(0,0,0,0.35)" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} label="back" />
          <Txt
            size={18}
            weight="bold"
            color="#fff"
            style={{
              flex: 1,
              marginLeft: 8,
              textShadowColor: 'rgba(0,0,0,0.7)',
              textShadowRadius: 6,
            }}>
            {hi ? 'मंदिर पूजा बुक करें' : 'Book a temple puja'}
          </Txt>
        </Row>

        <View style={styles.sheet}>
          <View style={styles.grabber} />
          <Txt size={22} weight="bold" color={C.primaryDeep} center>
            {hi ? 'घर बैठे मंदिर की पूजा बुक करें' : 'Book a temple puja from home'}
          </Txt>
          {how ? (
            <View style={styles.how}>
              {HOW_IT_WORKS.map((h, i) => (
                <Row key={h.en} gap={10} style={{ alignItems: 'flex-start' }}>
                  <View style={styles.num}>
                    <Txt size={13} weight="bold" color={C.primary}>
                      {i + 1}
                    </Txt>
                  </View>
                  <Txt size={14} style={{ flex: 1 }}>
                    {h[lang]}
                  </Txt>
                </Row>
              ))}
            </View>
          ) : null}

          <View style={{ gap: 14, marginTop: 16 }}>
            {sorted.map((p, i) => {
              const d = deityById(p.deityId);
              const next = nextWeekdayKey(key, p.weekday);
              return (
                <Pressable key={p.id} onPress={() => router.push(`/puja/${p.id}`)} style={[styles.card, shadow]}>
                  {GEN_PUJA_CARDS[p.id] ? (
                    <Image source={GEN_PUJA_CARDS[p.id]} style={{ width: 120, height: 140 }} contentFit="cover" />
                  ) : (
                    <DeityArt deityId={p.deityId} width={120} height={140} radius={0} variant={i} />
                  )}
                  <View style={{ flex: 1, padding: 12, gap: 2 }}>
                    <Txt size={12} color={C.inkSoft}>
                      {d?.name[lang]} {hi ? 'के लिए पूजा' : 'puja'}
                    </Txt>
                    <Txt size={16} weight="bold" numberOfLines={2}>
                      {p.title[lang]}
                    </Txt>
                    <Row gap={4} style={{ alignItems: 'center' }}>
                      <Icon name="calendar-outline" size={13} color={C.goldDeep} />
                      <Txt size={12} color={C.goldDeep}>
                        {next === key ? (hi ? 'आज' : 'Today') : formatDateKey(next, lang)}
                      </Txt>
                    </Row>
                    <Row
                      style={{
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginTop: 'auto',
                      }}>
                      <Txt size={15} weight="bold">
                        {formatINR(p.packages[0].price)}{' '}
                        <Txt size={12} color={C.inkSoft}>
                          {hi ? 'से आगे' : 'onwards'}
                        </Txt>
                      </Txt>
                      <View style={styles.go}>
                        <Icon name="arrow-forward" size={16} color="#fff" />
                      </View>
                    </Row>
                  </View>
                </Pressable>
              );
            })}
          </View>
          <Txt size={12} color={C.inkFaint} style={{ marginTop: 16 }}>
            {hi ? 'मंदिरों के नाम उदाहरण हैं; साझेदारी के बाद वास्तविक मंदिर जोड़े जाएँगे।' : 'Venues are placeholders until temple partnerships are signed.'}
          </Txt>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  top: {
    position: 'absolute',
    left: 12,
    right: 12,
    top: 0,
    alignItems: 'center',
  },
  play: {
    position: 'absolute',
    top: 115,
    alignSelf: 'center',
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(255,255,255,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroLine: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 40,
    textShadowColor: 'rgba(0,0,0,0.7)',
    textShadowRadius: 6,
  },
  sheet: {
    marginTop: -24,
    backgroundColor: C.bg,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 16,
  },
  grabber: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: C.line,
    marginBottom: 12,
  },
  how: {
    marginTop: 14,
    gap: 10,
    backgroundColor: C.goldSoft,
    borderRadius: R.md,
    padding: 14,
  },
  num: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    flexDirection: 'row',
    backgroundColor: C.card,
    borderRadius: R.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: C.line,
    minHeight: 140,
  },
  go: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: C.saffron,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
