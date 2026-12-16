import { useLocalSearchParams } from 'expo-router';
import { Fragment, useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { DeityArt } from '@/components/Art';
import { Card, Chip, D, Icon, Row, Screen, Section, Txt } from '@/components/ui';
import { trackById, trackLines } from '@/data/tracks';
import { usePlayer } from '@/lib/player';
import { useApp } from '@/lib/store';
import { analyse, hintsFor, type Akshara } from '@/lib/translit';
import { C, F, R } from '@/theme';

type ScriptMode = 'deva' | 'roman' | 'both';
const SPEEDS = [0.5, 0.75, 1];

export default function Learn() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, lang } = useApp();
  const p = usePlayer();
  const track = trackById(id);
  const [mode, setMode] = useState<ScriptMode>('both');
  const [openLine, setOpenLine] = useState<number | null>(0);
  const [loopLine, setLoopLine] = useState<number | null>(null);

  const textLang = track?.lang ?? 'sa';
  const lines = useMemo(() => (track ? trackLines(track).map((l) => analyse(l, textLang)) : []), [track, textLang]);
  const hints = useMemo(() => (track ? hintsFor(track.verses.join(' '), textLang) : []), [track, textLang]);

  const isThis = p.track?.id === track?.id;
  const timings = track && !track.placeholder ? track.timings : undefined;
  const lineEnd = (i: number) => timings?.[i + 1] ?? (p.duration || Infinity);

  // Repeat one line: when playback passes its end, jump back to its start.
  useEffect(() => {
    if (loopLine === null || !timings || !isThis) return;
    if (p.position >= lineEnd(loopLine) - 0.15) p.seek(timings[loopLine]);
  });

  if (!track)
    return (
      <Screen title={t('pronounce')} tone="dark">
        {null}
      </Screen>
    );

  const current = isThis && timings ? lastStarted(timings, p.position) : -1;

  const playFrom = (i: number) => {
    if (!isThis) p.play([track.id]);
    if (timings) setTimeout(() => p.seek(timings[i]), isThis ? 0 : 300);
  };

  return (
    <Screen title={track.title[lang]} subtitle={t('pronounce')} tone="dark">
      <Card style={{ padding: 12 }}>
        <Row gap={14}>
          <Pressable onPress={() => (isThis ? p.toggle() : p.play([track.id]))} accessibilityRole="button" accessibilityLabel="play pause">
            <DeityArt deityId={track.deityId} size={88} radius={14} variant={track.id.length} />
            <View style={styles.play}>
              <Icon name={isThis && p.playing ? 'pause' : 'play'} size={24} color="#fff" />
            </View>
          </Pressable>
          <View style={{ flex: 1, gap: 8 }}>
            <Txt size={15} color={D.inkSoft}>
              {t('speed')}
            </Txt>
            <Row gap={6}>
              {SPEEDS.map((s) => (
                <Chip key={s} label={`${s}×`} active={p.rate === s} onPress={() => p.setRate(s)} />
              ))}
            </Row>
          </View>
        </Row>
        {track.placeholder ? (
          <Txt size={13} color={D.inkFaint} style={{ marginTop: 10 }}>
            {t('placeholderAudio')}
          </Txt>
        ) : null}
      </Card>

      <Row style={{ flexWrap: 'wrap', marginTop: 14 }}>
        {(['deva', 'roman', 'both'] as const).map((m) => (
          <Chip key={m} label={t(m === 'deva' ? 'devanagari' : m)} active={mode === m} onPress={() => setMode(m)} />
        ))}
      </Row>

      {textLang === 'sa' ? (
        <Txt size={13} color={D.inkSoft} center style={{ marginTop: 16 }}>
          {t('laghuGuru')}
        </Txt>
      ) : null}

      <View style={{ gap: 10, marginTop: 10 }}>
        {lines.map((ln, i) => {
          const deva = trackLines(track)[i];
          const active = i === current;
          const expanded = openLine === i;
          return (
            <Pressable key={i} onPress={() => setOpenLine(expanded ? null : i)} style={[styles.line, expanded && styles.lineOpen, active && styles.lineActive]}>
              {mode !== 'roman' ? (
                <Txt size={22} weight="display" color={active ? D.gold : D.ink}>
                  {deva}
                </Txt>
              ) : null}
              {mode !== 'deva' ? (
                <Txt size={mode === 'roman' ? 19 : 15} color={mode === 'roman' ? (active ? D.gold : D.ink) : D.inkSoft} style={{ fontStyle: mode === 'roman' ? 'normal' : 'italic' }}>
                  {ln.roman}
                </Txt>
              ) : null}
              {expanded ? (
                <View style={styles.syllables}>
                  {ln.tokens.map((tk, k) =>
                    tk.kind === 'word' ? (
                      <View key={k} style={styles.word}>
                        {tk.aksharas.map((a, j) => (
                          <Syllable key={j} a={a} weights={textLang === 'sa'} />
                        ))}
                      </View>
                    ) : (
                      <Fragment key={k} />
                    ),
                  )}
                </View>
              ) : null}
              {expanded && timings ? (
                <Row style={{ marginTop: 10 }}>
                  <Chip label={`▶ ${t('practise')}`} onPress={() => playFrom(i)} />
                  <Chip label={t('repeatLine')} active={loopLine === i} onPress={() => (loopLine === i ? setLoopLine(null) : (setLoopLine(i), playFrom(i)))} />
                </Row>
              ) : null}
            </Pressable>
          );
        })}
      </View>

      {hints.length ? <Section title={t('tips')} /> : null}
      <View style={{ gap: 10 }}>
        {hints.map((h) => (
          <Card key={h.id} style={{ padding: 14 }}>
            <Txt size={16} weight="bold" color={D.gold}>
              {h.title[lang]}
            </Txt>
            <Txt size={15} color={D.ink} style={{ marginTop: 4 }}>
              {h.body[lang]}
            </Txt>
            {h.example ? (
              <Txt size={14} color={D.goldMuted} style={{ marginTop: 6 }}>
                {h.example} · {analyse(h.example, textLang).roman}
              </Txt>
            ) : null}
          </Card>
        ))}
      </View>
      <Txt size={12} color={D.inkFaint} center style={{ marginTop: 18 }}>
        {t('learnNote')}
      </Txt>
    </Screen>
  );
}

