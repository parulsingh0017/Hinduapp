import { Redirect, Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFood } from '../../store/food';
import { Icon, type IconName } from '../../ui/kit';
import { font, useTheme } from '../../ui/theme';

const icon = (name: IconName) => function TabIcon({ color }: { color: unknown }) {
  return <Icon name={name} size={20} color={String(color)} />;
};
export default function TabLayout() {
  const t = useTheme();
  const { onboarded } = useFood();
  const { bottom } = useSafeAreaInsets();
  if (!onboarded) return <Redirect href="/welcome" />;
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: t.accent, tabBarInactiveTintColor: t.mute, tabBarStyle: { backgroundColor: t.card, borderTopColor: t.line, height: 60 + bottom, paddingTop: 4 }, tabBarLabelStyle: { fontFamily: font.medium, fontSize: 12, lineHeight: 18 } }}>
      <Tabs.Screen name="index" options={{ title: 'Eat', tabBarIcon: icon('sun') }} />
      <Tabs.Screen name="explore" options={{ title: 'Explore', tabBarIcon: icon('compass') }} />
      <Tabs.Screen name="khaata" options={{ title: 'Khaata', tabBarIcon: icon('book-open') }} />
    </Tabs>
  );
}
