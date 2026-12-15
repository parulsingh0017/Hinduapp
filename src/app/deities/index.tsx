import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { DeityArt } from '@/components/Art';
import { Screen, Txt } from '@/components/ui';
import { DEITIES } from '@/data/deities';
import { useApp } from '@/lib/store';

export default function Deities() {
  const { lang, t, addRecent } = useApp();
  return (
    <Screen title={t('allDeities')}>
      <View style={styles.grid}>
        {DEITIES.map((d) => (
          <Pressable
            key={d.id}
            style={styles.cell}
            onPress={() => {
              addRecent(`deity:${d.id}`);
              router.push(`/deities/${d.id}`);
            }}>
            <DeityArt deityId={d.id} size={104} radius={20} style={{ width: '100%', aspectRatio: 1, height: undefined }} />
            <Txt size={15} weight="bold" center style={{ marginTop: 6 }}>
              {d.name[lang]}
            </Txt>
          </Pressable>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -6 },
  cell: { width: '33.33%', padding: 6, marginBottom: 6 },
});
