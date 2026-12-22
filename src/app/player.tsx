import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, Share, StyleSheet, Switch, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DeityArt } from '@/components/Art';
import { TrackCard } from '@/components/blocks';
import { FavButton, Icon, IconBtn, Row, Tabs, Txt } from '@/components/ui';
import { deityById } from '@/data/deities';
import { BHAJANS, SERVICES, serviceUrl } from '@/data/media';
import { TRACKS, trackById, trackLines } from '@/data/tracks';
import { deityPaintings } from '@/data/visuals';
import { openExternal } from '@/lib/open';
import { fmtSecs, JAAP, usePlayer } from '@/lib/player';
import { useApp } from '@/lib/store';
import { C, F, R } from '@/theme';

const FALLBACK_ART = require('../../assets/icons3d/card-aarti.png');
/** Most-played prayers, offered when nothing related exists. */
const POPULAR = ['hanuman-chalisa', 'om-jai-jagdish', 'gayatri', 'mahamrityunjaya'];

export default function Player() {
  const insets = useSafeAreaInsets();
  const p = usePlayer();
  const { lang, t } = useApp();
  // Prayers without a recording open as read-along text; the tanpura plays underneath for chanting along.
  const [modePref, setMode] = useState<'audio' | 'text' | null>(null);
  const [tab, setTab] = useState<'details' | 'foryou'>('details');
  const [barW, setBarW] = useState(1);
  const [showLine, setShowLine] = useState(true);
  const [sheet, setSheet] = useState(false);

  const track = p.track;
  if (!track) {
    return (
      <View style={[styles.empty, { paddingTop: insets.top + 40 }]}>
        <Image source={require('../../assets/icons3d/prarthana.png')} style={{ width: 120, height: 120, marginBottom: 8 }} />
        <Txt size={16} color="#F6E6CF">
          {lang === 'hi' ? 'कुछ नहीं चल रहा' : 'Nothing playing'}
        </Txt>
        <Txt size={16} color={C.saffron} onPress={() => router.replace('/prayers')} style={{ marginTop: 12 }}>
          {t('prayers')} →
        </Txt>
      </View>
    );
  }

  const mode = modePref ?? (track.placeholder ? 'text' : 'audio');
  const deity = deityById(track.deityId);
  const backdrop = deityPaintings(track.deityId)[0] ?? FALLBACK_ART;
  const progress = p.duration ? p.position / p.duration : 0;
  const lines = trackLines(track);
  // Synced lyrics when the recording has timings; otherwise spread evenly.
  const timings = !track.placeholder ? track.timings : undefined;
  let lineIdx = Math.min(lines.length - 1, Math.floor(progress * lines.length));
  if (timings) {
    lineIdx = 0;
    while (lineIdx + 1 < timings.length && timings[lineIdx + 1] <= p.position + 0.05) lineIdx++;
  }
  const fullVersion = BHAJANS.find((b) => b.trackId === track.id);
  const RATES = [0.75, 1, 1.25];
  const upNext = p.queue.trackIds
    .slice(p.index + 1)
    .map((id) => trackById(id)!)
    .filter(Boolean);
  const L = (hi: string, en: string) => (lang === 'hi' ? hi : en);
  // For you: same God first, then the same kind of prayer; never the one playing
  const sameDeity = TRACKS.filter((x) => x.id !== track.id && x.deityId === track.deityId);
  const sameKind = TRACKS.filter((x) => x.id !== track.id && x.deityId !== track.deityId && x.kind === track.kind);
  let related = [...sameDeity, ...sameKind].slice(0, 6);
  if (!related.length)
    related = POPULAR.map((id) => trackById(id))
      .filter((x): x is NonNullable<typeof x> => !!x && x.id !== track.id)
      .slice(0, 3);

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 40 }} showsVerticalScrollIndicator={false}>
        <View style={{ paddingTop: insets.top + 8, paddingHorizontal: 20, paddingBottom: 40, overflow: 'hidden' }}>
          {/* the God's own painting, softly blurred, behind everything */}
          <Image source={backdrop} style={StyleSheet.absoluteFill} contentFit="cover" blurRadius={28} />
          <LinearGradient colors={['rgba(20,8,6,0.55)', 'rgba(20,8,6,0.7)', 'rgba(20,8,6,0.95)']} style={StyleSheet.absoluteFill} />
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
            <View style={styles.frame}>
              <DeityArt deityId={track.deityId} width={1000} height={340} radius={20} style={{ width: '100%' }} variant={track.id.length} />
            </View>
          ) : (
            <ScrollView style={styles.textBox} contentContainerStyle={{ padding: 18 }} nestedScrollEnabled>
              {lines.map((v, i) => (
                <Txt key={i} weight="display" size={18} color={i === lineIdx && p.playing && !track.placeholder ? '#FFE7B0' : 'rgba(255,255,255,0.8)'} center style={{ marginBottom: 10, fontFamily: F.display }}>
                  {v}
                </Txt>
              ))}
            </ScrollView>
          )}

          <Txt size={24} weight="bold" color="#fff" style={{ marginTop: 20 }}>
            {track.title[lang]}
          </Txt>
          {p.jaapRound > 0 ? (
            <Txt size={15} weight="bold" color="#F3C776" style={{ marginTop: 2 }}>
              {L('जाप', 'Jaap')} {p.jaapRound}/{JAAP}
            </Txt>
          ) : null}
          <Txt size={14} color="rgba(255,255,255,0.75)">
            {p.queue.title ? `${p.queue.title[lang]} · ${p.index + 1}/${p.queue.trackIds.length}` : deity?.name[lang]}
            {track.credit ? ` · ${t('recitedBy')}: ${track.credit}` : ''}
          </Txt>

          <Row style={{ marginTop: 14, justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <RoundBtn icon="school-outline" label={L('उच्चारण', 'Pronounce')} onPress={() => router.push(`/learn/${track.id}`)} />
            <RoundBtn icon="chatbox-ellipses-outline" label={L('बोल', 'Lyrics')} active={showLine} onPress={() => setShowLine(!showLine)} />
            <RoundBtn icon="repeat" label={L('दोहराएँ', 'Repeat')} active={p.repeat} onPress={() => p.setRepeat(!p.repeat)} />
            <RoundBtn label={L('गति', 'Speed')} text={`${p.rate}×`} active={p.rate !== 1} onPress={() => p.setRate(RATES[(RATES.indexOf(p.rate) + 1) % RATES.length] ?? 1)} />
            <RoundBtn icon="ellipsis-horizontal" label={L('और', 'More')} onPress={() => setSheet(true)} />
          </Row>
          {showLine && mode === 'audio' ? (
            <Txt size={16} color="#fff" weight="display" style={{ marginTop: 12, fontFamily: F.display }} numberOfLines={2}>
              {lines[lineIdx]}
            </Txt>
          ) : null}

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
            <View style={{ width: 40 }} />
            <IconBtn name="play-skip-back" color="#fff" onPress={p.prev} label="previous" />
            <IconBtn name="play-back" color="#fff" onPress={() => p.skip(-10)} label="back 10 seconds" />
            <Pressable onPress={p.toggle} style={styles.playBtn} accessibilityLabel="play pause">
              <Icon name={p.playing ? 'pause' : 'play'} size={34} color="#2A1206" />
            </Pressable>
            <IconBtn name="play-forward" color="#fff" onPress={() => p.skip(10)} label="forward 10 seconds" />
            <IconBtn name="play-skip-forward" color="#fff" onPress={p.next} label="next" />
            <View style={{ width: 40 }} />
          </Row>
          {track.placeholder ? (
            <Txt size={11} color="rgba(255,255,255,0.55)" center style={{ marginTop: 14 }}>
              {t('placeholderAudio')}
            </Txt>
          ) : null}
        </View>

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
              {fullVersion ? (
                <View style={{ marginTop: 16 }}>
                  <Txt size={13} color={C.inkSoft}>
                    {fullVersion.title[lang]}
                    {fullVersion.artist ? ` · ${fullVersion.artist[lang]}` : ''} · {t('listenOn')}
                  </Txt>
                  <Row style={{ flexWrap: 'wrap', marginTop: 8 }}>
                    {SERVICES.map((sv) => (
                      <Pressable key={sv.id} onPress={() => openExternal(serviceUrl(sv.id, fullVersion.query))} style={styles.service}>
                        <View style={[styles.dot, { backgroundColor: sv.color }]} />
                        <Txt size={13} weight="medium">
                          {sv.name}
                        </Txt>
                      </Pressable>
                    ))}
                  </Row>
                </View>
              ) : null}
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

      <Modal visible={sheet} transparent animationType="slide" onRequestClose={() => setSheet(false)}>
        <Pressable style={styles.scrim} onPress={() => setSheet(false)} />
        <View style={[styles.sheetModal, { paddingBottom: insets.bottom + 16 }]}>
          <Row style={{ paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: C.line }}>
            <DeityArt deityId={track.deityId} size={52} radius={10} />
            <View style={{ flex: 1 }}>
              <Txt size={18} weight="bold" color={C.primaryDeep}>
                {track.title[lang]}
              </Txt>
              <Txt size={13} color={C.inkSoft}>
                {deity?.name[lang]}
              </Txt>
            </View>
            <IconBtn name="close" onPress={() => setSheet(false)} label="close" bg={C.bg} />
          </Row>
          <SheetRow icon="information-circle-outline" label={t('aboutPrayer')} onPress={() => (setSheet(false), setTab('details'))} />
          <SheetRow icon="school-outline" label={t('pronounce')} onPress={() => (setSheet(false), router.push(`/learn/${track.id}`))} />
          <SheetRow icon="share-social-outline" label={t('share')} onPress={() => Share.share({ message: `${track.title[lang]}\n\n${track.verses[0]}` }).catch(() => {})} />
          <SheetRow icon="repeat" label={t('loop')} sub={p.repeat ? t('on') : t('off')} right={<Switch value={p.repeat} onValueChange={p.setRepeat} trackColor={{ true: C.saffron }} />} />
          <SheetRow
            icon="chatbox-ellipses-outline"
            label={t('syncedLyrics')}
            sub={showLine ? t('on') : t('off')}
            right={<Switch value={showLine} onValueChange={setShowLine} trackColor={{ true: C.saffron }} />}
          />
          <SheetRow
            icon="close"
            danger
            label={t('endPrayer')}
            onPress={() => {
              setSheet(false);
              p.stop();
              router.back();
            }}
          />
        </View>
      </Modal>
    </View>
  );
}

