import { Asset } from 'expo-asset';
import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Platform } from 'react-native';

import { trackById, type Track } from '@/data/tracks';
import { deityImages } from '@/data/visuals';

import type { Bi } from './astro/names';
import { setRate } from './audio';
import { useApp } from './store';
import { track as trackEvent } from './backend';

const ARTWORK_FALLBACK = require('../../assets/icons3d/card-aarti.png') as number;

/** A file URL for the God's picture, for the notification and lock screen. */
async function artworkUrl(t: Track): Promise<string | undefined> {
  const src = deityImages(t.deityId)[0]?.src ?? ARTWORK_FALLBACK;
  if (typeof src !== 'number') return undefined;
  const asset = Asset.fromModule(src);
  await asset.downloadAsync();
  return asset.localUri ?? asset.uri;
}

type Queue = { title: Bi | null; trackIds: string[] };

type PlayerCtx = {
  track: Track | null;
  queue: Queue;
  index: number;
  playing: boolean;
  position: number;
  duration: number;
  /** Start a queue. Same queue + index just resumes. */
  play: (trackIds: string[], startIndex?: number, title?: Bi | null) => void;
  toggle: () => void;
  seek: (seconds: number) => void;
  skip: (delta: number) => void;
  next: () => void;
  prev: () => void;
  stop: () => void;
  repeat: boolean;
  setRepeat: (v: boolean) => void;
  /** Short mantras play as a jaap. Which round is playing (1-based), or 0 for a long track. */
  jaapRound: number;
  /** How many rounds this jaap has: JAAP alone, fewer inside a daily prayer so it stays about PRAYER_SECS long. */
  jaapOf: number;
  /** Playback speed; pitch is preserved so a slowed mantra keeps its tone. */
  rate: number;
  setRate: (r: number) => void;
};

const Ctx = createContext<PlayerCtx | null>(null);

/** A recording shorter than this plays as a jaap, JAAP times in a row. */
export const JAAP = 11;
const SHORT_SECS = 30;
/** A daily prayer (a titled queue) is kept to about this long, its jaaps shortened to fit. */
const PRAYER_SECS = 150;

export function PlayerProvider({ children }: { children: ReactNode }) {
  const player = useAudioPlayer(null, { updateInterval: 500 });
  const status = useAudioPlayerStatus(player);
  const { checkIn } = useApp();
  const [queue, setQueue] = useState<Queue>({ title: null, trackIds: [] });
  const [index, setIndex] = useState(0);
  const [repeat, setRepeat] = useState(false);
  const [rate, setRateState] = useState(1);
  const listened = useRef(0);
  const [jaapRound, setJaapRound] = useState(1);
  const round = useRef(1);
  // Seconds each track may take inside a daily prayer, or null for a single track (full jaap).
  const [budget, setBudget] = useState<number | null>(null);

  useEffect(() => {
    // doNotMix is required for the lock-screen / notification controls to appear.
    setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true, interruptionMode: 'doNotMix' }).catch(() => {});
  }, []);

  const track = queue.trackIds[index] ? (trackById(queue.trackIds[index]) ?? null) : null;

  const load = useCallback(
    (t: Track | null) => {
      if (!t?.audio) return;
      round.current = 1;
      setJaapRound(1);
      player.replace(t.audio);
      setRate(player, rate);
      player.play();
      if (Platform.OS !== 'web') {
        try {
          const meta = { title: t.title.hi, artist: t.credit ?? t.title.en, albumTitle: 'संकल्प' };
          player.setActiveForLockScreen(true, meta, { showSeekForward: true, showSeekBackward: true });
          artworkUrl(t)
            .then((url) => url && player.updateLockScreenMetadata({ ...meta, artworkUrl: url }))
            .catch(() => {});
        } catch {}
      }
    },
    [player, rate],
  );

  const play = useCallback<PlayerCtx['play']>(
    (trackIds, startIndex = 0, title = null) => {
      const same = trackIds.join() === queue.trackIds.join() && startIndex === index;
      if (same && track) {
        player.play();
        return;
      }
      trackEvent('track_played', { id: trackIds[startIndex] ?? '' });
      setBudget(title ? PRAYER_SECS / Math.max(1, trackIds.length) : null);
      setQueue({ title, trackIds });
      setIndex(startIndex);
      listened.current = 0;
      load(trackById(trackIds[startIndex]) ?? null);
    },
    [queue.trackIds, index, track, player, load],
  );

  const goTo = useCallback(
    (i: number) => {
      if (i < 0 || i >= queue.trackIds.length) return false;
      setIndex(i);
      listened.current = 0;
      load(trackById(queue.trackIds[i]) ?? null);
      return true;
    },
    [queue.trackIds, load],
  );

  // Track-end and listening-time handling run from the player's own status
  // events (not render), reading the latest queue state through a ref.
  const latest = useRef({ goTo, index, repeat, checkIn, budget });
  useEffect(() => {
    latest.current = { goTo, index, repeat, checkIn, budget };
  });
  useEffect(() => {
    const sub = player.addListener('playbackStatusUpdate', (st) => {
      const l = latest.current;
      if (st.playing) listened.current += 0.5;
      if (listened.current >= 30) {
        listened.current = -1e9; // count once per track
        l.checkIn();
      }
      if (st.didJustFinish) {
        if (l.repeat) {
          player.seekTo(0);
          player.play();
        } else if (st.duration > 0 && st.duration < SHORT_SECS && round.current < roundsFor(st.duration, l.budget)) {
          round.current += 1;
          setJaapRound(round.current);
          player.seekTo(0);
          player.play();
        } else if (!l.goTo(l.index + 1)) {
          player.pause();
          player.seekTo(0);
        }
      }
    });
    return () => sub.remove();
  }, [player]);

  const value = useMemo<PlayerCtx>(
    () => ({
      track,
      queue,
      index,
      playing: status.playing,
      position: status.currentTime,
      duration: status.duration,
      play,
      toggle: () => (status.playing ? player.pause() : player.play()),
      seek: (s) => player.seekTo(Math.max(0, s)),
      skip: (d) => player.seekTo(Math.max(0, Math.min(status.duration || 0, status.currentTime + d))),
      next: () => goTo(index + 1),
      prev: () => (status.currentTime > 3 ? player.seekTo(0) : goTo(index - 1) || player.seekTo(0)),
      stop: () => {
        player.pause();
        setQueue({ title: null, trackIds: [] });
      },
      repeat,
      setRepeat,
      jaapRound: status.duration > 0 && status.duration < SHORT_SECS ? jaapRound : 0,
      jaapOf: roundsFor(status.duration, budget),
      rate,
      setRate: (r) => {
        setRateState(r);
        setRate(player, r);
      },
    }),
    [track, queue, index, status.playing, status.currentTime, status.duration, play, player, goTo, repeat, jaapRound, budget, rate],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/** Rounds of a short recording: the full jaap alone, or as many as fit its share of a daily prayer. */
function roundsFor(duration: number, budgetSecs: number | null) {
  if (!(duration > 0)) return JAAP;
  if (budgetSecs == null) return JAAP;
  return Math.max(1, Math.min(JAAP, Math.round(budgetSecs / duration)));
}

export function usePlayer() {
  const c = useContext(Ctx);
  if (!c) throw new Error('usePlayer outside PlayerProvider');
  return c;
}

export const fmtSecs = (s: number) => {
  const t = Math.max(0, Math.floor(s || 0));
  return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
};
