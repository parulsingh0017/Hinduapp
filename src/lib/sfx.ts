/**
 * Sound + touch for ritual objects. Each object has its own sound and its own
 * haptic "shape" so a bell feels like a bell (a heavy strike, then a decaying ring)
 * and a singing bowl feels like long soft waves.
 */
import { createAudioPlayer, type AudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

import { SFX, type SfxName } from '@/data/visuals';

const players: Partial<Record<SfxName, AudioPlayer>> = {};

function player(name: SfxName) {
  let p = players[name];
  if (!p) {
    p = createAudioPlayer(SFX[name]);
    players[name] = p;
  }
  return p;
}

export function playSfx(name: SfxName, volume = 1) {
  try {
    const p = player(name);
    p.volume = volume;
    p.seekTo(0).catch(() => {});
    p.play();
  } catch {
    // Sound is a bonus; never break the ritual over it.
  }
}

export function stopSfx(name: SfxName) {
  try {
    players[name]?.pause();
  } catch {
    // ignore
  }
}

const canBuzz = Platform.OS !== 'web';
const later = (ms: number, fn: () => void) => setTimeout(fn, ms);

export const feel = {
  /** Diya catching: one light tick. */
  diya() {
    if (canBuzz) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  },
  /** Bell: heavy strike, then the metal ringing out. */
  bell() {
    if (!canBuzz) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {});
    [180, 380, 620, 900].forEach((ms, i) =>
      later(ms, () => Haptics.impactAsync(i < 2 ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Soft).catch(() => {})),
    );
  },
  /** Singing bowl: slow soft waves. */
  bowl() {
    if (!canBuzz) return;
    [0, 700, 1400, 2100, 2800].forEach((ms) => later(ms, () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft).catch(() => {})));
  },
  /** One petal shower: a few light taps like petals landing. */
  petals() {
    if (!canBuzz) return;
    [250, 420, 560, 700].forEach((ms) => later(ms, () => Haptics.selectionAsync().catch(() => {})));
  },
  /** Each completed aarti circle. */
  circle() {
    if (canBuzz) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Rigid).catch(() => {});
  },
  tick() {
    if (canBuzz) Haptics.selectionAsync().catch(() => {});
  },
  /** Pranam accepted / blessing received. */
  blessing() {
    if (canBuzz) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  },
};
