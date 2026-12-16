import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Chip, Icon, IconBtn, Row, Txt } from '@/components/ui';
import { ART } from '@/data/visuals';
import { useApp } from '@/lib/store';
import { C, F, R } from '@/theme';

const STEPS = [
  { hi: 'हमें बताइए कि आपको क्या चाहिए', en: 'Tell us what you need' },
  { hi: 'हमारी टीम आपको कॉल करेगी', en: 'Our team calls you' },
  { hi: 'हम आपकी परंपरा के पंडित जी से मिलाते हैं', en: 'We match a pandit of your tradition' },
  { hi: 'घर पर अपनी पूजा करवाइए', en: 'Your puja at home' },
];
const KINDS = [
  { hi: 'गृह प्रवेश', en: 'Griha pravesh' },
  { hi: 'सत्यनारायण कथा', en: 'Satyanarayan katha' },
  { hi: 'रुद्राभिषेक', en: 'Rudrabhishek' },
  { hi: 'नामकरण', en: 'Naming ceremony' },
  { hi: 'मुंडन', en: 'Mundan' },
  { hi: 'विवाह', en: 'Wedding' },
  { hi: 'श्राद्ध / पितृ पूजा', en: 'Shraddh' },
  { hi: 'कुछ और', en: 'Something else' },
];

