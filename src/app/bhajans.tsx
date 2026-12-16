import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { DeityArt } from '@/components/Art';
import { Card, D, Icon, Row, Screen, Txt } from '@/components/ui';
import { YouTubeEmbed } from '@/components/YouTubeEmbed';
import { BHAJANS, LABEL_CHANNELS, SERVICES, serviceUrl, type Bhajan } from '@/data/media';
import { openExternal } from '@/lib/open';
import { usePlayer } from '@/lib/player';
import { useApp } from '@/lib/store';
import { R } from '@/theme';

export default function Bhajans() {
  const { t } = useApp();
  const [open, setOpen] = useState<string | null>(BHAJANS[0].id);
  return (
    <Screen title={t('bhajans')} subtitle={t('bhajansSub')} tone="dark">
      <View style={{ gap: 12 }}>
        {BHAJANS.map((b, i) => (
          <BhajanRow key={b.id} b={b} i={i} open={open === b.id} onToggle={() => setOpen(open === b.id ? null : b.id)} />
        ))}
      </View>
      <Pressable onPress={() => openExternal(`https://www.youtube.com/@${LABEL_CHANNELS[0].handle}`)} style={{ marginTop: 20 }}>
        <Row style={{ justifyContent: 'center' }} gap={6}>
          <Icon name="logo-youtube" size={20} color={D.gold} />
          <Txt size={15} weight="medium" color={D.gold}>
            {LABEL_CHANNELS[0].name} →
          </Txt>
        </Row>
      </Pressable>
      <Txt size={12} color={D.inkFaint} center style={{ marginTop: 12 }}>
        {t('bhajanNote')}
      </Txt>
    </Screen>
  );
}

function BhajanRow({ b, i, open, onToggle }: { b: Bhajan; i: number; open: boolean; onToggle: () => void }) {
  const { t, lang } = useApp();
  const p = usePlayer();
  return (
    <View style={[styles.card, open && styles.cardOpen]}>
      <Pressable onPress={onToggle} style={styles.head} accessibilityRole="button" accessibilityState={{ expanded: open }}>
        <DeityArt deityId={b.deityId} size={60} radius={12} variant={i} />
        <View style={{ flex: 1 }}>
          <Txt size={17} weight="bold" color={open ? D.gold : D.ink} numberOfLines={1}>
            {b.title[lang]}
          </Txt>
          {b.artist ? (
            <Txt size={14} color={D.inkSoft}>
              {b.artist[lang]}
            </Txt>
          ) : null}
        </View>
        <Icon name={open ? 'chevron-up' : 'chevron-down'} color={D.goldMuted} size={20} />
      </Pressable>
      {open ? (
        <View style={{ paddingHorizontal: 12, paddingBottom: 14, gap: 12 }}>
          {b.youtubeId ? <YouTubeEmbed videoId={b.youtubeId} style={{ borderRadius: R.md }} /> : null}
          <Txt size={14} color={D.inkSoft}>
            {t('listenOn')}
          </Txt>
          <View style={styles.services}>
            {SERVICES.map((s) => (
              <Pressable key={s.id} onPress={() => openExternal(serviceUrl(s.id, b.query))} style={({ pressed }) => [styles.service, pressed && { opacity: 0.7 }]}>
                <View style={[styles.dot, { backgroundColor: s.color }]} />
                <Txt size={14} weight="medium">
                  {s.name}
                </Txt>
              </Pressable>
            ))}
          </View>
          {b.trackId ? (
            <Card
              style={{ padding: 14, backgroundColor: D.goldWash, borderColor: 'rgba(243,199,118,0.35)' }}
              onPress={() => {
                p.play([b.trackId!]);
                router.push('/player');
              }}>
              <Row>
                <Icon name="book-outline" color={D.gold} size={20} />
                <Txt size={15} weight="medium" color={D.gold} style={{ flex: 1 }}>
                  {t('ourRecitation')}
                </Txt>
                <Icon name="chevron-forward" color={D.gold} size={18} />
              </Row>
            </Card>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: D.card, borderRadius: R.lg, borderWidth: 1, borderColor: D.line, overflow: 'hidden' },
  cardOpen: { borderColor: 'rgba(243,199,118,0.4)' },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 },
  services: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  service: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: R.pill, borderWidth: 1, borderColor: 'rgba(243,199,118,0.4)' },
  dot: { width: 10, height: 10, borderRadius: 5 },
});
