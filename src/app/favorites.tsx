import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { DeityArt } from '@/components/Art';
import { Card, FavButton, Screen, Txt } from '@/components/ui';
import { deityById } from '@/data/deities';
import { trackById } from '@/data/tracks';
import { usePlayer } from '@/lib/player';
import { useApp } from '@/lib/store';
import { C } from '@/theme';

export default function Favorites() {
  const { lang, t, favorites } = useApp();
  const p = usePlayer();
  return (
    <Screen title={t('favourites')}>
      {favorites.length === 0 ? (
        <Txt size={16} color={C.inkSoft} center style={{ marginTop: 40 }}>
          {t('noFavourites')}
        </Txt>
      ) : (
        <Card style={{ paddingVertical: 4 }}>
          {favorites.map((id, i) => {
            const [kind, ref] = id.split(':');
            let title = ref;
            let sub = '';
            let deityId = ref;
            let onPress = () => {};
            if (kind === 'track') {
              const tr = trackById(ref);
              title = tr?.title[lang] ?? ref;
              sub = t('prayers');
              deityId = tr?.deityId ?? 'ganesha';
              onPress = () => {
                p.play([ref]);
                router.push('/player');
              };
            } else if (kind === 'deity') {
              title = deityById(ref)?.name[lang] ?? ref;
              sub = t('deities');
              onPress = () => router.push(`/deities/${ref}`);
            } else if (kind === 'wall') {
              deityId = ref.split('-')[0];
              title = deityById(deityId)?.name[lang] ?? ref;
              sub = t('wallpapers');
              onPress = () => router.push(`/wallpapers/${ref}`);
            }
            return (
              <Pressable key={id} onPress={onPress} style={[styles.row, i < favorites.length - 1 && styles.border]}>
                <DeityArt deityId={deityId} size={48} radius={10} variant={kind === 'wall' ? Number(ref.split('-')[1]) + 1 : 0} />
                <View style={{ flex: 1 }}>
                  <Txt size={16} weight="bold">
                    {title}
                  </Txt>
                  <Txt size={13} color={C.inkSoft}>
                    {sub}
                  </Txt>
                </View>
                <FavButton id={id} />
              </Pressable>
            );
          })}
        </Card>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  border: { borderBottomWidth: 1, borderBottomColor: C.line },
});
