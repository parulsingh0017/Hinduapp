import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { DeityArt } from '@/components/Art';
import { Card, Icon, Screen, Txt } from '@/components/ui';
import { TRACKS } from '@/data/tracks';
import { useApp } from '@/lib/store';
import { toIAST } from '@/lib/translit';
import { C } from '@/theme';

export default function LearnIndex() {
  const { t, lang } = useApp();
  return (
    <Screen title={t('pronounce')} subtitle={t('pronounceSub')}>
      <Card style={{ paddingVertical: 4 }}>
        {TRACKS.map((tr, i) => (
          <Pressable key={tr.id} onPress={() => router.push(`/learn/${tr.id}`)} style={[styles.row, i < TRACKS.length - 1 && styles.border]}>
            <DeityArt deityId={tr.deityId} size={48} radius={12} variant={tr.id.length} />
            <View style={{ flex: 1 }}>
              <Txt size={16} weight="bold" numberOfLines={1}>
                {tr.title[lang]}
              </Txt>
              <Txt size={13} color={C.inkSoft} numberOfLines={1} style={{ fontStyle: 'italic' }}>
                {toIAST(tr.verses[0].split('\n')[0], tr.lang ?? 'sa')}
              </Txt>
            </View>
            <Icon name="chevron-forward" size={18} color={C.inkFaint} />
          </Pressable>
        ))}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  border: { borderBottomWidth: 1, borderBottomColor: C.line },
});