/** Index of the last line whose start time has passed. */
export function lastStarted(timings: number[], pos: number) {
  let i = -1;
  while (i + 1 < timings.length && timings[i + 1] <= pos + 0.05) i++;
  return i;
}

/**
 * Laghu/guru marks follow Sanskrit prosody. Hindi metres (doha, chaupai)
 * count syllables differently, so Hindi texts show the split without marks.
 */
function Syllable({ a, weights }: { a: Akshara; weights: boolean }) {
  const weightless = !a.vowel;
  return (
    <View style={[styles.syl, weights && a.guru && styles.sylGuru, weightless && { opacity: 0.6 }]}>
      <Txt size={21} style={{ fontFamily: F.display, lineHeight: 31 }} color={D.ink}>
        {a.deva}
      </Txt>
      <Txt size={13} color={D.inkSoft}>
        {a.roman}
      </Txt>
      {weights ? (
        <Txt size={13} weight="bold" color={a.guru ? D.gold : D.inkFaint}>
          {weightless ? ' ' : a.guru ? '—' : '◡'}
        </Txt>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  play: {
    position: 'absolute',
    left: 20,
    top: 20,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: C.saffron,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.85)',
  },
  line: { backgroundColor: D.card, borderRadius: R.md, padding: 14, borderWidth: 1, borderColor: D.line },
  lineOpen: { borderColor: 'rgba(243,199,118,0.4)' },
  lineActive: { borderColor: D.gold, backgroundColor: 'rgba(120,60,20,0.55)' },
  syllables: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 12 },
  word: { flexDirection: 'row', gap: 2 },
  syl: { alignItems: 'center', minWidth: 34, paddingVertical: 4, paddingHorizontal: 3, borderRadius: 8, backgroundColor: 'rgba(246,230,207,0.06)' },
  sylGuru: { backgroundColor: 'rgba(243,199,118,0.18)' },
});
