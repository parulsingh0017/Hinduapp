import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { DeityArt } from '@/components/Art';
import { Icon, Row, Screen, Txt } from '@/components/ui';
import { TEMPLES } from '@/data/media';
import { useApp } from '@/lib/store';
import { C, R, shadow } from '@/theme';

export default function DarshanList() {
  const { t, lang } = useApp();
  return (
    <Screen title={t('liveDarshan')} subtitle={t('liveDarshanSub')}>
      <View style={{ gap: 14 }}>
        {TEMPLES.map((tm, i) => {
          const inApp = tm.sources[0].kind === 'channel';
          return (
            <Pressable key={tm.id} onPress={() => router.push(`/darshan/${tm.id}`)} style={({ pressed }) => [styles.card, shadow, pressed && { opacity: 0.85 }]}>
              <View>
                <DeityArt deityId={tm.deityId} size={84} radius={16} glyph={false} variant={i + 2} />
                <View style={styles.play}>
                  <Icon name={inApp ? 'play' : 'open-outline'} size={18} color="#fff" />
                </View>
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Txt size={16} weight="bold" numberOfLines={2}>
                  {tm.name[lang]}
                </Txt>
                <Txt size={13} color={C.inkSoft}>
                  {tm.place[lang]}
                </Txt>
                <Row gap={4} style={{ marginTop: 4 }}>
                  <Icon name={tm.official ? 'checkmark-circle' : 'help-circle-outline'} size={14} color={tm.official ? C.good : C.inkFaint} />
                  <Txt size={12} color={tm.official ? C.good : C.inkFaint}>
                    {tm.official ? t('officialChannel') : t('notVerified')}
                  </Txt>
                </Row>
              </View>
              <Icon name="chevron-forward" color={C.inkFaint} size={18} />
            </Pressable>
          );
        })}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 12, backgroundColor: C.card, borderRadius: R.lg, borderWidth: 1, borderColor: C.line },
  play: { position: 'absolute', right: 6, bottom: 6, width: 30, height: 30, borderRadius: 15, backgroundColor: 'rgba(0,0,0,0.45)', alignItems: 'center', justifyContent: 'center' },
});
