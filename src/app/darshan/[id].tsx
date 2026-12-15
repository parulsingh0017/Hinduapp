import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { DeityArt } from '@/components/Art';
import { Button, Card, Chip, Icon, Row, Screen, Txt } from '@/components/ui';
import { YouTubeEmbed } from '@/components/YouTubeEmbed';
import { liveUrl, templeById } from '@/data/media';
import { openExternal } from '@/lib/open';
import { useApp } from '@/lib/store';
import { C, R } from '@/theme';

export default function Darshan() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, lang } = useApp();
  const temple = templeById(id);
  const [srcIdx, setSrcIdx] = useState(0);
  if (!temple) return <Screen title={t('liveDarshan')}>{null}</Screen>;
  const src = temple.sources[srcIdx];

  return (
    <Screen title={temple.name[lang]} subtitle={temple.place[lang]}>
      {src.kind === 'channel' ? (
        <YouTubeEmbed channelId={src.channelId} style={{ borderRadius: R.lg }} />
      ) : (
        <Pressable onPress={() => openExternal(liveUrl(src))} style={styles.poster}>
          <DeityArt deityId={temple.deityId} width={800} height={450} radius={0} style={StyleSheet.absoluteFill} variant={5} />
          <View style={styles.posterBtn}>
            <Icon name="logo-youtube" size={22} color="#fff" />
            <Txt size={15} weight="bold" color="#fff">
              {t('openInYouTube')}
            </Txt>
          </View>
        </Pressable>
      )}

      {temple.sources.length > 1 ? (
        <Row style={{ marginTop: 12, flexWrap: 'wrap' }}>
          {temple.sources.map((s, i) => (
            <Chip key={i} label={('label' in s && s.label ? s.label[lang] : `${i + 1}`) as string} active={i === srcIdx} onPress={() => setSrcIdx(i)} />
          ))}
        </Row>
      ) : null}

      <Row gap={6} style={{ marginTop: 14 }}>
        <Icon name={temple.official ? 'checkmark-circle' : 'help-circle-outline'} size={16} color={temple.official ? C.good : C.inkFaint} />
        <Txt size={13} color={temple.official ? C.good : C.inkSoft}>
          {temple.official ? t('officialChannel') : t('notVerified')}
        </Txt>
      </Row>
      {temple.note ? (
        <Txt size={15} style={{ marginTop: 8 }}>
          {temple.note[lang]}
        </Txt>
      ) : null}

      <Card style={{ marginTop: 16, backgroundColor: C.goldSoft }}>
        <Txt size={13} color={C.inkSoft}>
          {src.kind === 'search' ? t('searchHint') : t('liveHint')}
        </Txt>
      </Card>

      <View style={{ gap: 10, marginTop: 18 }}>
        {src.kind === 'channel' ? <Button title={t('openInYouTube')} icon="logo-youtube" variant="outline" onPress={() => openExternal(liveUrl(src))} /> : null}
        {temple.site ? <Button title={t('officialSite')} icon="globe-outline" variant="ghost" onPress={() => openExternal(temple.site!)} /> : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  poster: { aspectRatio: 16 / 9, borderRadius: R.lg, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  posterBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: 'rgba(0,0,0,0.55)', paddingHorizontal: 18, paddingVertical: 10, borderRadius: R.pill },
});
