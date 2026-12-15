import { View } from 'react-native';

import { nextWeekdayKey, PujaCard } from '@/components/blocks';
import { Screen, Txt } from '@/components/ui';
import { PUJAS } from '@/data/pujas';
import { dateKey } from '@/lib/astro/time';
import { useApp } from '@/lib/store';
import { C } from '@/theme';

export default function PujaList() {
  const { t, city, lang } = useApp();
  const key = dateKey(new Date(), city.tz);
  const sorted = [...PUJAS].sort((a, b) => (nextWeekdayKey(key, a.weekday) < nextWeekdayKey(key, b.weekday) ? -1 : 1));
  return (
    <Screen title={t('bookPuja')} subtitle={lang === 'hi' ? 'आपके नाम और गोत्र से मंदिर में पूजा' : 'Temple puja in your name and gotra'}>
      <View style={{ gap: 16 }}>
        {sorted.map((p) => (
          <PujaCard key={p.id} puja={p} nextKey={nextWeekdayKey(key, p.weekday)} />
        ))}
      </View>
      <Txt size={12} color={C.inkFaint} style={{ marginTop: 16 }}>
        {lang === 'hi' ? 'मंदिरों के नाम उदाहरण हैं; साझेदारी के बाद वास्तविक मंदिर जोड़े जाएँगे।' : 'Venues are placeholders until temple partnerships are signed.'}
      </Txt>
    </Screen>
  );
}
