import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { Pressable, ScrollView, Share, StyleSheet, View } from 'react-native';
import type { ScrollViewInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DeityArt } from '@/components/Art';
import { formatDateKey, nextWeekdayKey } from '@/components/blocks';
import { Button, Card, Icon, IconBtn, Row, Screen, Tabs, Txt } from '@/components/ui';
import { HOW_IT_WORKS, pujaById } from '@/data/pujas';
import { dateKey } from '@/lib/astro/time';
import { formatINR } from '@/lib/i18n';
import { useApp } from '@/lib/store';
import { BRAND, C, R } from '@/theme';

type Tab = 'packages' | 'how' | 'benefits';

export default function PujaDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { lang, t, city, profile } = useApp();
  const puja = pujaById(id);
  const [pkg, setPkg] = useState(puja?.packages[0].id ?? 'single');
  const [tab, setTab] = useState<Tab>('packages');
  const scroll = useRef<ScrollViewInstance>(null);
  const offsets = useRef<Record<Tab, number>>({ packages: 0, how: 0, benefits: 0 });
  if (!puja) return <Screen title="—">{null}</Screen>;
  const selected = puja.packages.find((p) => p.id === pkg)!;
  const nextKey = nextWeekdayKey(dateKey(new Date(), city.tz), puja.weekday);

  const goContinue = () => {
    const target = `/puja/checkout?id=${puja.id}&pkg=${pkg}`;
    if (!profile.phone) router.push(`/login?next=${encodeURIComponent(target)}`);
    else router.push(target as never);
  };

  return (
    <Screen
      title={puja.title[lang]}
      subtitle={puja.subtitle[lang]}
      scroll={false}
      right={<IconBtn name="share-social-outline" color={C.primary} onPress={() => Share.share({ message: `${puja.title[lang]} · ${BRAND.name[lang]}` })} />}>
      <Tabs
        tabs={[
          { key: 'packages', label: t('priceOptions') },
          { key: 'how', label: t('howItWorks') },
          { key: 'benefits', label: t('benefits') },
        ]}
        value={tab}
        onChange={(k) => {
          setTab(k);
          scroll.current?.scrollTo({ y: offsets.current[k] - 8, animated: true });
        }}
      />
      <View style={styles.banner}>
        <Icon name="time-outline" size={16} color={C.good} />
        <Txt size={13} color={C.ink}>
          {lang === 'hi' ? 'पूजा' : 'Puja on'} <Txt size={13} weight="bold">{formatDateKey(nextKey, lang)}</Txt>{lang === 'hi' ? ' को होगी' : ''}
        </Txt>
      </View>
      <ScrollView ref={scroll} contentContainerStyle={{ padding: 16, paddingBottom: 140 }}>
        <DeityArt deityId={puja.deityId} width={1000} height={200} radius={20} style={{ width: '100%' }} variant={2} />
        <Txt size={15} style={{ marginTop: 12 }}>
          {puja.about[lang]}
        </Txt>
        <Row style={{ marginTop: 14, justifyContent: 'space-around' }}>
          <Feature icon="videocam-outline" text={lang === 'hi' ? '48 घंटे में वीडियो' : 'Video in 48 hours'} />
          <Feature icon="location-outline" text={puja.venue[lang]} />
          <Feature icon="ribbon-outline" text={lang === 'hi' ? 'अनुभवी पंडित' : 'Experienced pandits'} />
        </Row>

        <View onLayout={(e) => {
            offsets.current.packages = e.nativeEvent.layout.y;
          }}>
          <Txt size={20} weight="bold" color={C.primaryDeep} style={{ marginTop: 24, marginBottom: 12 }}>
            {t('chooseOption')}
          </Txt>
        </View>
        <View style={{ gap: 12 }}>
          {puja.packages.map((p) => {
            const on = p.id === pkg;
            return (
              <Pressable key={p.id} onPress={() => setPkg(p.id)} style={[styles.pkg, on && styles.pkgOn]}>
                <View style={styles.people}>
                  {Array.from({ length: Math.min(p.people, 4) }, (_, i) => (
                    <Icon key={i} name="person" size={p.people > 2 ? 16 : 22} color={C.primary} />
                  ))}
                </View>
                <View style={{ flex: 1 }}>
                  <Txt size={17} weight="bold">
                    {p.title[lang]}
                  </Txt>
                  <Txt size={13} color={C.inkSoft}>
                    {p.subtitle[lang]}
                  </Txt>
                  <Row style={{ justifyContent: 'space-between', marginTop: 8 }}>
                    <Txt size={20} weight="bold">
                      {formatINR(p.price)}
                    </Txt>
                    <View style={[styles.selBtn, on && { backgroundColor: C.saffron }]}>
                      <Txt size={14} weight="bold" color={on ? '#fff' : C.saffron}>
                        {on ? `${t('selected')} ✓` : t('select')}
                      </Txt>
                    </View>
                  </Row>
                </View>
              </Pressable>
            );
          })}
        </View>

        <View onLayout={(e) => {
            offsets.current.how = e.nativeEvent.layout.y;
          }}>
          <Txt size={20} weight="bold" color={C.primaryDeep} style={{ marginTop: 28, marginBottom: 12 }}>
            {t('howItWorks')}
          </Txt>
        </View>
        <Card>
          {HOW_IT_WORKS.map((s, i) => (
            <Row key={i} style={{ alignItems: 'flex-start', marginBottom: i < HOW_IT_WORKS.length - 1 ? 14 : 0 }} gap={12}>
              <View style={styles.step}>
                <Txt size={14} weight="bold" color="#fff">
                  {i + 1}
                </Txt>
              </View>
              <Txt size={15} style={{ flex: 1 }}>
                {s[lang]}
              </Txt>
            </Row>
          ))}
        </Card>

        <View onLayout={(e) => {
            offsets.current.benefits = e.nativeEvent.layout.y;
          }}>
          <Txt size={20} weight="bold" color={C.primaryDeep} style={{ marginTop: 28, marginBottom: 12 }}>
            {t('benefits')}
          </Txt>
        </View>
        <Card>
          {puja.benefits.map((b, i) => (
            <Row key={i} style={{ paddingVertical: 6 }}>
              <Icon name="sparkles" size={18} color={C.gold} />
              <Txt size={15}>{b[lang]}</Txt>
            </Row>
          ))}
        </Card>
      </ScrollView>

      <View style={[styles.bottom, { paddingBottom: insets.bottom + 12 }]}>
        <View style={{ flex: 1 }}>
          <Txt size={13} color={C.inkSoft} numberOfLines={1}>
            {puja.title[lang]}
          </Txt>
          <Txt size={22} weight="bold">
            {formatINR(selected.price)} <Txt size={13} color={C.inkSoft}>{t('plusTaxes')}</Txt>
          </Txt>
        </View>
        <Button title={t('continue')} onPress={goContinue} variant="primary" style={{ paddingHorizontal: 28 }} />
      </View>
    </Screen>
  );
}

function Feature({ icon, text }: { icon: 'videocam-outline' | 'location-outline' | 'ribbon-outline'; text: string }) {
  return (
    <View style={{ alignItems: 'center', width: '32%', gap: 4 }}>
      <Icon name={icon} size={26} color={C.saffron} />
      <Txt size={12} center color={C.inkSoft}>
        {text}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: C.goldSoft, paddingVertical: 8 },
  pkg: { flexDirection: 'row', gap: 14, padding: 14, borderRadius: R.lg, borderWidth: 1.5, borderColor: C.line, backgroundColor: C.card },
  pkgOn: { borderColor: C.saffron, backgroundColor: '#FFF6EA' },
  people: { width: 72, height: 72, borderRadius: 14, backgroundColor: C.primarySoft, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', alignContent: 'center' },
  selBtn: { borderWidth: 1.5, borderColor: C.saffron, borderRadius: R.pill, paddingHorizontal: 16, paddingVertical: 6 },
  step: { width: 26, height: 26, borderRadius: 13, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center' },
  bottom: { position: 'absolute', left: 0, right: 0, bottom: 0, flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: C.line },
});
