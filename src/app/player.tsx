import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DeityArt } from '@/components/Art';
import { TrackCard } from '@/components/blocks';
import { FavButton, Icon, IconBtn, Row, Tabs, Txt } from '@/components/ui';
import { deityById } from '@/data/deities';
import { TRACKS, trackById } from '@/data/tracks';
import { fmtSecs, usePlayer } from '@/lib/player';
import { useApp } from '@/lib/store';
import { C, F, R } from '@/theme';

export default function Player() {
  const insets = useSafeAreaInsets();
  const p = usePlayer();
  const { lang, t } = useApp();
  const [mode, setMode] = useState<'audio' | 'text'>('audio');
  const [tab, setTab] = useState<'details' | 'foryou'>('details');
  const [barW, setBarW] = useState(1);

  const track = p.track;
  if (!track) {
    return (
      <View style={[styles.empty, { paddingTop: insets.top + 40 }]}>
        <Txt size={16} color={C.inkSoft}>
          {lang === 'hi' ? 'कुछ नहीं चल रहा' : 'Nothing playing'}
        </Txt>
        <Txt size={16} color={C.saffron} onPress={() => router.replace('/prayers')} style={{ marginTop: 12 }}>
          {t('prayers')} →
        </Txt>
      </View>
    );
  }

  const deity = deityById(track.deityId);
  const colors = deity?.colors ?? [C.gold, C.primary];
  const progress = p.duration ? p.position / p.duration : 0;
  const verseIdx = Math.min(track.verses.length - 1, Math.floor(progress * track.verses.length));
  const upNext = p.queue.trackIds.slice(p.index + 1).map((id) => trackById(id)!).filter(Boolean);
  const related = TRACKS.filter((x) => x.id !== track.id && (x.deityId === track.deityId || x.kind === track.kind)).slice(0, 6);

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 40 }} showsVerticalScrollIndicator={false}>
        <LinearGradient colors={[colors[0], colors[1], C.night]} style={{ paddingTop: insets.top + 8, paddingHorizontal: 20, paddingBottom: 24 }}>
          <Row style={{ justifyContent: 'space-between' }}>
            <IconBtn name="chevron-down" color="#fff" size={28} onPress={() => router.back()} label="close" />
            <View style={styles.toggle}>
              <Pressable onPress={() => setMode('audio')} style={[styles.toggleBtn, mode === 'audio' && styles.toggleOn]}>
                <Icon name="volume-medium" size={16} color="#fff" />
                <Txt size={13} color="#fff" weight="medium">
                  {t('audio')}
                </Txt>
              </Pressable>
              <Pressable onPress={() => setMode('text')} style={[styles.toggleBtn, mode === 'text' && styles.toggleOn]}>
                <Icon name="book" size={16} color="#fff" />
                <Txt size={13} color="#fff" weight="medium">
                  {t('lyrics')}
                </Txt>
              </Pressable>
            </View>
            <FavButton id={`track:${track.id}`} color="#fff" />
          </Row>

          {mode === 'audio' ? (
            <DeityArt deityId={track.deityId} width={1000} height={320} radius={24} style={{ width: '100%', marginTop: 20 }} variant={track.id.length} />
          ) : (
            <ScrollView style={styles.textBox} contentContainerStyle={{ padding: 18 }} nestedScrollEnabled>
              {track.verses.map((v, i) => (
                <Txt
                  key={i}
                  weight="display"
                  size={18}
                  color={i === verseIdx && p.playing ? '#FFE7B0' : 'rgba(255,255,255,0.85)'}
                  center
                  style={{ marginBottom: 16, fontFamily: F.display }}>
                  {v}
                </Txt>
              ))}
            </ScrollView>
          )}

          <Txt size={24} weight="bold" color="#fff" style={{ marginTop: 20 }}>
            {track.title[lang]}
          </Txt>
          <Txt size={14} color="rgba(255,255,255,0.75)">
            {p.queue.title ? `${p.queue.title[lang]} · ${p.index + 1}/${p.queue.trackIds.length}` : deity?.name[lang]}
          </Txt>

          <Pressable
            onLayout={(e) => setBarW(e.nativeEvent.layout.width)}
            onPress={(e) => p.seek((e.nativeEvent.locationX / barW) * (p.duration || 0))}
            style={styles.barHit}
            accessibilityLabel="seek">
            <View style={styles.bar}>
              <View style={[styles.barFill, { width: `${progress * 100}%` }]} />
              <View style={[styles.knob, { left: `${progress * 100}%` }]} />
            </View>
          </Pressable>
          <Row style={{ justifyContent: 'space-between' }}>
            <Txt size={13} color="rgba(255,255,255,0.8)">
              {fmtSecs(p.position)}
            </Txt>
            <Txt size={13} color="rgba(255,255,255,0.8)">
              {fmtSecs(p.duration)}
            </Txt>
          </Row>

          <Row style={{ justifyContent: 'space-between', marginTop: 12 }}>
            <IconBtn name={p.repeat ? 'repeat' : 'repeat-outline'} color={p.repeat ? C.gold : 'rgba(255,255,255,0.7)'} onPress={() => p.setRepeat(!p.repeat)} label="repeat" />
            <IconBtn name="play-skip-back" color="#fff" onPress={p.prev} label="previous" />
            <IconBtn name="play-back" color="#fff" onPress={() => p.skip(-10)} label="back 10 seconds" />
            <Pressable onPress={p.toggle} style={styles.playBtn} accessibilityLabel="play pause">
              <Icon name={p.playing ? 'pause' : 'play'} size={34} color={C.primaryDeep} />
            </Pressable>
            <IconBtn name="play-forward" color="#fff" onPress={() => p.skip(10)} label="forward 10 seconds" />
            <IconBtn name="play-skip-forward" color="#fff" onPress={p.next} label="next" />
            <View style={{ width: 40 }} />
          </Row>
          <Txt size={11} color="rgba(255,255,255,0.55)" center style={{ marginTop: 14 }}>
            {t('placeholderAudio')}
          </Txt>
        </LinearGradient>

        <View style={styles.sheet}>
          <Tabs
            tabs={[
              { key: 'details', label: t('details') },
              { key: 'foryou', label: t('forYou') },
            ]}
            value={tab}
            onChange={setTab}
          />
          {tab === 'details' ? (
            <View style={{ paddingTop: 16 }}>
              <Txt size={20} weight="bold" color={C.primaryDeep}>
                {t('nowPlaying')}
              </Txt>
              <Row style={{ marginTop: 12, alignItems: 'flex-start' }} gap={14}>
                <DeityArt deityId={track.deityId} size={110} radius={16} />
                <View style={{ flex: 1 }}>
                  <Txt size={18} weight="bold">
                    {track.title[lang]}
                  </Txt>
                  <Row gap={4}>
                    <Icon name="list" size={14} color={C.inkSoft} />
                    <Txt size={13} color={C.inkSoft}>
                      {track.verses.length} {t('verses')}
                    </Txt>
                  </Row>
                </View>
              </Row>
              <Txt size={15} color={C.ink} style={{ marginTop: 12 }}>
                {track.about[lang]}
              </Txt>
              {upNext.length > 0 && (
                <>
                  <Txt size={20} weight="bold" color={C.primaryDeep} style={{ marginTop: 24, marginBottom: 12 }}>
                    {t('upNext')}
                  </Txt>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 14 }}>
                    {upNext.map((x) => (
                      <TrackCard key={x.id} track={x} queue={p.queue.trackIds} width={130} />
                    ))}
                  </ScrollView>
                </>
              )}
            </View>
          ) : (
            <View style={{ paddingTop: 16, flexDirection: 'row', flexWrap: 'wrap', gap: 14 }}>
              {related.map((x) => (
                <TrackCard key={x.id} track={x} width={150} />
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  empty: { flex: 1, alignItems: 'center', backgroundColor: C.bg },
  toggle: { flexDirection: 'row', backgroundColor: 'rgba(0,0,0,0.2)', borderRadius: R.pill, padding: 3 },
  toggleBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 12, paddingVertical: 6, borderRadius: R.pill },
  toggleOn: { backgroundColor: 'rgba(255,255,255,0.25)' },
  textBox: { marginTop: 20, height: 320, borderRadius: 24, backgroundColor: 'rgba(0,0,0,0.28)' },
  barHit: { paddingVertical: 14, marginTop: 10 },
  bar: { height: 4, backgroundColor: 'rgba(255,255,255,0.3)', borderRadius: 2 },
  barFill: { height: 4, backgroundColor: '#fff', borderRadius: 2 },
  knob: { position: 'absolute', top: -5, width: 14, height: 14, marginLeft: -7, borderRadius: 7, backgroundColor: '#fff' },
  playBtn: { width: 72, height: 72, borderRadius: 36, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  sheet: { backgroundColor: C.bg, marginTop: -16, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 16 },
});
