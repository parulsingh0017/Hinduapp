import * as WebBrowser from 'expo-web-browser';
import { Linking, Platform } from 'react-native';

/**
 * Open a link in the app that owns it (YouTube, Spotify, JioSaavn …) when it
 * is installed, otherwise in the browser. https universal/app links do the
 * routing, so no per-app URL schemes are needed.
 */
export async function openExternal(url: string) {
  if (Platform.OS === 'web') {
    window.open(url, '_blank', 'noopener');
    return;
  }
  try {
    await Linking.openURL(url);
  } catch {
    await WebBrowser.openBrowserAsync(url).catch(() => {});
  }
}
