import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput } from 'react-native';

import { Card, Icon, Screen, Txt } from '@/components/ui';
import { CITIES } from '@/data/cities';
import { useApp } from '@/lib/store';
import { C, F, R } from '@/theme';

export default function CityPicker() {
  const { lang, t, cityId, set } = useApp();
  const [q, setQ] = useState('');
  const query = q.trim().toLowerCase();
  const list = CITIES.filter((c) => !query || c.name.en.toLowerCase().includes(query) || c.name.hi.includes(q.trim()));
  return (
    <Screen title={t('chooseCity')} subtitle={t('cityHint')}>
      <TextInput value={q} onChangeText={setQ} placeholder={t('search')} placeholderTextColor={C.inkFaint} style={styles.input} />
      <Card style={{ marginTop: 12, paddingVertical: 4 }}>
        {list.map((c, i) => (
          <Pressable
            key={c.id}
            onPress={() => {
              set({ cityId: c.id });
              router.back();
            }}
            style={[styles.row, i < list.length - 1 && styles.border]}>
            <Txt size={16} weight={c.id === cityId ? 'bold' : 'regular'} style={{ flex: 1 }}>
              {c.name[lang]}
            </Txt>
            <Txt size={12} color={C.inkFaint}>
              {c.tz.split('/')[1]?.replace('_', ' ')}
            </Txt>
            {c.id === cityId ? <Icon name="checkmark" color={C.primary} /> : null}
          </Pressable>
        ))}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  input: { height: 48, borderRadius: R.pill, borderWidth: 1, borderColor: C.line, paddingHorizontal: 16, fontFamily: F.ui, fontSize: 16, backgroundColor: C.card, color: C.ink },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 14 },
  border: { borderBottomWidth: 1, borderBottomColor: C.line },
});
