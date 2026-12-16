import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { Tabs } from 'expo-router/js-tabs';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MiniPlayer } from '@/components/MiniPlayer';
import { Txt, type IconName } from '@/components/ui';
import { useApp } from '@/lib/store';
import type { StringKey } from '@/lib/i18n';
import { C, R, shadow } from '@/theme';

const TABS: { name: string; label: StringKey; icon: IconName; iconActive: IconName }[] = [
  { name: 'mandir', label: 'home', icon: 'home-outline', iconActive: 'home' },
  { name: 'index', label: 'bhakti', icon: 'flower-outline', iconActive: 'flower' },
  { name: 'jyotish', label: 'jyotish', icon: 'planet-outline', iconActive: 'planet' },
  { name: 'more', label: 'more', icon: 'grid-outline', iconActive: 'grid' },
];

/** Tabs whose screen is dark-warm get the dark pill so the bar does not glare over them. */
const DARK_TABS = new Set(['mandir', 'jyotish']);

type BarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];

function TabBar({ state, navigateToTab }: BarProps) {
  const insets = useSafeAreaInsets();
  const { t } = useApp();
  const dark = DARK_TABS.has(state.routes[state.index]?.name ?? '');
  const on = dark ? '#F3C776' : C.primary;
  const off = dark ? 'rgba(246,230,207,0.7)' : C.inkSoft;
  return (
    <View style={[styles.container, { paddingBottom: Math.max(insets.bottom, 12) }]} pointerEvents="box-none">
      {state.routes[state.index]?.name === 'mandir' ? null : <MiniPlayer style={{ marginBottom: 10 }} />}
      <View style={[styles.bar, dark ? styles.barDark : shadow]}>
        {state.routes.map((route, i) => {
          const cfg = TABS.find((x) => x.name === route.name);
          if (!cfg) return null;
          const active = state.index === i;
          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              onPress={() => navigateToTab(route.key)}
              style={[styles.item, active && (dark ? styles.itemActiveDark : styles.itemActive)]}>
              <Ionicons name={active ? cfg.iconActive : cfg.icon} size={22} color={active ? on : off} />
              <Txt size={12} weight={active ? 'bold' : 'medium'} color={active ? on : off}>
                {t(cfg.label)}
              </Txt>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

/** The app opens on Bhakti, the second tab, as in the reference. */
export const unstable_settings = { initialRouteName: 'index' };

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={(props) => <TabBar {...props} />}>
      {TABS.map((tab) => (
        <Tabs.Screen key={tab.name} name={tab.name} />
      ))}
    </Tabs>
  );
}

const styles = StyleSheet.create({
  container: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  bar: {
    flexDirection: 'row',
    backgroundColor: '#FFFDF8',
    marginHorizontal: 24,
    borderRadius: R.pill,
    padding: 6,
    borderWidth: 1,
    borderColor: C.line,
  },
  barDark: { backgroundColor: 'rgba(30,12,6,0.96)', borderColor: 'rgba(243,199,118,0.3)' },
  item: { flex: 1, alignItems: 'center', paddingVertical: 6, borderRadius: R.pill },
  itemActive: { backgroundColor: C.primarySoft },
  itemActiveDark: { backgroundColor: 'rgba(243,199,118,0.16)' },
});
