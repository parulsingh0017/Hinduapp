import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Card, Chip, Icon, Row, Screen, Section, Txt, type IconName, D } from '@/components/ui';
import type { StringKey } from '@/lib/i18n';
import { deleteMyData } from '@/lib/backend';
import { useApp } from '@/lib/store';
import { BRAND, TAB_CLEARANCE } from '@/theme';

const LINKS: { label: StringKey; icon: IconName; to: string }[][] = [
  [
    { label: 'profile', icon: 'person-outline', to: '/profile' },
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
    { label: 'stories', icon: 'book-outline', to: '/katha' },
    { label: 'imageCredits', icon: 'camera-outline', to: '/credits' },
  ],
];

export default function More() {
  const { t, lang, set, city, startOver } = useApp();
  const [deleting, setDeleting] = useState<'idle' | 'confirm' | 'busy' | 'failed'>('idle');
  const [confirming, setConfirming] = useState(false);
  return (
    <Screen tone="dark" title={t('more')} back={false} bottomInset={TAB_CLEARANCE}>
      <Section title={t('settings')} style={{ marginTop: 4 }} />
      <Card>
        <Txt size={14} color={D.inkSoft}>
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
              <Txt size={14} color={D.inkSoft}>
                {t('city')}
              </Txt>
              <Txt size={16} weight="bold">
                {city.name[lang]}
              </Txt>
            </View>
            <Icon name="chevron-forward" color={D.inkFaint} />
          </Row>
        </Pressable>
      </Card>

      {LINKS.map((group, gi) => (
        <Card key={gi} style={{ marginTop: 16, paddingVertical: 4 }}>
          {group.map((l, i) => (
            <Pressable key={l.to} onPress={() => router.push(l.to as never)} style={[styles.link, i < group.length - 1 && styles.linkBorder]}>
              <Icon name={l.icon} color={D.gold} />
              <Txt size={16} style={{ flex: 1 }}>
                {t(l.label)}
              </Txt>
              <Icon name="chevron-forward" color={D.inkFaint} size={18} />
            </Pressable>
          ))}
        </Card>
      ))}

      {__DEV__ ? (
        <Card style={{ marginTop: 16, paddingVertical: 4 }}>
          <Pressable onPress={() => router.push('/studio')} style={styles.link}>
            <Icon name="mic-outline" color={D.gold} />
            <Txt size={16} style={{ flex: 1 }}>
              {t('studio')}
            </Txt>
            <Icon name="chevron-forward" color={D.inkFaint} size={18} />
          </Pressable>
        </Card>
      ) : null}

      <Card style={{ marginTop: 16, paddingVertical: 4 }}>
        <Pressable
          onPress={async () => {
            if (deleting === 'idle') return setDeleting('confirm');
            if (deleting !== 'confirm') return;
            setDeleting('busy');
            const ok = await deleteMyData();
            if (!ok) return setDeleting('failed');
            setDeleting('idle');
            startOver();
            router.replace('/');
          }}
          style={styles.link}
          accessibilityRole="button">
          <Icon name="trash-outline" color={D.bad} />
          <View style={{ flex: 1 }}>
            <Txt size={16} color={deleting === 'confirm' ? D.bad : D.ink}>
              {deleting === 'confirm'
                ? lang === 'hi' ? 'पक्का? फिर से दबाएँ' : 'Sure? Tap again'
                : deleting === 'busy'
                  ? lang === 'hi' ? 'मिटा रहे हैं…' : 'Deleting…'
                  : lang === 'hi' ? 'मेरा खाता और डेटा मिटाएँ' : 'Delete my account and data'}
            </Txt>
            <Txt size={12} color={deleting === 'failed' ? D.bad : D.inkSoft}>
              {deleting === 'failed'
                ? lang === 'hi' ? 'इंटरनेट से जुड़कर फिर कोशिश करें।' : 'Connect to the internet and try again.'
                : lang === 'hi' ? 'सर्वर से आपका खाता और उपयोग का रिकॉर्ड हमेशा के लिए हट जाएगा, और ऐप शुरू से खुलेगा।' : 'Removes your account and usage record from our server for good, and resets the app.'}
            </Txt>
          </View>
        </Pressable>
      </Card>

      <Card style={{ marginTop: 16, paddingVertical: 4 }}>
        <Pressable
          onPress={() => {
            if (!confirming) return setConfirming(true);
            setConfirming(false);
            startOver();
            router.replace('/');
          }}
          style={styles.link}>
          <Icon name="refresh" color={D.bad} />
          <View style={{ flex: 1 }}>
            <Txt size={16} color={confirming ? D.bad : D.ink}>
              {confirming ? (lang === 'hi' ? 'पक्का? फिर से दबाएँ' : 'Sure? Tap again') : lang === 'hi' ? 'शुरू से शुरू करें' : 'Start over'}
            </Txt>
            {confirming ? (
              <Txt size={12} color={D.inkSoft}>
                {lang === 'hi' ? 'आपके भगवान, दीप, स्ट्रीक और संकल्प मिट जाएंगे' : 'Your Gods, lamp, streak and sankalp will be cleared'}
              </Txt>
            ) : null}
          </View>
        </Pressable>
      </Card>

      <Txt size={12} color={D.inkFaint} center style={{ marginTop: 24 }}>
        {BRAND.name[lang]} · {BRAND.tagline[lang]}
      </Txt>
    </Screen>
  );
}

const styles = StyleSheet.create({
  sep: { height: 1, backgroundColor: D.line, marginVertical: 14 },
  link: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14 },
  linkBorder: { borderBottomWidth: 1, borderBottomColor: D.line },
});
