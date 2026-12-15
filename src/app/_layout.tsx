import { Mukta_400Regular, Mukta_500Medium, Mukta_700Bold } from '@expo-google-fonts/mukta';
import { TiroDevanagariHindi_400Regular } from '@expo-google-fonts/tiro-devanagari-hindi';
import { useFonts } from 'expo-font';
import { router, useSegments } from 'expo-router';
import { Stack } from 'expo-router/stack';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { PlayerProvider } from '@/lib/player';
import { AppProvider, useApp } from '@/lib/store';
import { C } from '@/theme';

SplashScreen.preventAutoHideAsync().catch(() => {});

function RootNavigator() {
  const { hydrated, onboarded } = useApp();
  const segments = useSegments();

  useEffect(() => {
    if (!hydrated) return;
    SplashScreen.hideAsync().catch(() => {});
    if (!onboarded && segments[0] !== 'gods' && segments[0] !== 'onboarding') router.replace('/gods');
  }, [hydrated, onboarded, segments]);

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.bg } }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="onboarding" options={{ animation: 'fade' }} />
      <Stack.Screen name="player" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
      <Stack.Screen name="login" options={{ presentation: 'modal' }} />
      <Stack.Screen name="city" options={{ presentation: 'modal' }} />
      <Stack.Screen name="meditation/session" options={{ presentation: 'fullScreenModal', animation: 'fade', gestureEnabled: false }} />
      <Stack.Screen name="japa" options={{ animation: 'fade' }} />
      <Stack.Screen name="gods" options={{ animation: 'fade', contentStyle: { backgroundColor: '#140804' } }} />
      <Stack.Screen name="man" options={{ animation: 'fade', contentStyle: { backgroundColor: '#140804' } }} />
      <Stack.Screen name="plus" options={{ presentation: 'modal' }} />
    </Stack>
  );
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({ Mukta_400Regular, Mukta_500Medium, Mukta_700Bold, TiroDevanagariHindi_400Regular });

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <AppProvider>
          <PlayerProvider>
            <StatusBar style="dark" />
            {fontsLoaded ? <RootNavigator /> : null}
          </PlayerProvider>
        </AppProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
