// Normal builds use app.json as is. `npm run preview:web` builds a single bundle with a placeholder
// base path, which scripts/preview-web.mjs replaces so the page runs from any address.
module.exports = ({ config }) =>
  process.env.KHAATA_PREVIEW
    ? {
        ...config,
        experiments: { ...config.experiments, baseUrl: '/__KBASE__' },
        plugins: config.plugins.map((p) => (p === 'expo-router' ? ['expo-router', { asyncRoutes: { web: false, default: false } }] : p)),
      }
    : config;
