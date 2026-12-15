import { router, useLocalSearchParams } from 'expo-router';
import { ScrollView, View } from 'react-native';

import { DeityArt } from '@/components/Art';
import { nextWeekdayKey, PujaCard, TrackCard } from '@/components/blocks';
import { Button, Card, FavButton, Row, Screen, Section, Txt } from '@/components/ui';
import { deityById } from '@/data/deities';
import { PUJAS } from '@/data/pujas';
import { TRACKS } from '@/data/tracks';
import { WEEKDAY } from '@/lib/astro/names';
import { dateKey } from '@/lib/astro/time';
import { useApp } from '@/lib/store';
import { useFestivals } from '@/lib/usePanchang';
import { C, F } from '@/theme';

export default function DeityScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { lang, t, city } = useApp();
  const d = deityById(id);
  const key = dateKey(new Date(), city.tz);
  const fests = useFestivals(city, key, 365).filter((f) => f.deityId === id && f.kind === 'major').slice(0, 3);
  if (!d) return <Screen title="—">{null}</Screen>;
  const tracks = TRACKS.filter((x) => x.deityId === d.id);
  const pujas = PUJAS.filter((p) => p.deityId === d.id);

  return (
    <Screen title={d.name[lang]} right={<FavButton id={`deity:${d.id}`} />}>
      <DeityArt deityId={d.id} width={1000} height={300} radius={24} style={{ width: '100%' }} />
      <Row style={{ marginTop: 16 }}>
        <Button title={t('doEpuja')} icon="flower-outline" onPress={() => router.push(`/epuja/${d.id}`)} style={{ flex: 1 }} />
        <Button title={t('wallpapers')} variant="outline" icon="images-outline" onPress={() => router.push(`/wallpapers/${d.id}-0`)} style={{ flex: 1 }} />
      </Row>

      <Card style={{ marginTop: 16 }}>
        <Txt size={13} color={C.inkSoft}>
          {t('alsoKnownAs')}
        </Txt>
        <Txt size={15} weight="medium">
          {d.altNames[lang]}
        </Txt>
        <Txt size={15} style={{ marginTop: 12 }}>
          {d.about[lang]}
        </Txt>
        <View style={{ marginTop: 12, padding: 12, borderRadius: 12, backgroundColor: C.goldSoft }}>
          <Txt size={13} color={C.goldDeep}>
            {t('mantra')}
          </Txt>
          <Txt size={20} color={C.primaryDeep} style={{ fontFamily: F.display }}>
            {d.mantra}
          </Txt>
        </View>
        {d.day !== undefined ? (
          <Txt size={14} color={C.inkSoft} style={{ marginTop: 10 }}>
            {t('dedicatedDay')}: {WEEKDAY[d.day][lang]}
          </Txt>
        ) : null}
      </Card>

      {fests.length > 0 && (
        <>
          <Section title={t('festivals')} />
          <Card>
            {fests.map((f) => (
              <Row key={f.id} style={{ justifyContent: 'space-between', paddingVertical: 6 }}>
                <Txt size={15} weight="bold">
                  {f.name[lang]}
                </Txt>
                <Txt size={14} color={C.inkSoft}>
                  {f.dateKey.split('-').reverse().join('.')}
                </Txt>
              </Row>
            ))}
          </Card>
        </>
      )}

      {tracks.length > 0 && (
        <>
          <Section title={t('prayers')} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 14 }}>
            {tracks.map((x) => (
              <TrackCard key={x.id} track={x} queue={tracks.map((y) => y.id)} />
            ))}
          </ScrollView>
        </>
      )}

      {pujas.length > 0 && (
        <>
          <Section title={t('bookPuja')} />
          {pujas.map((p) => (
            <PujaCard key={p.id} puja={p} nextKey={nextWeekdayKey(key, p.weekday)} />
          ))}
        </>
      )}
    </Screen>
  );
}
