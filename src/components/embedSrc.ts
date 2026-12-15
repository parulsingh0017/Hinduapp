import { EMBED_ORIGIN } from '@/config';
import type { StyleProp, ViewStyle } from 'react-native';

export type YouTubeEmbedProps = {
  /** A single video. */
  videoId?: string;
  /** A channel's current live stream (shows "offline" when not live). */
  channelId?: string;
  style?: StyleProp<ViewStyle>;
};

export function embedSrc({ videoId, channelId }: YouTubeEmbedProps, origin = EMBED_ORIGIN) {
  const params = `playsinline=1&rel=0&modestbranding=1&origin=${encodeURIComponent(origin)}`;
  if (videoId) return `https://www.youtube.com/embed/${videoId}?${params}`;
  return `https://www.youtube.com/embed/live_stream?channel=${channelId}&${params}`;
}
