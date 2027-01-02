import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useEffect, useState, type ReactNode } from 'react';
import { Animated, Platform, Pressable, StyleSheet, View } from 'react-native';
import { photoForPick } from '../data/photos';
import { openState } from '../engine/hours';
import { placeKey } from '../engine/learn';
import { sweetNearby } from '../engine/picks';
import type { Diet, Mode, Pick } from '../engine/types';
import { useFood } from '../store/food';
import { Btn, Icon, Screen, T } from './kit';
import { openMaps, openSwiggy, openZomato } from './links';
import { ON_PHOTO, Photo, Shade } from './Photo';
import { useTheme } from './theme';

/** The moment it is decided. Shared by solo and group, so both end the same way. */
export function Match({ pick, mode, headline, why, diet, onGo, children, tabs }: { pick: Pick; mode: Mode; headline: string; why: string; diet?: Diet; onGo: () => void; children?: ReactNode; tabs?: boolean }) {
  const { places, learned, state, now } = useFood();
  const t = useTheme();
  const [rise] = useState(() => new Animated.Value(0));
  const city = state.prefs.home?.city ?? state.prefs.home?.label ?? null;
  const open = openState(pick.place?.hours, now);
  const sweet = mode === 'dine_in' ? sweetNearby(places, learned, state, now, pick.place, diet) : null;
  useEffect(() => {
    rise.setValue(0);
    Animated.timing(rise, { toValue: 1, duration: 240, useNativeDriver: Platform.OS !== 'web' }).start();
    if (Platform.OS !== 'web') void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  }, [rise, pick.key]);
  return (
    <Screen tabs={tabs}>
      <Animated.View style={{ height: 320, borderRadius: 20, overflow: 'hidden', justifyContent: 'flex-end', opacity: rise, transform: [{ scale: rise.interpolate({ inputRange: [0, 1], outputRange: [0.94, 1] }) }] }}>
        <Photo src={photoForPick(pick).src} style={StyleSheet.absoluteFill} />
        <Shade from={0.2} />
        <View style={{ padding: 20, gap: 4 }}>
          <T s="head" w="medium" style={{ color: ON_PHOTO.text }}>{headline}</T>
          <T s="display" w="semi" style={{ color: ON_PHOTO.text }}>{pick.title}</T>
          <T s="small" style={{ color: ON_PHOTO.text }}>{[pick.subtitle, open?.text].filter(Boolean).join(' · ')}</T>
        </View>
      </Animated.View>
      <T>{why}</T>
      <View style={{ gap: 8 }}>
        {mode === 'dine_in' ? <Btn kind="primary" label="Take me there" icon="navigation" onPress={() => { onGo(); openMaps(pick.place ?? { name: pick.restaurant, area: null, lat: null, lng: null }, city); }} /> : (
          <>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Btn style={{ flex: 1 }} kind="primary" label="Swiggy" icon="external-link" onPress={() => { onGo(); openSwiggy(pick.restaurant); }} />
              <Btn style={{ flex: 1 }} kind="primary" label="Zomato" icon="external-link" onPress={() => { onGo(); openZomato(pick.restaurant, city); }} />
            </View>
            <T s="small" c="mute" style={{ textAlign: 'center' }}>Check there that it is open and delivers to you</T>
          </>
        )}
        {children}
      </View>
      {sweet ? (
        <Pressable accessibilityRole="button" accessibilityLabel={`Dessert after: ${sweet.title}`} onPress={() => router.push({ pathname: '/place/[key]', params: { key: placeKey(sweet.restaurant) } })} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 16, overflow: 'hidden', backgroundColor: t.card, opacity: pressed ? 0.75 : 1 })}>
          <Photo src={photoForPick(sweet).src} style={{ width: 72, height: 72 }} />
          <View style={{ flex: 1 }}>
            <T s="small" c="soft">Dessert after?</T>
            <T w="medium">{sweet.title}</T>
            <T s="small" c="soft">{sweet.km! < 0.1 ? 'Next door' : `${sweet.km!.toFixed(1)} km from there`}</T>
          </View>
          <View style={{ paddingRight: 12 }}><Icon name="chevron-right" color={t.mute} /></View>
        </Pressable>
      ) : null}
    </Screen>
  );
}
