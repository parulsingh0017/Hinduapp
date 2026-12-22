import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { DeityArt } from '@/components/Art';
import { D, Icon, Row, Screen, Txt } from '@/components/ui';
import { KATHAS } from '@/data/kathas';
import { REELS } from '@/data/reels';
import { useApp } from '@/lib/store';

/** Bedtime kathas: one story a night, told by the rishi, with the question to ask your child. */
export default function KathaList() {
  const { lang } = useApp();
  const hi = lang === 'hi';
  return (
    <Screen tone="dark" title={hi ? 'रात की कहानी' : 'Bedtime stories'} subtitle={hi ? 'ऋषि दादा की आवाज़ में, बच्चों के लिए' : "In the rishi's voice, for children"}>
      <View style={{ gap: 16 }}>
        {REELS.length ? (
          <View>
            <Txt size={17} weight="bold" color={D.gold} style={{ marginBottom: 10 }}>
              {hi ? 'रील देखें' : 'Watch the reels'}
            </Txt>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
              {REELS.map((r, i) => (
                <Pressable key={r.id} onPress={() => router.push(`/katha/reel/${r.id}`)} style={styles.reel} accessibilityRole="button" accessibilityLabel={r.title[lang]}>
                  <DeityArt deityId={r.deity} width={130} height={230} radius={0} variant={i + 2} />
                  <View style={styles.reelShade} />
                  <View style={styles.reelPlay}>
                    <Icon name="play" size={18} color="#2A1206" />
                  </View>
                  <Txt size={13} weight="bold" color="#fff" numberOfLines={3} style={styles.reelTitle}>
                    {r.title[lang]}
                  </Txt>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        ) : null}
        {KATHAS.map((k, i) => (
          <Pressable key={k.id} onPress={() => router.push(`/katha/${k.id}`)} style={styles.card} accessibilityRole="button">
            <DeityArt deityId={k.deity} width={1000} height={170} radius={0} style={{ width: '100%' }} variant={i + 1} />
            <View style={{ padding: 16, gap: 4 }}>
              <Txt size={19} weight="bold" color={D.ink}>
                {k.title[lang]}
              </Txt>
              <Row gap={6} style={{ alignItems: 'center' }}>
                <Icon name="time-outline" size={15} color={D.inkSoft} />
                <Txt size={14} color={D.inkSoft}>
                  {Math.max(1, Math.round(k.duration / 60))} {hi ? 'मिनट' : 'min'} · {k.source[lang]}
                </Txt>
              </Row>
            </View>
            <View style={styles.play}>
              <Icon name="play" size={22} color="#2A1206" />
            </View>
          </Pressable>
        ))}
        <Txt size={13} color={D.inkFaint} center style={{ marginTop: 6 }}>
          {hi ? 'और कथाएँ जल्द आएँगी। ऋषि दादा की आवाज़ AI से बनाई गई है।' : "Stories are told in Hindi, with more on the way. The rishi's voice is made with AI."}
        </Txt>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 20, overflow: 'hidden', backgroundColor: D.cardSolid, borderWidth: 1, borderColor: D.line },
  reel: { width: 130, height: 230, borderRadius: 16, overflow: 'hidden', backgroundColor: D.cardSolid },
  reelShade: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.3)' },
  reelPlay: { position: 'absolute', top: 10, right: 10, width: 34, height: 34, borderRadius: 17, backgroundColor: D.gold, alignItems: 'center', justifyContent: 'center' },
  reelTitle: { position: 'absolute', left: 10, right: 10, bottom: 10, textShadowColor: 'rgba(0,0,0,0.8)', textShadowRadius: 6 },
  play: { position: 'absolute', right: 16, top: 140, width: 52, height: 52, borderRadius: 26, backgroundColor: D.gold, alignItems: 'center', justifyContent: 'center' },
});
