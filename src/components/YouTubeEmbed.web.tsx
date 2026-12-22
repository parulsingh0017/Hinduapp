import { createElement } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { canEmbedVideo } from '@/lib/canEmbed';

import { embedSrc, type YouTubeEmbedProps } from './embedSrc';

export type { YouTubeEmbedProps };

/**
 * Web: a plain iframe; the page's own origin is the referrer. Inside another page (the
 * claude.ai preview) YouTube's player is usually blocked, so show a button that opens it instead.
 */
export function YouTubeEmbed(props: YouTubeEmbedProps) {
  if (!canEmbedVideo()) {
    const url = props.videoId ? `https://www.youtube.com/watch?v=${props.videoId}` : `https://www.youtube.com/channel/${props.channelId}/live`;
    return (
      <Pressable onPress={() => Linking.openURL(url)} style={[styles.box, styles.fallback, props.style]} accessibilityRole="link">
        <View style={styles.play}>
          <Text style={styles.tri}>▶</Text>
        </View>
        <Text style={styles.label}>YouTube पर देखें · Watch on YouTube</Text>
      </Pressable>
    );
  }
  return (
    <View style={[styles.box, props.style]}>
      {createElement('iframe', {
        src: embedSrc(props, window.location.origin),
        allow: 'autoplay; encrypted-media; picture-in-picture; fullscreen',
        allowFullScreen: true,
        referrerPolicy: 'strict-origin-when-cross-origin',
        style: { border: 0, width: '100%', height: '100%' },
        title: 'YouTube',
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { aspectRatio: 16 / 9, backgroundColor: '#000', overflow: 'hidden' },
  fallback: { alignItems: 'center', justifyContent: 'center', gap: 10, backgroundColor: '#2A120A' },
  play: { width: 64, height: 44, borderRadius: 12, backgroundColor: '#E62117', alignItems: 'center', justifyContent: 'center' },
  tri: { color: '#fff', fontSize: 20, marginLeft: 3 },
  label: { color: '#F6E6CF', fontSize: 14 },
});
