import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { useApp } from '@/lib/store';
import { usePlayer } from '@/lib/player';
import { C, R } from '@/theme';

import { DeityArt } from './Art';
import { IconBtn, Txt } from './ui';

/** Persistent "now playing" bar shown above the tab bar and on stack screens. */
export function MiniPlayer({ style }: { style?: object }) {
  const p = usePlayer();
  const { lang } = useApp();
  if (!p.track) return null;
  const progress = p.duration ? p.position / p.duration : 0;
  return (
    <Pressable onPress={() => router.push('/player')} style={[styles.wrap, style]} accessibilityLabel="open player">
      <View style={[styles.progress, { width: `${progress * 100}%` }]} />
      <DeityArt deityId={p.track.deityId} size={44} radius={10} />
      <View style={{ flex: 1, marginHorizontal: 12 }}>
        <Txt size={15} weight="bold" color="#fff" numberOfLines={1}>
          {p.track.title[lang]}
        </Txt>
        <Txt size={12} color="rgba(255,255,255,0.75)" numberOfLines={1}>
          {p.queue.title ? p.queue.title[lang] : p.track.title[lang === 'hi' ? 'en' : 'hi']}
        </Txt>
      </View>
      <IconBtn name={p.playing ? 'pause' : 'play'} color="#fff" onPress={p.toggle} label="play pause" />
      <IconBtn name="play-skip-forward" color="#fff" size={20} onPress={p.next} label="next" />
      <IconBtn name="close" color="rgba(255,255,255,0.8)" size={20} onPress={p.stop} label="close player" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.primaryDeep,
    borderRadius: R.md,
    padding: 8,
    marginHorizontal: 12,
    overflow: 'hidden',
  },
  progress: { position: 'absolute', left: 0, top: 0, height: 3, backgroundColor: C.gold },
});
