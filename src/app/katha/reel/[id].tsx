import { useEvent } from 'expo';
import { router, useLocalSearchParams } from 'expo-router';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, IconBtn, Txt } from '@/components/ui';
import { reelById } from '@/data/reels';
import { track } from '@/lib/backend';
import { usePlayer } from '@/lib/player';
import { useApp } from '@/lib/store';

/** A reel, full screen and vertical, like Instagram, but inside the app. */
export default function ReelScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const reel = reelById(id);
  const { lang } = useApp();
  const insets = useSafeAreaInsets();
  const main = usePlayer();
  const player = useVideoPlayer(reel?.video ?? null, (p) => {
    p.loop = false;
    p.play();
  });
  const { isPlaying } = useEvent(player, 'playingChange', { isPlaying: player.playing });

  useEffect(() => {
    if (main.playing) main.toggle();
    if (reel) track('katha_played', { id: reel.id, kind: 'reel' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!reel) return null;
  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      <VideoView player={player} style={StyleSheet.absoluteFill} contentFit="contain" nativeControls={false} />
      <Pressable style={StyleSheet.absoluteFill} onPress={() => (isPlaying ? player.pause() : player.play())} accessibilityRole="button" accessibilityLabel={isPlaying ? 'pause' : 'play'}>
        {!isPlaying ? (
          <View style={styles.center}>
            <View style={styles.play}>
              <Icon name="play" size={34} color="#2A1206" />
            </View>
          </View>
        ) : null}
      </Pressable>
      <View style={{ position: 'absolute', top: insets.top + 6, left: 6, right: 16, flexDirection: 'row', alignItems: 'center' }}>
        <IconBtn name="chevron-down" color="#fff" onPress={() => router.back()} label="close" />
        <Txt size={15} weight="bold" color="#fff" numberOfLines={1} style={{ flex: 1, textShadowColor: 'rgba(0,0,0,0.7)', textShadowRadius: 6 }}>
          {reel.title[lang]}
        </Txt>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  play: { width: 76, height: 76, borderRadius: 38, backgroundColor: 'rgba(243,199,118,0.95)', alignItems: 'center', justifyContent: 'center' },
});
