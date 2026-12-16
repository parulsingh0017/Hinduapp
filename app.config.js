// Normal builds use app.json as is. `npm run preview:web` sets SANKALP_PREVIEW=1 to build a
// single-bundle web version with a placeholder base path, which scripts/preview-web.mjs
// rewrites so the app runs from any folder (used for the claude.ai preview page).
module.exports = ({ config }) => {
  if (!process.env.SANKALP_PREVIEW) return config;
  return {
    ...config,
    experiments: { ...config.experiments, baseUrl: '/__SKBASE__' },
    plugins: config.plugins.map((p) => (p === 'expo-router' ? ['expo-router', { asyncRoutes: { web: false, default: false } }] : p)),
  };
};
