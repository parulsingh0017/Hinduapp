import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Txt } from '@/components/ui';
import { mandirDeity } from '@/data/visuals';
import { useApp } from '@/lib/store';

import { Bell, DiyaMini, Marigold } from './objects';

type Row = { hi: string; en: string; to: string; art: () => ReactNode };

const thumb = (id: string) => <Image source={mandirDeity(id)!.image} style={styles.thumbImg} contentFit="cover" contentPosition="top" />;

const ROWS: Row[] = [
  { hi: 'भजन और आरती', en: 'Bhajans & aarti', to: '/prayers', art: () => thumb('krishna') },
  { hi: 'मंदिर से लाइव दर्शन', en: 'Live darshan from temples', to: '/darshan', art: () => thumb('shiva') },
  { hi: 'जाप माला', en: 'Japa mala', to: '/japa', art: () => <Marigold size={34} hue="yellow" /> },
  { hi: 'ध्यान', en: 'Meditation', to: '/meditation', art: () => <DiyaMini size={36} /> },
  { hi: 'मंत्र सही बोलना सीखें', en: 'Say mantras right', to: '/learn', art: () => thumb('saraswati') },
  { hi: 'आज का पंचांग', en: "Today's panchang", to: '/panchang', art: () => <Bell size={26} /> },
  { hi: 'त्योहार और व्रत', en: 'Festivals & vrats', to: '/festivals', art: () => thumb('lakshmi') },
  { hi: 'राशिफल', en: 'Horoscope', to: '/jyotish', art: () => <Marigold size={30} hue="yellow" /> },
  { hi: 'सेटिंग', en: 'Settings', to: '/more', art: () => <Marigold size={30} /> },
];

export function MoreSheet({ visible, onClose, onBhajan }: { visible: boolean; onClose: () => void; onBhajan: () => void }) {
  const insets = useSafeAreaInsets();
  const { lang, startOver } = useApp();
  const [confirming, setConfirming] = useState(false);
  const close = () => {
    setConfirming(false);
    onClose();
  };
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={close}>
      <Pressable style={styles.scrim} onPress={close} />
      <View style={[styles.sheet, { paddingBottom: insets.bottom + 12 }]}>
        <View style={styles.grabber} />
        <ScrollView contentContainerStyle={{ paddingHorizontal: 16 }}>
          {ROWS.map((r) => (
            <Pressable
              key={r.to}
              accessibilityRole="button"
              onPress={() => {
                close();
                if (r.to === '/prayers') onBhajan();
                else router.push(r.to as never);
              }}
              style={({ pressed }) => [styles.row, pressed && { backgroundColor: 'rgba(243,199,118,0.08)' }]}>
              <View style={styles.thumb}>{r.art()}</View>
              <Txt size={18} color="#F6E6CF" style={{ flex: 1 }}>
                {lang === 'hi' ? r.hi : r.en}
              </Txt>
            </Pressable>
          ))}
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              if (!confirming) return setConfirming(true);
              close();
              startOver();
            }}
            style={({ pressed }) => [styles.row, pressed && { backgroundColor: 'rgba(243,199,118,0.08)' }]}>
            <View style={styles.thumb}>
              <Txt size={24} color="#F3C776">
                ↺
              </Txt>
            </View>
            <View style={{ flex: 1 }}>
              <Txt size={18} color={confirming ? '#F3C776' : '#F6E6CF'}>
                {confirming
                  ? lang === 'hi'
                    ? 'पक्का? फिर से दबाएँ'
                    : 'Sure? Tap again'
                  : lang === 'hi'
                    ? 'शुरू से शुरू करें'
                    : 'Start over'}
              </Txt>
              {confirming ? (
                <Txt size={13} color="rgba(246,230,207,0.7)">
                  {lang === 'hi' ? 'आपके भगवान, दीप और संकल्प के दिन मिट जाएंगे' : 'Your Gods, lamp and sankalp days will be cleared'}
                </Txt>
              ) : null}
            </View>
          </Pressable>
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)' },
  sheet: { backgroundColor: '#1E0D07', borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '78%', borderTopWidth: 1, borderColor: 'rgba(243,199,118,0.25)' },
  grabber: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: 'rgba(243,199,118,0.45)', marginVertical: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 64, paddingHorizontal: 6, borderRadius: 14 },
  thumb: { width: 48, height: 48, borderRadius: 12, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(60,26,10,0.9)' },
  thumbImg: { width: 48, height: 48 },
});
