import { router, useLocalSearchParams } from 'expo-router';
import { Share, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DeityArt } from '@/components/Art';
import { Button, FavButton, IconBtn, Row, Txt } from '@/components/ui';
import { deityById } from '@/data/deities';
import { useApp } from '@/lib/store';
import { BRAND, F } from '@/theme';

export default function WallpaperView() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { lang, t, addRecent } = useApp();
  const [deityId, v] = id.split('-');
  const d = deityById(deityId);

  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      <DeityArt deityId={deityId} width={1000} height={2000} radius={0} style={StyleSheet.absoluteFill} variant={Number(v) + 1} />
      <View style={[styles.top, { paddingTop: insets.top + 8 }]}>
        <IconBtn name="chevron-back" color="#fff" bg="rgba(0,0,0,0.3)" onPress={() => router.back()} label="back" />
        <FavButton id={`wall:${id}`} color="#fff" bg="rgba(0,0,0,0.3)" />
      </View>
      <View style={[styles.bottom, { paddingBottom: insets.bottom + 16 }]}>
        {d ? (
          <Txt size={22} color="#fff" center style={{ fontFamily: F.display, marginBottom: 12 }}>
            {d.mantra}
          </Txt>
        ) : null}
        <Row gap={12}>
          <Button
            title={t('share')}
            variant="gold"
            icon="share-social-outline"
            style={{ flex: 1 }}
            onPress={() => {
              addRecent(`wall:${id}`);
              Share.share({ message: `${d?.mantra ?? ''}\n— ${BRAND.name[lang]}` }).catch(() => {});
            }}
          />
          <Button title={t('doEpuja')} icon="flower-outline" style={{ flex: 1 }} onPress={() => router.push(`/epuja/${deityId}`)} />
        </Row>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 12 },
  bottom: { position: 'absolute', left: 16, right: 16, bottom: 0, backgroundColor: 'transparent' },
});
