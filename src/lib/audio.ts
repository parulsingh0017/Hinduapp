import type { AudioPlayer } from 'expo-audio';

/**
 * expo-audio exposes some settings only as writable properties. The React
 * Compiler forbids writing to hook return values inside components, so the
 * writes live here; call these from effects and event handlers only.
 */
export function setVolume(p: AudioPlayer, v: number) {
  p.volume = v;
}

export function setLoop(p: AudioPlayer, loop: boolean) {
  p.loop = loop;
}

/** Change speed while keeping pitch, so a slowed mantra keeps its tone. */
export function setRate(p: AudioPlayer, rate: number) {
  p.shouldCorrectPitch = true;
  p.setPlaybackRate(rate, 'high');
}
