import { AnekLatin_400Regular, AnekLatin_500Medium, AnekLatin_600SemiBold, useFonts } from '@expo-google-fonts/anek-latin';
import Feather from '@expo/vector-icons/Feather';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { FoodProvider, useFood } from '../store/food';
import { T } from '../ui/kit';
import { useTheme } from '../ui/theme';

void SplashScreen.preventAutoHideAsync();

function Root({ fonts }: { fonts: boolean }) {
  const { ready, failed } = useFood();
  const t = useTheme();
  useEffect(() => {
    if (ready && fonts) void SplashScreen.hideAsync();
  }, [ready, fonts]);
  if (!ready || !fonts) return <View style={{ flex: 1, backgroundColor: t.bg }} />;
  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      {failed ? <View style={{ paddingTop: 48, paddingHorizontal: 20, paddingBottom: 12, backgroundColor: t.raised }}><T s="small" c="bad">{failed}</T></View> : null}
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: t.bg } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="log" options={{ presentation: 'modal' }} />
      </Stack>
    </View>
  );
}
export default function Layout() {
  const [loaded, error] = useFonts({ AnekLatin_400Regular, AnekLatin_500Medium, AnekLatin_600SemiBold, ...Feather.font });
  return (
    <SafeAreaProvider>
      <FoodProvider>
        <StatusBar style="auto" />
        <Root fonts={loaded || !!error} />
      </FoodProvider>
    </SafeAreaProvider>
  );
}
