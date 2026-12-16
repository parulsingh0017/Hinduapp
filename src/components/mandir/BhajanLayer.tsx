/**
 * Bhajan inside the mandir (brief §5.5): the deity stays on screen, the words sit on a
 * solid strip below, one big play button. Our own recordings play here; famous versions
 * play in YouTube's embedded player here when we have a verified video, else open the
 * listener's app of choice (never by default).
 */
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut, SlideInDown, SlideOutDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, Txt } from '@/components/ui';
import { YouTubeEmbed } from '@/components/YouTubeEmbed';
import { BHAJANS, SERVICES, serviceUrl, type Bhajan } from '@/data/media';
import { trackById, trackLines, TRACKS } from '@/data/tracks';
import { openExternal } from '@/lib/open';
import { usePlayer } from '@/lib/player';

const L = (lang: string, hi: string, en: string) => (lang === 'hi' ? hi : en);
const GOLD = '#F3C776';

/** `bottomInset`: space to keep clear at the bottom (e.g. a floating tab bar); defaults to the safe area. */
export function BhajanLayer({ deityId, lang, onClose, bottomInset }: { deityId: string; lang: 'hi' | 'en'; onClose: () => void; bottomInset?: number }) {
  const insets = useSafeAreaInsets();
  const pl = usePlayer();
  const ours = [...TRACKS.filter((t) => t.deityId === deityId), ...(deityId === 'vishnu' ? [] : [trackById('om-jai-jagdish')!])];
  const famous = BHAJANS.filter((b) => b.deityId === deityId || b.id === 'om-jai-jagdish');
  const [open, setOpen] = useState<Bhajan | null>(null);

  const playing = pl.track && ours.some((t) => t.id === pl.track!.id) ? pl.track : null;
  const lines = playing ? trackLines(playing) : [];
  const cur = playing?.timings
    ? Math.max(
        0,
        playing.timings.findLastIndex((s) => s <= pl.position),
      )
    : -1;

  return (
    <Animated.View entering={FadeIn.duration(250)} exiting={FadeOut.duration(250)} style={StyleSheet.absoluteFill}>
      <Pressable style={{ flex: 1 }} onPress={onClose} accessibilityLabel={L(lang, 'बंद करें', 'Close')} />
      <Animated.View entering={SlideInDown.duration(320)} exiting={SlideOutDown.duration(250)} style={[styles.panel, { paddingBottom: bottomInset ?? insets.bottom + 12 }]}>
        <View style={styles.grabber} />
        {playing ? (
          <View style={{ paddingHorizontal: 20 }}>
            <Txt size={15} color="#D9C3A3" center>
              {playing.title[lang]}
              {playing.placeholder ? L(lang, ' · तानपुरा के साथ, साथ में गाइए', ' · sing along with the tanpura') : ''}
            </Txt>
            <ScrollView style={{ maxHeight: 190, marginTop: 10 }} contentContainerStyle={{ gap: 6 }}>
              {(cur >= 0 ? lines.slice(Math.max(0, cur - 1), cur + 3) : lines.slice(0, 8)).map((ln, i) => {
                const isCur = cur >= 0 ? lines.indexOf(ln) === cur : i === 0;
                return (
                  <Txt key={`${i}-${ln}`} size={isCur ? 24 : 18} weight="display" color={isCur ? '#FFF3DC' : '#A99070'} center>
                    {ln}
                  </Txt>
                );
              })}
            </ScrollView>
            <View style={styles.controls}>
              <Pressable onPress={() => pl.stop()} hitSlop={10} style={styles.smallBtn} accessibilityLabel={L(lang, 'रोकें', 'Stop')}>
                <Icon name="stop" size={22} color={GOLD} />
              </Pressable>
              <Pressable onPress={pl.toggle} style={styles.bigBtn} accessibilityRole="button" accessibilityLabel={pl.playing ? L(lang, 'रोकें', 'Pause') : L(lang, 'चलाएं', 'Play')}>
                <Icon name={pl.playing ? 'pause' : 'play'} size={34} color="#2A0F06" />
              </Pressable>
              <Pressable onPress={() => pl.setRepeat(!pl.repeat)} hitSlop={10} style={styles.smallBtn} accessibilityLabel={L(lang, 'दोहराएं', 'Repeat')}>
                <Icon name="repeat" size={22} color={pl.repeat ? GOLD : '#7C6650'} />
              </Pressable>
            </View>
          </View>
        ) : open ? (
          <View style={{ paddingHorizontal: 20 }}>
            <Txt size={20} weight="display" color="#FFF3DC" center>
              {open.title[lang]}
            </Txt>
            {open.youtubeId ? (
              <YouTubeEmbed videoId={open.youtubeId} style={{ height: 200, marginTop: 12, borderRadius: 12, overflow: 'hidden' }} />
            ) : (
              <>
                <Txt size={15} color="#D9C3A3" center style={{ marginTop: 6 }}>
                  {L(lang, 'कहाँ सुनना है?', 'Where would you like to listen?')}
                </Txt>
                <View style={styles.services}>
                  {SERVICES.map((sv) => (
                    <Pressable key={sv.id} onPress={() => openExternal(serviceUrl(sv.id, open.query))} style={styles.service}>
                      <View style={[styles.serviceDot, { backgroundColor: sv.color }]} />
                      <Txt size={16} color="#F6E6CF">
                        {sv.name}
                      </Txt>
                    </Pressable>
                  ))}
                </View>
              </>
            )}
            <Pressable onPress={() => setOpen(null)} style={{ minHeight: 44, justifyContent: 'center', marginTop: 8 }}>
              <Txt size={15} color="#BFA88A" center>
                {L(lang, 'वापस', 'Back')}
              </Txt>
            </Pressable>
          </View>
        ) : (
          <ScrollView style={{ maxHeight: 360 }} contentContainerStyle={{ paddingHorizontal: 16 }}>
            {ours.map((t) => (
              <Pressable key={t.id} onPress={() => pl.play([t.id], 0, t.title)} style={styles.row} accessibilityRole="button">
                <View style={styles.play}>
                  <Icon name="play" size={18} color="#2A0F06" />
                </View>
                <Txt size={18} color="#F6E6CF" style={{ flex: 1 }}>
                  {t.title[lang]}
                </Txt>
              </Pressable>
            ))}
            {famous.length > 0 && (
              <Txt size={14} color="#A48B6C" style={{ marginTop: 14, marginBottom: 4, paddingHorizontal: 6 }}>
                {L(lang, 'मशहूर आवाज़ों में', 'In famous voices')}
              </Txt>
            )}
            {famous.map((b) => (
              <Pressable key={b.id} onPress={() => setOpen(b)} style={styles.row} accessibilityRole="button">
                <View style={[styles.play, { backgroundColor: 'transparent', borderWidth: 1, borderColor: GOLD }]}>
                  <Icon name="musical-notes" size={16} color={GOLD} />
                </View>
                <View style={{ flex: 1 }}>
                  <Txt size={17} color="#F6E6CF">
                    {b.title[lang]}
                  </Txt>
                  {b.artist && (
                    <Txt size={13} color="#A48B6C">
                      {b.artist[lang]}
                    </Txt>
                  )}
                </View>
              </Pressable>
            ))}
          </ScrollView>
        )}
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  panel: { backgroundColor: 'rgba(24,10,5,0.97)', borderTopLeftRadius: 24, borderTopRightRadius: 24, borderTopWidth: 1, borderColor: 'rgba(243,199,118,0.25)' },
  grabber: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: 'rgba(243,199,118,0.45)', marginVertical: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 58, paddingHorizontal: 6 },
  play: { width: 40, height: 40, borderRadius: 20, backgroundColor: GOLD, alignItems: 'center', justifyContent: 'center' },
  controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 34, marginTop: 14 },
  bigBtn: { width: 72, height: 72, borderRadius: 36, backgroundColor: GOLD, alignItems: 'center', justifyContent: 'center' },
  smallBtn: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  services: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center', marginTop: 12 },
  service: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 46, paddingHorizontal: 14, borderRadius: 23, borderWidth: 1, borderColor: 'rgba(243,199,118,0.35)' },
  serviceDot: { width: 10, height: 10, borderRadius: 5 },
});
