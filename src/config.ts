/**
 * App-wide settings that change per deployment.
 *
 * EMBED_ORIGIN: YouTube's embedded player refuses to play (error 152/153)
 * when the page has no referrer, which is the case for HTML loaded into a
 * WebView. We load the player page with this https origin as its base URL so
 * YouTube sees a normal website. Use a domain you own (the app's website).
 */
export const EMBED_ORIGIN = 'https://sankalp.app';
