import { useState } from 'react';
import { View } from 'react-native';

import { FestivalRow } from '@/components/blocks';
import { Card, Chip, Row, Screen, Txt } from '@/components/ui';
import { parseDateKey } from '@/lib/astro/time';
import { monthName } from '@/lib/i18n';
import { useApp } from '@/lib/store';
import { useFestivals, useTodayPanchang } from '@/lib/usePanchang';
import { C } from '@/theme';

export default function Festivals() {
  const { lang, t, city } = useApp();
  const { key } = useTodayPanchang(city);
  const [filter, setFilter] = useState<'major' | 'all'>('major');
  const all = useFestivals(city, key, 365);
  const list = filter === 'major' ? all.filter((f) => f.kind === 'major') : all;

  // Group by month.
  const groups: { label: string; items: typeof list }[] = [];
  for (const f of list) {
    const { y, m } = parseDateKey(f.dateKey);
    const label = `${monthName(lang, m)} ${y}`;
    const g = groups[groups.length - 1];
    if (g && g.label === label) g.items.push(f);
    else groups.push({ label, items: [f] });
  }

  return (
    <Screen title={t('festivals')} subtitle={city.name[lang]}>
      <Row>
        <Chip label={lang === 'hi' ? 'प्रमुख त्योहार' : 'Major festivals'} active={filter === 'major'} onPress={() => setFilter('major')} />
        <Chip label={lang === 'hi' ? 'सभी व्रत' : 'All vrats'} active={filter === 'all'} onPress={() => setFilter('all')} />
      </Row>
      {groups.map((g) => (
        <View key={g.label}>
          <Txt size={14} weight="bold" color={C.inkSoft} style={{ marginTop: 20, marginBottom: 8 }}>
            {g.label}
          </Txt>
          <Card style={{ paddingVertical: 4 }}>
            {g.items.map((f) => (
              <FestivalRow key={f.id} f={f} todayKey={key} />
            ))}
          </Card>
        </View>
      ))}
      <Txt size={12} color={C.inkFaint} style={{ marginTop: 16 }}>
        {t('festivalNote')}
      </Txt>
    </Screen>
  );
}
