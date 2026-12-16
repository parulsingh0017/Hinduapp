import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { DeityArt } from '@/components/Art';
import { Card, D, Icon, Screen, Txt } from '@/components/ui';
import { TRACKS } from '@/data/tracks';
import { useApp } from '@/lib/store';
import { toIAST } from '@/lib/translit';
import { R } from '@/theme';

const BELL = require('../../../assets/icons3d/prarthana.png');

export default function LearnIndex() {
  const { t, lang } = useApp();
  return (
    <Screen title={t('pronounce')} tone="dark">
      <View style={styles.intro}>
        <Image source={BELL} style={{ width: 64, height: 64 }} contentFit="contain" />
        <Txt size={20} weight="display" color={D.gold} style={{ flex: 1 }}>
          {t('pronounceSub')}
        </Txt>
      </View>
      <Card style={{ paddingVertical: 4, paddingHorizontal: 12, marginTop: 16 }}>
        {TRACKS.map((tr, i) => (
          <Pressable key={tr.id} onPress={() => router.push(`/learn/${tr.id}`)} style={[styles.row, i < TRACKS.length - 1 && styles.border]} accessibilityRole="button">
            <DeityArt deityId={tr.deityId} size={56} radius={12} variant={tr.id.length} />
            <View style={{ flex: 1 }}>
              <Txt size={17} weight="bold" numberOfLines={1}>
                {tr.title[lang]}
              </Txt>
              <Txt size={14} color={D.inkSoft} numberOfLines={1} style={{ fontStyle: 'italic' }}>
                {toIAST(tr.verses[0].split('\n')[0], tr.lang ?? 'sa')}
              </Txt>
            </View>
            <Icon name="chevron-forward" size={18} color={D.goldMuted} />
          </Pressable>
        ))}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  intro: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, borderRadius: R.lg, backgroundColor: D.goldWash, borderWidth: 1, borderColor: 'rgba(243,199,118,0.3)' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  border: { borderBottomWidth: 1, borderBottomColor: D.lineSoft },
});
