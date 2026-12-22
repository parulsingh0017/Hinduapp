/**
 * On the web, a page shown inside another page (like the claude.ai preview) usually
 * may not load YouTube's player, which leaves a black box. Show the poster there instead.
 */
export function canEmbedVideo() {
  try {
    return window.self === window.top;
  } catch {
    return false;
  }
}
