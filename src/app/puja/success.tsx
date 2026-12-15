import { router, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

import { formatDateKey } from '@/components/blocks';
import { Button, Card, Icon, Row, Screen, Txt } from '@/components/ui';
import { pujaById } from '@/data/pujas';
import { formatINR } from '@/lib/i18n';
import { useApp } from '@/lib/store';
import { C } from '@/theme';

export default function Success() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { lang, t, bookings } = useApp();
  const b = bookings.find((x) => x.id === id);
  const puja = b ? pujaById(b.pujaId) : undefined;
  return (
    <Screen title="" back={false}>
      <View style={{ alignItems: 'center', marginTop: 24 }}>
        <View style={{ width: 96, height: 96, borderRadius: 48, backgroundColor: C.goldSoft, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="checkmark-circle" size={72} color={C.good} />
        </View>
        <Txt size={26} weight="bold" color={C.primaryDeep} style={{ marginTop: 16 }}>
          {t('bookingConfirmed')}
        </Txt>
        <Txt size={15} color={C.inkSoft} center style={{ marginTop: 6 }}>
          {t('bookingConfirmedBody')}
        </Txt>
      </View>
      {b && puja ? (
        <Card style={{ marginTop: 24, gap: 6 }}>
          <Txt size={18} weight="bold">
            {puja.title[lang]}
          </Txt>
          <Row>
            <Icon name="calendar-outline" size={16} color={C.inkSoft} />
            <Txt size={14}>{formatDateKey(b.dateKey, lang)}</Txt>
          </Row>
          <Row>
            <Icon name="people-outline" size={16} color={C.inkSoft} />
            <Txt size={14}>
              {b.names.join(', ')} · {t('gotra')}: {b.gotra}
            </Txt>
          </Row>
          <Row style={{ justifyContent: 'space-between', marginTop: 6 }}>
            <Txt size={13} color={C.inkSoft}>
              #{b.id}
            </Txt>
            <Txt size={16} weight="bold">
              {formatINR(b.amount)}
            </Txt>
          </Row>
        </Card>
      ) : null}
      <Button title={t('myBookings')} variant="outline" style={{ marginTop: 24 }} onPress={() => router.replace('/bookings')} />
      <Button title={t('backHome')} style={{ marginTop: 12 }} onPress={() => router.dismissTo('/')} />
    </Screen>
  );
}