/** Round control with its name written underneath, so nobody has to guess an icon. */
function RoundBtn({ icon, text, label, onPress, active }: { icon?: React.ComponentProps<typeof Icon>['name']; text?: string; label: string; onPress: () => void; active?: boolean }) {
  return (
    <Pressable onPress={onPress} style={styles.roundWrap} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: !!active }}>
      <View style={[styles.round, active && styles.roundOn]}>
        {icon ? (
          <Icon name={icon} size={22} color="#fff" />
        ) : (
          <Txt size={15} weight="bold" color="#fff">
            {text}
          </Txt>
        )}
      </View>
      <Txt size={12} color={active ? '#FFE7B0' : 'rgba(255,255,255,0.85)'} center numberOfLines={1}>
        {label}
      </Txt>
    </Pressable>
  );
}

function SheetRow({
  icon,
  label,
  sub,
  right,
  onPress,
  danger,
}: {
  icon: React.ComponentProps<typeof Icon>['name'];
  label: string;
  sub?: string;
  right?: React.ReactNode;
  onPress?: () => void;
  danger?: boolean;
}) {
  return (
    <Pressable onPress={onPress} style={styles.sheetRow}>
      <Icon name={icon} color={danger ? C.bad : C.inkSoft} />
      <View style={{ flex: 1 }}>
        <Txt size={16}>{label}</Txt>
        {sub ? (
          <Txt size={13} color={C.inkSoft}>
            {sub}
          </Txt>
        ) : null}
      </View>
      {right}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  empty: { flex: 1, alignItems: 'center', backgroundColor: '#140806' },
  frame: {
    marginTop: 20,
    borderRadius: 24,
    padding: 3,
    backgroundColor: 'rgba(243,199,118,0.55)',
    shadowColor: '#000',
    shadowOpacity: 0.5,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 10,
  },
  toggle: { flexDirection: 'row', backgroundColor: 'rgba(0,0,0,0.35)', borderRadius: R.pill, padding: 3, borderWidth: 1, borderColor: 'rgba(243,199,118,0.3)' },
  toggleBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 12, paddingVertical: 6, borderRadius: R.pill },
  toggleOn: { backgroundColor: 'rgba(243,199,118,0.35)' },
  textBox: { marginTop: 20, height: 346, borderRadius: 24, backgroundColor: 'rgba(20,8,6,0.55)', borderWidth: 1, borderColor: 'rgba(243,199,118,0.35)' },
  barHit: { paddingVertical: 14, marginTop: 10 },
  bar: { height: 4, backgroundColor: 'rgba(255,255,255,0.3)', borderRadius: 2 },
  barFill: { height: 4, backgroundColor: '#F3C776', borderRadius: 2 },
  knob: { position: 'absolute', top: -5, width: 14, height: 14, marginLeft: -7, borderRadius: 7, backgroundColor: '#F3C776' },
  playBtn: { width: 74, height: 74, borderRadius: 37, backgroundColor: '#F3C776', alignItems: 'center', justifyContent: 'center' },
  sheet: { backgroundColor: C.bg, marginTop: -24, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 16 },
  roundWrap: { alignItems: 'center', gap: 4, minWidth: 60 },
  round: { width: 48, height: 48, borderRadius: 24, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' },
  roundOn: { backgroundColor: 'rgba(243,199,118,0.45)' },
  service: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: R.pill, borderWidth: 1, borderColor: C.line, backgroundColor: C.card },
  dot: { width: 10, height: 10, borderRadius: 5 },
  scrim: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)' },
  sheetModal: { backgroundColor: C.card, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 16 },
  sheetRow: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 14 },
});
