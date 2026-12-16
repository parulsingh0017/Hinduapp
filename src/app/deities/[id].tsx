import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { DeityArt } from '@/components/Art';
import { nextWeekdayKey, PujaCard, TrackCard } from '@/components/blocks';
import { Button, Card, D, FavButton, Row, Screen, Tabs, Txt } from '@/components/ui';
import { deityById } from '@/data/deities';
import { deityImages } from '@/data/visuals';
import { PUJAS } from '@/data/pujas';
import { TRACKS } from '@/data/tracks';
import { WEEKDAY } from '@/lib/astro/names';
import { dateKey } from '@/lib/astro/time';
import { useApp } from '@/lib/store';
import { useFestivals } from '@/lib/usePanchang';
import { F, R } from '@/theme';

export default function DeityScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { lang, t, city } = useApp();
  const d = deityById(id);
  const key = dateKey(new Date(), city.tz);
  const fests = useFestivals(city, key, 365)
    .filter((f) => f.deityId === id && f.kind === 'major')
    .slice(0, 3);
  const [tab, setTab] = useState<'prayers' | 'festivals' | 'puja'>('prayers');
  if (!d)
    return (
      <Screen title="—" tone="dark">
        {null}
      </Screen>
    );
  const tracks = TRACKS.filter((x) => x.deityId === d.id);
  const pujas = PUJAS.filter((p) => p.deityId === d.id);

  return (
    <Screen title={d.name[lang]} right={<FavButton id={`deity:${d.id}`} />} tone="dark">
      <View style={styles.hero}>
        <DeityArt deityId={d.id} width={1000} height={420} radius={0} style={{ width: '100%' }} />
        <LinearGradient colors={['rgba(20,8,6,0)', 'rgba(20,8,6,0.85)']} locations={[0.6, 1]} style={StyleSheet.absoluteFill} pointerEvents="none" />
        {d.day !== undefined ? (
          <View style={styles.dayTag}>
            <Txt size={13} weight="bold" color={D.bg}>
              {t('dedicatedDay')}: {WEEKDAY[d.day][lang]}
            </Txt>
          </View>
        ) : null}
      </View>
      {deityImages(d.id).length || d.id === 'shiva' ? (
        <Row style={{ marginTop: 16 }}>
          <Button title={t('doEpuja')} icon="flower-outline" onPress={() => router.push(`/epuja/${d.id}`)} style={{ flex: 1 }} />
          <Button title={t('wallpapers')} variant="outline" icon="images-outline" onPress={() => router.push(`/wallpapers/${d.id}-0`)} style={{ flex: 1 }} />
        </Row>
      ) : (
        <Txt size={15} color={D.inkSoft} style={{ marginTop: 12 }}>
          {lang === 'hi' ? 'इनका चित्र जल्द आ रहा है; तब ई-पूजा और वॉलपेपर भी मिलेंगे।' : 'Their picture is coming soon, with e-puja and wallpapers.'}
        </Txt>
      )}

      <View style={styles.mantra}>
        <Txt size={14} weight="medium" color={D.goldMuted} center>
          {t('mantra')}
        </Txt>
        <Txt size={23} color={D.gold} center style={{ fontFamily: F.display, lineHeight: 36, marginTop: 4 }}>
          {d.mantra}
        </Txt>
      </View>

      <Card style={{ marginTop: 14 }}>
        <Txt size={14} color={D.inkSoft}>
          {t('alsoKnownAs')}
        </Txt>
        <Txt size={16} weight="medium" color={D.gold}>
          {d.altNames[lang]}
        </Txt>
        <Txt size={16} style={{ marginTop: 12, lineHeight: 25 }}>
          {d.about[lang]}
        </Txt>
      </Card>

      <View style={{ marginTop: 20 }}>
        <Tabs
          tabs={[
            { key: 'prayers', label: t('prayers') },
            { key: 'festivals', label: t('festivals') },
            { key: 'puja', label: lang === 'hi' ? 'पूजा' : 'Puja' },
          ]}
          value={tab}
          onChange={setTab}
        />
      </View>

      {tab === 'prayers' &&
        (tracks.length ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 14, paddingTop: 14 }}>
            {tracks.map((x) => (
              <TrackCard key={x.id} track={x} queue={tracks.map((y) => y.id)} />
            ))}
          </ScrollView>
        ) : (
          <Txt size={15} color={D.inkSoft} style={{ marginTop: 14 }}>
            {lang === 'hi' ? 'जल्द ही।' : 'Coming soon.'}
          </Txt>
        ))}

      {tab === 'festivals' && (
        <Card style={{ marginTop: 14, paddingVertical: 8 }}>
          {fests.length ? (
            fests.map((f, i) => (
              <Row key={f.id} style={[{ justifyContent: 'space-between', paddingVertical: 10 }, i < fests.length - 1 && styles.border]}>
                <Txt size={16} weight="bold" style={{ flex: 1 }}>
                  {f.name[lang]}
                </Txt>
                <Txt size={15} color={D.gold}>
                  {f.dateKey.split('-').reverse().join('.')}
                </Txt>
              </Row>
            ))
          ) : (
            <Txt size={15} color={D.inkSoft}>
              {lang === 'hi' ? 'अगले वर्ष में कोई बड़ा पर्व नहीं।' : 'No major festival in the next year.'}
            </Txt>
          )}
        </Card>
      )}

      {tab === 'puja' && (
        <View style={{ gap: 14, marginTop: 14 }}>
          {pujas.length ? (
            pujas.map((p) => <PujaCard key={p.id} puja={p} nextKey={nextWeekdayKey(key, p.weekday)} />)
          ) : (
            <Button title={t('bookPuja')} variant="outline" onPress={() => router.push('/puja')} />
          )}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { borderRadius: R.lg, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(243,199,118,0.3)' },
  dayTag: { position: 'absolute', left: 14, bottom: 14, backgroundColor: D.gold, paddingHorizontal: 12, paddingVertical: 4, borderRadius: R.pill },
  mantra: { marginTop: 16, paddingVertical: 16, paddingHorizontal: 14, borderRadius: R.lg, backgroundColor: D.goldWash, borderWidth: 1, borderColor: 'rgba(243,199,118,0.35)' },
  border: { borderBottomWidth: 1, borderBottomColor: D.lineSoft },
});
