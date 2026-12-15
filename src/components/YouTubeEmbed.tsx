import { useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { WebView } from 'react-native-webview';

import { EMBED_ORIGIN } from '@/config';
import { openExternal } from '@/lib/open';

import { embedSrc, type YouTubeEmbedProps } from './embedSrc';

export type { YouTubeEmbedProps };

function page(src: string) {
  return `<!doctype html><html><head>
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1">
<meta name="referrer" content="strict-origin-when-cross-origin">
<style>html,body{margin:0;height:100%;background:#000;overflow:hidden}iframe{position:absolute;inset:0;width:100%;height:100%;border:0}</style>
</head><body><iframe src="${src}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></body></html>`;
}

/**
 * YouTube's official embedded player. This is the only way YouTube's terms
 * allow its videos inside another app: visible player, no background or
 * audio-only playback. Links the player opens (logo, "watch on YouTube")
 * go to the YouTube app instead of navigating the embed.
 */
export function YouTubeEmbed(props: YouTubeEmbedProps) {
  const [loading, setLoading] = useState(true);
  const src = embedSrc(props);
  return (
    <View style={[styles.box, props.style]}>
      <WebView
        source={{ html: page(src), baseUrl: EMBED_ORIGIN }}
        style={styles.web}
        allowsInlineMediaPlayback
        allowsFullscreenVideo
        mediaPlaybackRequiresUserAction={false}
        setSupportMultipleWindows={false}
        onLoadEnd={() => setLoading(false)}
        onShouldStartLoadWithRequest={(req) => {
          const u = req.url;
          if (u.startsWith('about:') || u.startsWith(EMBED_ORIGIN) || u.includes('youtube.com/embed') || !req.isTopFrame) return true;
          openExternal(u);
          return false;
        }}
      />
      {loading ? <ActivityIndicator style={StyleSheet.absoluteFill} color="#fff" /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { aspectRatio: 16 / 9, backgroundColor: '#000', overflow: 'hidden' },
  web: { flex: 1, backgroundColor: '#000' },
});
