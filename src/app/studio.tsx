import { Redirect } from 'expo-router';
import { useState } from 'react';
import { Pressable, Share, StyleSheet, View } from 'react-native';

import { Button, Card, Chip, Row, Screen, Txt } from '@/components/ui';
import { TRACKS, trackLines } from '@/data/tracks';
import { fmtSecs, usePlayer } from '@/lib/player';
import { useApp } from '@/lib/store';
import { C, F, R } from '@/theme';

/**
 * Content tool: produce the "timings" array for a track's JSON by tapping
 * along with the recording. Not linked from the main navigation; reach it
 * from More → Studio (dev builds) or /studio.
 */
export default function StudioRoute() {
  // A content tool for the team; store builds send anyone who finds the link home.
  if (!__DEV__) return <Redirect href="/" />;
  return <Studio />;
}

function Studio() {
  const { t, lang } = useApp();
  const p = usePlayer();
  const [trackId, setTrackId] = useState(TRACKS[0].id);
  const [marks, setMarks] = useState<number[]>([]);
  const track = TRACKS.find((x) => x.id === trackId)!;
  const lines = trackLines(track);
  const playing = p.track?.id === trackId;

  const tap = () => {
    if (!playing) return;
    if (marks.length >= lines.length) return;
    setMarks([...marks, Math.round(p.position * 10) / 10]);
  };

  const json = `"timings": [${marks.map((m) => m.toFixed(1)).join(', ')}]`;

  return (
    <Screen title={t('studio')}>
      <Txt size={13} color={C.inkSoft}>
        {t('studioHint')}
      </Txt>
      <Row style={{ flexWrap: 'wrap', marginTop: 12 }}>
        {TRACKS.map((tr) => (
          <Chip key={tr.id} label={tr.title[lang]} active={tr.id === trackId} onPress={() => (setTrackId(tr.id), setMarks([]))} />
        ))}
      </Row>

      <Card style={{ marginTop: 16 }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <Button
            title={playing && p.playing ? '❚❚' : '▶'}
            onPress={() => {
              if (!playing) {
                setMarks([]);
                p.play([trackId]);
              } else p.toggle();
            }}
            style={{ width: 72 }}
          />
          <Txt size={20} weight="bold">
            {fmtSecs(playing ? p.position : 0)}
          </Txt>
          <Button title={t('reset')} variant="ghost" onPress={() => (setMarks([]), playing && p.seek(0))} />
        </Row>
        {track.placeholder ? (
          <Txt size={12} color={C.bad} style={{ marginTop: 8 }}>
            {t('placeholderAudio')}
          </Txt>
        ) : null}
      </Card>

      <Pressable onPress={tap} style={({ pressed }) => [styles.tap, pressed && { opacity: 0.8 }, !playing && { opacity: 0.4 }]}>
        <Txt size={14} color="#fff">
          {t('tapLine')} {Math.min(marks.length + 1, lines.length)}/{lines.length}
        </Txt>
        <Txt size={20} color="#fff" center style={{ fontFamily: F.display, lineHeight: 32, marginTop: 6 }} numberOfLines={2}>
          {lines[marks.length] ?? '✓'}
        </Txt>
      </Pressable>

      <View style={{ gap: 6, marginTop: 16 }}>
        {lines.map((l, i) => (
          <Row key={i} style={{ alignItems: 'flex-start' }}>
            <Txt size={13} color={marks[i] !== undefined ? C.good : C.inkFaint} style={{ width: 56 }}>
              {marks[i] !== undefined ? marks[i].toFixed(1) : '—'}
            </Txt>
            <Txt size={14} style={{ flex: 1 }}>
              {l}
            </Txt>
          </Row>
        ))}
      </View>

      <Card style={{ marginTop: 16, backgroundColor: C.night }}>
        <Txt size={13} color="#FFE7B0" selectable>
          {json}
        </Txt>
      </Card>
      <Button title={t('copyTimings')} icon="share-outline" variant="outline" style={{ marginTop: 12 }} disabled={marks.length !== lines.length} onPress={() => Share.share({ message: json })} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  tap: { marginTop: 16, backgroundColor: C.primary, borderRadius: R.lg, padding: 22, alignItems: 'center', minHeight: 130, justifyContent: 'center' },
});
