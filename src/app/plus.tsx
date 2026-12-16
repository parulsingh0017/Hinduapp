/**
 * Mandir Plus. Shown only at a moment of wanting (adding a second God), never mid-puja,
 * never before the user has done a puja. Honest: one price, what you get, no timers.
 * Payments are not wired yet: the button records interest instead of pretending to charge.
 */
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Txt } from '@/components/ui';
import { deityImages, MANDIR_DEITIES } from '@/data/visuals';
import { useApp } from '@/lib/store';

const L = (lang: string, hi: string, en: string) => (lang === 'hi' ? hi : en);

export default function Plus() {
  const { reason } = useLocalSearchParams<{ reason?: string }>();
  const insets = useSafeAreaInsets();
  const { lang, city, set, mandir } = useApp();
  const abroad = !city.tz.startsWith('Asia/Kolkata') && !city.tz.startsWith('Asia/Calcutta');
  const [plan, setPlan] = useState<'year' | 'month'>('year');
  const [asked, setAsked] = useState(false);
  const price = abroad ? { year: '$19.99', month: '$2.99', perMonth: '$1.67' } : { year: '₹499', month: '₹99', perMonth: '₹42' };

  const perks = [
    L(lang, 'अखंड ज्योति: 40 दिन आपका दीप जलता रहेगा, जिस दिन आप न आ पाएं तब भी', 'Akhand jyoti: your lamp stays lit for all 40 days, even when you can’t come'),
    L(lang, 'मंदिर में 11 भगवान, अपनी तस्वीरों के साथ', 'Up to 11 Gods in your mandir, your own photos too'),
    L(lang, 'हर भगवान के लिए अलग दीप और आशीर्वाद', 'A lamp and blessing for each of them'),
    L(lang, 'कभी कोई विज्ञापन नहीं', 'Never any ads'),
  ];

  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}>
        <View style={styles.hero}>
          {MANDIR_DEITIES.slice(0, 5).map((d, i) => (
            <Image key={d.id} source={deityImages(d.id)[0]?.src ?? d.image} style={[styles.heroImg, { left: i * 62, zIndex: 5 - Math.abs(2 - i), transform: [{ scale: i === 2 ? 1.1 : 0.92 }] }]} contentFit="cover" contentPosition="top" />
          ))}
        </View>
        <View style={{ paddingHorizontal: 22 }}>
          <Txt size={26} weight="display" color="#FFF3DC" center>
            {reason === 'gods' ? L(lang, 'सबके भगवान, एक मंदिर में', 'Everyone’s Gods, in one mandir') : L(lang, 'मंदिर प्लस', 'Mandir Plus')}
          </Txt>
          {mandir.gods.length > 0 && (
            <Txt size={15} color="#D9C3A3" center style={{ marginTop: 6 }}>
              {L(lang, 'एक भगवान के साथ पूजा हमेशा मुफ़्त रहेगी।', 'Daily puja with one God stays free, always.')}
            </Txt>
          )}
          <View style={{ marginTop: 20, gap: 12 }}>
            {perks.map((p) => (
              <View key={p} style={styles.perk}>
                <View style={styles.bullet} />
                <Txt size={17} color="#F6E6CF" style={{ flex: 1 }}>
                  {p}
                </Txt>
              </View>
            ))}
          </View>

          <View style={{ flexDirection: 'row', gap: 10, marginTop: 24 }}>
            {(['year', 'month'] as const).map((k) => (
              <Pressable key={k} onPress={() => setPlan(k)} style={[styles.plan, plan === k && styles.planOn]}>
                <Txt size={15} color="#D9C3A3">
                  {k === 'year' ? L(lang, 'साल भर', 'Yearly') : L(lang, 'महीना', 'Monthly')}
                </Txt>
                <Txt size={24} weight="bold" color="#FFF3DC">
                  {price[k]}
                </Txt>
                {k === 'year' && (
                  <Txt size={13} color="#F3C776">
                    {L(lang, `${price.perMonth} प्रति माह`, `${price.perMonth} a month`)}
                  </Txt>
                )}
              </Pressable>
            ))}
          </View>

          <Pressable
            accessibilityRole="button"
            onPress={() => {
              setAsked(true);
              set({ reminderPromptSeen: true });
            }}
            style={styles.cta}>
            <Txt size={18} weight="bold" color="#2A0F06">
              {asked ? L(lang, 'धन्यवाद, जल्द ही शुरू होगा', 'Thank you, coming soon') : L(lang, 'जल्द आ रहा है · रुचि दर्ज करें', 'Coming soon · register interest')}
            </Txt>
          </Pressable>
          <Txt size={13} color="#A48B6C" center style={{ marginTop: 10 }}>
            {abroad
              ? L(lang, 'कभी भी रद्द करें। कोई छिपा शुल्क नहीं।', 'Cancel anytime. No hidden fees.')
              : L(lang, 'UPI ऑटोपे से। कभी भी रद्द करें।', 'Via UPI Autopay. Cancel anytime.')}
          </Txt>
          <Pressable onPress={() => router.back()} style={{ marginTop: 18, minHeight: 44, justifyContent: 'center' }}>
            <Txt size={15} color="#D9C3A3" center>
              {L(lang, 'अभी नहीं', 'Not now')}
            </Txt>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#140804' },
  hero: { height: 230, marginTop: 30, marginBottom: 18, alignSelf: 'center', width: 62 * 4 + 110 },
  heroImg: { position: 'absolute', top: 10, width: 110, height: 190, borderRadius: 16, borderWidth: 1, borderColor: 'rgba(243,199,118,0.5)' },
  perk: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  bullet: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#F3C776' },
  plan: { flex: 1, borderRadius: 16, padding: 14, borderWidth: 1, borderColor: 'rgba(243,199,118,0.25)', backgroundColor: 'rgba(60,26,10,0.5)' },
  planOn: { borderColor: '#F3C776', backgroundColor: 'rgba(110,52,14,0.6)' },
  cta: { marginTop: 22, minHeight: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F3C776' },
});
