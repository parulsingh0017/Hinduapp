import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Card, Chip, Icon, Row, Screen, Section, Txt, type IconName } from '@/components/ui';
import type { StringKey } from '@/lib/i18n';
import { useApp } from '@/lib/store';
import { BRAND, C, TAB_CLEARANCE } from '@/theme';

const LINKS: { label: StringKey; icon: IconName; to: string }[][] = [
  [
    { label: 'profile', icon: 'person-outline', to: '/profile' },
    { label: 'myBookings', icon: 'receipt-outline', to: '/bookings' },
    { label: 'favourites', icon: 'heart-outline', to: '/favorites' },
  ],
  [
    { label: 'panchang', icon: 'calendar-outline', to: '/panchang' },
    { label: 'festivals', icon: 'bonfire-outline', to: '/festivals' },
    { label: 'findRashi', icon: 'sparkles-outline', to: '/rashi-finder' },
  ],
  [
    { label: 'liveDarshan', icon: 'videocam-outline', to: '/darshan' },
    { label: 'bhajans', icon: 'headset-outline', to: '/bhajans' },
    { label: 'meditation', icon: 'leaf-outline', to: '/meditation' },
    { label: 'japa', icon: 'ellipse-outline', to: '/japa' },
    { label: 'pronounce', icon: 'school-outline', to: '/learn' },
  ],
  [
    { label: 'prayers', icon: 'musical-notes-outline', to: '/prayers' },
    { label: 'deities', icon: 'people-outline', to: '/deities' },
    { label: 'wallpapers', icon: 'images-outline', to: '/wallpapers' },
    { label: 'bookPuja', icon: 'business-outline', to: '/puja' },
  ],
];

export default function More() {
  const { t, lang, set, city } = useApp();
  return (
    <Screen title={t('more')} back={false} bottomInset={TAB_CLEARANCE}>
      <Section title={t('settings')} style={{ marginTop: 4 }} />
      <Card>
        <Txt size={14} color={C.inkSoft}>
          {t('language')}
        </Txt>
        <Row style={{ marginTop: 8 }}>
          <Chip label="हिन्दी" active={lang === 'hi'} onPress={() => set({ lang: 'hi' })} />
          <Chip label="English" active={lang === 'en'} onPress={() => set({ lang: 'en' })} />
        </Row>
        <View style={styles.sep} />
        <Pressable onPress={() => router.push('/city')}>
          <Row style={{ justifyContent: 'space-between' }}>
            <View>
              <Txt size={14} color={C.inkSoft}>
                {t('city')}
              </Txt>
              <Txt size={16} weight="bold">
                {city.name[lang]}
              </Txt>
            </View>
            <Icon name="chevron-forward" color={C.inkFaint} />
          </Row>
        </Pressable>
      </Card>

      {LINKS.map((group, gi) => (
        <Card key={gi} style={{ marginTop: 16, paddingVertical: 4 }}>
          {group.map((l, i) => (
            <Pressable key={l.to} onPress={() => router.push(l.to as never)} style={[styles.link, i < group.length - 1 && styles.linkBorder]}>
              <Icon name={l.icon} color={C.primary} />
              <Txt size={16} style={{ flex: 1 }}>
                {t(l.label)}
              </Txt>
              <Icon name="chevron-forward" color={C.inkFaint} size={18} />
            </Pressable>
          ))}
        </Card>
      ))}

      {__DEV__ ? (
        <Card style={{ marginTop: 16, paddingVertical: 4 }}>
          <Pressable onPress={() => router.push('/studio')} style={styles.link}>
            <Icon name="mic-outline" color={C.primary} />
            <Txt size={16} style={{ flex: 1 }}>
              {t('studio')}
            </Txt>
            <Icon name="chevron-forward" color={C.inkFaint} size={18} />
          </Pressable>
        </Card>
      ) : null}

      <Txt size={12} color={C.inkFaint} center style={{ marginTop: 24 }}>
        {BRAND.name[lang]} · {BRAND.tagline[lang]}
      </Txt>
    </Screen>
  );
}

const styles = StyleSheet.create({
  sep: { height: 1, backgroundColor: C.line, marginVertical: 14 },
  link: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14 },
  linkBorder: { borderBottomWidth: 1, borderBottomColor: C.line },
});
