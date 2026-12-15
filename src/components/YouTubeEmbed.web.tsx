import { createElement } from 'react';
import { StyleSheet, View } from 'react-native';

import { embedSrc, type YouTubeEmbedProps } from './embedSrc';

export type { YouTubeEmbedProps };

/** Web: a plain iframe; the page's own origin is the referrer. */
export function YouTubeEmbed(props: YouTubeEmbedProps) {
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
});
