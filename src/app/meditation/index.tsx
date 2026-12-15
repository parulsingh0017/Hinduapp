import { router } from 'expo-router';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { MeditationArt } from '@/components/Art';
import { Card, Row, Screen, Txt } from '@/components/ui';
import { MEDITATIONS } from '@/data/meditations';
import { useApp } from '@/lib/store';
import { C } from '@/theme';

export default function Meditations() {
  const { t, lang, meditation } = useApp();
  const { width } = useWindowDimensions();
  const cardW = (Math.min(width, 600) - 16 * 2 - 14) / 2;
  return (
    <Screen title={t('meditation')} subtitle={t('meditationSub')}>
      {meditation.sessions > 0 ? (
        <Card style={{ marginBottom: 16 }}>
          <Row style={{ justifyContent: 'space-around' }}>
            <View style={{ alignItems: 'center' }}>
              <Txt size={22} weight="bold" color={C.primary}>
                {meditation.sessions}
              </Txt>
              <Txt size={12} color={C.inkSoft}>
                {t('sessionsDone')}
              </Txt>
            </View>
            <View style={{ alignItems: 'center' }}>
              <Txt size={22} weight="bold" color={C.primary}>
                {meditation.minutes}
              </Txt>
              <Txt size={12} color={C.inkSoft}>
                {t('minutesMeditated')}
              </Txt>
            </View>
          </Row>
        </Card>
      ) : null}
      <View style={styles.grid}>
        {MEDITATIONS.map((m) => (
          <Pressable key={m.id} onPress={() => router.push(`/meditation/${m.id}`)} style={{ width: cardW }}>
            <MeditationArt colors={m.colors} width={cardW} height={cardW} />
            <Txt size={16} weight="bold" style={{ marginTop: 8 }} numberOfLines={1}>
              {m.title[lang]}
            </Txt>
            <Txt size={12} color={C.inkSoft} numberOfLines={1}>
              {m.defaultMinutes} {t('minutes')} · {m.tags.map((x) => x[lang]).join(' · ')}
            </Txt>
          </Pressable>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 14, rowGap: 20 },
});
