import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TempleArt } from '@/components/TempleArt';
import { Icon, IconBtn, Row, Txt } from '@/components/ui';
import { OFFICIAL_TEMPLES } from '@/data/media';
import { useApp } from '@/lib/store';
import { R } from '@/theme';

/** Temples with a darshan stream: those with a 24x7 official channel first. */
export default function DarshanList() {
  const insets = useSafeAreaInsets();
  const { lang } = useApp();
  const hi = lang === 'hi';
  const temples = [...OFFICIAL_TEMPLES].sort((a, b) => Number(b.sources[0].kind === 'channel') - Number(a.sources[0].kind === 'channel'));
  return (
    <View style={{ flex: 1, backgroundColor: '#140806' }}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: insets.bottom + 40, paddingHorizontal: 16 }}>
        <Row style={{ alignItems: 'center', marginLeft: -8 }}>
          <IconBtn name="chevron-back" color="#F6E6CF" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} label="back" />
          <Txt size={22} weight="bold" color="#F6E6CF">
            {hi ? 'दर्शन' : 'Darshan'}
          </Txt>
        </Row>
        <Txt size={15} color="rgba(246,230,207,0.75)" style={{ marginBottom: 14 }}>
          {hi ? 'मंदिरों के अपने चैनल से। जहाँ 24 घंटे प्रसारण है, वहाँ सीधे यहीं देखें।' : "From the temples' own channels. Where they stream all day, watch right here."}
        </Txt>
        <View style={{ gap: 12 }}>
          {temples.map((tm) => {
            const channel = tm.sources[0].kind === 'channel';
            return (
              <Pressable key={tm.id} onPress={() => router.push(`/darshan/${tm.id}`)} style={({ pressed }) => [styles.card, pressed && { opacity: 0.85 }]} accessibilityRole="button">
                <TempleArt templeId={tm.id} style={styles.art} />
                <View style={{ flex: 1, gap: 2 }}>
                  <Txt size={17} weight="bold" color="#F6E6CF" numberOfLines={2}>
                    {tm.name[lang]}
                  </Txt>
                  <Txt size={13} color="rgba(246,230,207,0.7)">
                    {tm.place[lang]}
                  </Txt>
                  <Row gap={6} style={{ marginTop: 6, alignItems: 'center' }}>
                    {channel ? (
                      <View style={styles.liveTag}>
                        <View style={styles.dot} />
                        <Txt size={12} weight="bold" color="#fff">
                          {hi ? '24 घंटे चैनल' : '24×7 channel'}
                        </Txt>
                      </View>
                    ) : (
                      <Txt size={12} color="#C9A46A">
                        {hi ? 'आरती के समय वीडियो' : 'Videos at aarti times'}
                      </Txt>
                    )}
                  </Row>
                </View>
                <Icon name="chevron-forward" color="rgba(246,230,207,0.5)" size={18} />
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 10, backgroundColor: 'rgba(60,26,10,0.6)', borderRadius: R.lg, borderWidth: 1, borderColor: 'rgba(243,199,118,0.2)' },
  art: { width: 92, height: 92, borderRadius: 14 },
  liveTag: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: 'rgba(179,38,30,0.85)', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#fff' },
});
