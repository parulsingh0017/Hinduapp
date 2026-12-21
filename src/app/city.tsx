import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput } from 'react-native';

import { Card, Icon, Screen, Txt, D } from '@/components/ui';
import { CITIES } from '@/data/cities';
import { useApp } from '@/lib/store';
import { F, R } from '@/theme';

/** State (India) or country (abroad), in both languages, so the city list never shows raw time-zone names. */
const REGION: Record<string, { hi: string; en: string }> = {
  delhi: { hi: 'राष्ट्रीय राजधानी', en: 'National Capital' },
  mumbai: { hi: 'महाराष्ट्र', en: 'Maharashtra' },
  bengaluru: { hi: 'कर्नाटक', en: 'Karnataka' },
  kolkata: { hi: 'पश्चिम बंगाल', en: 'West Bengal' },
  chennai: { hi: 'तमिलनाडु', en: 'Tamil Nadu' },
  hyderabad: { hi: 'तेलंगाना', en: 'Telangana' },
  pune: { hi: 'महाराष्ट्र', en: 'Maharashtra' },
  ahmedabad: { hi: 'गुजरात', en: 'Gujarat' },
  jaipur: { hi: 'राजस्थान', en: 'Rajasthan' },
  lucknow: { hi: 'उत्तर प्रदेश', en: 'Uttar Pradesh' },
  varanasi: { hi: 'उत्तर प्रदेश', en: 'Uttar Pradesh' },
  ujjain: { hi: 'मध्य प्रदेश', en: 'Madhya Pradesh' },
  haridwar: { hi: 'उत्तराखंड', en: 'Uttarakhand' },
  patna: { hi: 'बिहार', en: 'Bihar' },
  bhopal: { hi: 'मध्य प्रदेश', en: 'Madhya Pradesh' },
  indore: { hi: 'मध्य प्रदेश', en: 'Madhya Pradesh' },
  kochi: { hi: 'केरल', en: 'Kerala' },
  guwahati: { hi: 'असम', en: 'Assam' },
  kathmandu: { hi: 'नेपाल', en: 'Nepal' },
  dubai: { hi: 'संयुक्त अरब अमीरात', en: 'UAE' },
  singapore: { hi: 'सिंगापुर', en: 'Singapore' },
  london: { hi: 'ब्रिटेन', en: 'UK' },
  'new-york': { hi: 'अमेरिका', en: 'USA' },
  toronto: { hi: 'कनाडा', en: 'Canada' },
  'san-francisco': { hi: 'अमेरिका', en: 'USA' },
  sydney: { hi: 'ऑस्ट्रेलिया', en: 'Australia' },
};

export default function CityPicker() {
  const { lang, t, cityId, set } = useApp();
  const [q, setQ] = useState('');
  const query = q.trim().toLowerCase();
  const list = CITIES.filter((c) => !query || c.name.en.toLowerCase().includes(query) || c.name.hi.includes(q.trim()));
  return (
    <Screen tone="dark" title={t('chooseCity')} subtitle={t('cityHint')}>
      <TextInput value={q} onChangeText={setQ} placeholder={t('search')} placeholderTextColor={D.inkFaint} style={styles.input} />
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
            {REGION[c.id] ? (
              <Txt size={13} color={D.inkSoft}>
                {REGION[c.id][lang]}
              </Txt>
            ) : null}
            {c.id === cityId ? <Icon name="checkmark" color={D.gold} /> : null}
          </Pressable>
        ))}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  input: { height: 48, borderRadius: R.pill, borderWidth: 1, borderColor: D.line, paddingHorizontal: 16, fontFamily: F.ui, fontSize: 16, backgroundColor: D.cardSolid, color: D.ink },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 14 },
  border: { borderBottomWidth: 1, borderBottomColor: D.line },
});