/** Book a pandit at home: how it works, then a short form. A person calls back. */
export default function Pandit() {
  const insets = useSafeAreaInsets();
  const { lang, profile, city } = useApp();
  const hi = lang === 'hi';
  const [name, setName] = useState(profile.name ?? '');
  const [phone, setPhone] = useState(profile.phone ?? '');
  const [kind, setKind] = useState<number | null>(null);
  const [sent, setSent] = useState(false);
  const valid = name.trim().length > 1 && /^[6-9]\d{9}$/.test(phone) && kind !== null;

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 120 + insets.bottom }}>
        <View>
          <Image source={ART.ganeshaRiddhiSiddhi} style={{ width: '100%', height: 300 }} contentFit="cover" contentPosition="top" />
          <LinearGradient colors={['rgba(0,0,0,0.35)', 'rgba(0,0,0,0)', 'rgba(0,0,0,0.65)']} style={StyleSheet.absoluteFill} />
          <View style={[styles.top, { paddingTop: insets.top + 6 }]}>
            <IconBtn name="chevron-back" color="#fff" bg="rgba(0,0,0,0.35)" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} label="back" />
          </View>
          <Txt size={16} color="#fff" style={styles.heroLine}>
            {hi ? 'आपके घर पर, पंडित जी द्वारा की गई पूजा' : 'A puja at your home, by a pandit'}
          </Txt>
        </View>

        <View style={styles.body}>
          <Txt size={24} weight="bold" color={C.primaryDeep}>
            {hi ? 'आपकी पारिवारिक परंपराओं के लिए पंडित' : 'A pandit for your family traditions'}
          </Txt>
          <Txt size={15} color={C.inkSoft} style={{ marginTop: 6 }}>
            {hi
              ? 'अपनी परंपरा के अनुसार घर पर पंडित चाहिए? या अपनी ओर से जाप करवाना है? हमें बताइए। हम आपको कॉल करके सब तय करेंगे।'
              : 'Need a pandit at home who follows your tradition, or a jaap done on your behalf? Tell us and we will call to plan it.'}
          </Txt>

          <View style={styles.steps}>
            <View style={styles.stepLine} />
            {STEPS.map((s, i) => (
              <View key={s.en} style={styles.step}>
                <View style={styles.stepNum}>
                  <Txt size={14} weight="bold" color={C.primary}>
                    {i + 1}
                  </Txt>
                </View>
                <Txt size={12} color={C.inkSoft} center>
                  {hi ? s.hi : s.en}
                </Txt>
              </View>
            ))}
          </View>

          {sent ? (
            <View style={styles.sent}>
              <Icon name="checkmark-circle" size={44} color={C.good} />
              <Txt size={20} weight="bold" center>
                {hi ? 'अनुरोध मिल गया' : 'Request received'}
              </Txt>
              <Txt size={15} color={C.inkSoft} center>
                {hi ? `हमारी टीम जल्द ही +91 ${phone} पर कॉल करेगी।` : `Our team will call +91 ${phone} soon.`}
              </Txt>
              <Txt size={12} color={C.inkFaint} center style={{ marginTop: 6 }}>
                {hi ? 'डेमो: अभी कोई कॉल नहीं होगी।' : 'Demo: no call will be made yet.'}
              </Txt>
            </View>
          ) : (
            <>
              <Txt size={18} weight="bold" style={{ marginTop: 28 }}>
                {hi ? 'अपनी जानकारी साझा करें' : 'Share your details'}
              </Txt>
              <Txt size={14} weight="medium" style={styles.label}>
                {hi ? 'नाम *' : 'Name *'}
              </Txt>
              <TextInput value={name} onChangeText={setName} placeholder={hi ? 'अपना नाम लिखें' : 'Your name'} style={styles.input} />
              <Txt size={14} weight="medium" style={styles.label}>
                {hi ? 'फ़ोन नंबर *' : 'Phone number *'}
              </Txt>
              <Row gap={8}>
                <View style={styles.cc}>
                  <Txt size={16}>+91</Txt>
                </View>
                <TextInput value={phone} onChangeText={(v) => setPhone(v.replace(/\D/g, '').slice(0, 10))} keyboardType="phone-pad" placeholder="98765 43210" style={[styles.input, { flex: 1, minWidth: 0 }]} />
              </Row>
              <Txt size={14} weight="medium" style={styles.label}>
                {hi ? 'कौन-सी पूजा? *' : 'Which puja? *'}
              </Txt>
              <Row style={{ flexWrap: 'wrap' }}>
                {KINDS.map((k, i) => (
                  <Chip key={k.en} label={hi ? k.hi : k.en} active={kind === i} onPress={() => setKind(i)} />
                ))}
              </Row>
              <Txt size={13} color={C.inkSoft} style={{ marginTop: 12 }}>
                {hi ? `शहर: ${city.name.hi}` : `City: ${city.name.en}`}
              </Txt>
            </>
          )}
        </View>
      </ScrollView>
      {!sent ? (
        <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>
          <Pressable disabled={!valid} onPress={() => setSent(true)} style={[styles.cta, !valid && { opacity: 0.5 }]}>
            <Txt size={17} weight="bold" color="#fff">
              {hi ? 'कॉल बैक का अनुरोध करें' : 'Request a call back'}
            </Txt>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  top: { position: 'absolute', left: 12, top: 0 },
  heroLine: { position: 'absolute', left: 16, right: 16, bottom: 36, textShadowColor: 'rgba(0,0,0,0.7)', textShadowRadius: 6 },
  body: { marginTop: -20, backgroundColor: C.bg, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 16 },
  steps: { flexDirection: 'row', marginTop: 20, paddingVertical: 4 },
  stepLine: { position: 'absolute', top: 18, left: '12%', right: '12%', borderTopWidth: 1.5, borderStyle: 'dashed', borderColor: C.gold },
  step: { flex: 1, alignItems: 'center', gap: 6, paddingHorizontal: 2 },
  stepNum: { width: 30, height: 30, borderRadius: 15, backgroundColor: C.goldSoft, borderWidth: 1.5, borderColor: C.gold, alignItems: 'center', justifyContent: 'center' },
  label: { marginTop: 14, marginBottom: 6 },
  input: { borderWidth: 1, borderColor: C.line, borderRadius: R.sm, paddingHorizontal: 12, minHeight: 50, fontSize: 17, fontFamily: F.ui, color: C.ink, backgroundColor: C.card },
  cc: { borderWidth: 1, borderColor: C.line, borderRadius: R.sm, paddingHorizontal: 12, justifyContent: 'center', backgroundColor: C.card },
  sent: { marginTop: 28, alignItems: 'center', gap: 6, padding: 20, backgroundColor: C.card, borderRadius: R.lg, borderWidth: 1, borderColor: C.line },
  footer: { position: 'absolute', left: 0, right: 0, bottom: 0, padding: 16, paddingTop: 12, backgroundColor: C.bg, borderTopWidth: 1, borderTopColor: C.line },
  cta: { backgroundColor: C.saffron, borderRadius: R.pill, minHeight: 54, alignItems: 'center', justifyContent: 'center' },
});
