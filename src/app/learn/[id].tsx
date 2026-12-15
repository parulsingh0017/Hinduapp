import { useLocalSearchParams } from 'expo-router';
import { Fragment, useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Card, Chip, Icon, Row, Screen, Section, Txt } from '@/components/ui';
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

  if (!track) return <Screen title={t('pronounce')}>{null}</Screen>;

  const current = isThis && timings ? lastStarted(timings, p.position) : -1;

  const playFrom = (i: number) => {
    if (!isThis) p.play([track.id]);
    if (timings) setTimeout(() => p.seek(timings[i]), isThis ? 0 : 300);
  };

  return (
    <Screen title={track.title[lang]} subtitle={t('pronounce')}>
      <Row style={{ flexWrap: 'wrap' }}>
        {(['deva', 'roman', 'both'] as const).map((m) => (
          <Chip key={m} label={t(m === 'deva' ? 'devanagari' : m)} active={mode === m} onPress={() => setMode(m)} />
        ))}
      </Row>

      <Card style={{ marginTop: 14, padding: 12 }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <Pressable onPress={() => (isThis ? p.toggle() : p.play([track.id]))} style={styles.play} accessibilityLabel="play pause">
            <Icon name={isThis && p.playing ? 'pause' : 'play'} size={22} color="#fff" />
          </Pressable>
          <Row gap={6}>
            <Txt size={13} color={C.inkSoft}>
              {t('speed')}
            </Txt>
            {SPEEDS.map((s) => (
              <Chip key={s} label={`${s}×`} active={p.rate === s} onPress={() => p.setRate(s)} />
            ))}
          </Row>
        </Row>
        {track.placeholder ? (
          <Txt size={12} color={C.inkFaint} style={{ marginTop: 8 }}>
            {t('placeholderAudio')}
          </Txt>
        ) : null}
      </Card>

      {textLang === 'sa' ? (
        <Txt size={12} color={C.inkSoft} center style={{ marginTop: 16 }}>
          {t('laghuGuru')}
        </Txt>
      ) : null}

      <View style={{ gap: 10, marginTop: 10 }}>
        {lines.map((ln, i) => {
          const deva = trackLines(track)[i];
          const active = i === current;
          const expanded = openLine === i;
          return (
            <Pressable key={i} onPress={() => setOpenLine(expanded ? null : i)} style={[styles.line, active && styles.lineActive]}>
              {mode !== 'roman' ? (
                <Txt size={20} weight="display" color={C.primaryDeep}>
                  {deva}
                </Txt>
              ) : null}
              {mode !== 'deva' ? (
                <Txt size={mode === 'roman' ? 18 : 14} color={mode === 'roman' ? C.primaryDeep : C.inkSoft} style={{ fontStyle: mode === 'roman' ? 'normal' : 'italic' }}>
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
            <Txt size={15} weight="bold" color={C.primaryDeep}>
              {h.title[lang]}
            </Txt>
            <Txt size={14} style={{ marginTop: 4 }}>
              {h.body[lang]}
            </Txt>
            {h.example ? (
              <Txt size={13} color={C.saffron} style={{ marginTop: 6 }}>
                {h.example} · {analyse(h.example, textLang).roman}
              </Txt>
            ) : null}
          </Card>
        ))}
      </View>
      <Txt size={12} color={C.inkFaint} center style={{ marginTop: 18 }}>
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
      <Txt size={20} style={{ fontFamily: F.display, lineHeight: 30 }} color={C.ink}>
        {a.deva}
      </Txt>
      <Txt size={12} color={C.inkSoft}>
        {a.roman}
      </Txt>
      {weights ? (
        <Txt size={13} weight="bold" color={a.guru ? C.goldDeep : C.inkFaint}>
          {weightless ? ' ' : a.guru ? '—' : '◡'}
        </Txt>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  play: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center' },
  line: { backgroundColor: C.card, borderRadius: R.md, padding: 14, borderWidth: 1, borderColor: C.line },
  lineActive: { borderColor: C.saffron, backgroundColor: '#FFF3E4' },
  syllables: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 12 },
  word: { flexDirection: 'row', gap: 2 },
  syl: { alignItems: 'center', minWidth: 34, paddingVertical: 4, paddingHorizontal: 3, borderRadius: 8, backgroundColor: C.bg },
  sylGuru: { backgroundColor: C.goldSoft },
});
