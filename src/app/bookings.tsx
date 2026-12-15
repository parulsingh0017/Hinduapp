import { router } from 'expo-router';
import { View } from 'react-native';

import { DeityArt } from '@/components/Art';
import { formatDateKey } from '@/components/blocks';
import { Button, Card, Row, Screen, Txt } from '@/components/ui';
import { pujaById } from '@/data/pujas';
import { dateKey } from '@/lib/astro/time';
import { formatINR } from '@/lib/i18n';
import { useApp } from '@/lib/store';
import { C, R } from '@/theme';

export default function Bookings() {
  const { lang, t, bookings, city } = useApp();
  const today = dateKey(new Date(), city.tz);
  return (
    <Screen title={t('myBookings')}>
      {bookings.length === 0 ? (
        <View style={{ alignItems: 'center', marginTop: 40 }}>
          <Txt size={16} color={C.inkSoft}>
            {t('noBookings')}
          </Txt>
          <Button title={t('bookPuja')} style={{ marginTop: 16 }} onPress={() => router.push('/puja')} />
        </View>
      ) : (
        <View style={{ gap: 12 }}>
          {bookings.map((b) => {
            const p = pujaById(b.pujaId);
            const upcoming = b.dateKey >= today;
            return (
              <Card key={b.id}>
                <Row gap={12} style={{ alignItems: 'flex-start' }}>
                  <DeityArt deityId={p?.deityId ?? 'ganesha'} size={56} radius={12} />
                  <View style={{ flex: 1 }}>
                    <Txt size={16} weight="bold">
                      {p?.title[lang]}
                    </Txt>
                    <Txt size={13} color={C.inkSoft}>
                      {formatDateKey(b.dateKey, lang)}
                    </Txt>
                    <Txt size={13} color={C.inkSoft}>
                      {b.names.join(', ')} · {b.gotra}
                    </Txt>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Txt size={15} weight="bold">
                      {formatINR(b.amount)}
                    </Txt>
                    <View style={{ marginTop: 4, paddingHorizontal: 8, paddingVertical: 2, borderRadius: R.pill, backgroundColor: upcoming ? C.goldSoft : '#E4EFE6' }}>
                      <Txt size={12} weight="bold" color={upcoming ? C.goldDeep : C.good}>
                        {upcoming ? (lang === 'hi' ? 'आगामी' : 'Upcoming') : lang === 'hi' ? 'संपन्न' : 'Completed'}
                      </Txt>
                    </View>
                  </View>
                </Row>
              </Card>
            );
          })}
        </View>
      )}
    </Screen>
  );
}
