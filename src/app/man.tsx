/**
 * मन भारी है: for a bad day. Pick how you feel (by picture), then three quiet minutes
 * in front of the right God: singing bowl, three slow breaths, a mantra said along, a blessing.
 * No advice, no paragraphs.
 */
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Pressable, Share, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { Easing, FadeIn, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, Txt } from '@/components/ui';
import { deityImages, mandirDeity } from '@/data/visuals';
import type { Bi } from '@/lib/astro/names';
import { feel, playSfx, stopSfx } from '@/lib/sfx';
import { useApp } from '@/lib/store';
import { cropX } from '@/data/photos';

const L = (lang: string, hi: string, en: string) => (lang === 'hi' ? hi : en);

type Feeling = { id: string; word: Bi; deity: string; mantra: string; promise: Bi };

const FEELINGS: Feeling[] = [
  {
    id: 'dar',
    word: { hi: 'डर लग रहा है', en: 'Afraid' },
    deity: 'hanuman',
    mantra: 'ॐ हं हनुमते नमः',
    promise: { hi: 'हनुमान जी साथ हैं। डर को उनके हवाले कीजिए।', en: 'Hanuman ji is with you. Hand the fear to him.' },
  },
  {
    id: 'chinta',
    word: { hi: 'चिंता है', en: 'Worried' },
    deity: 'shiva',
    mantra: 'ॐ नमः शिवाय',
    promise: { hi: 'जो होना है, वह महादेव के हाथ में है। आप अपना काम कीजिए।', en: 'What will be is in Mahadev’s hands. You do your part.' },
  },
  {
    id: 'dukh',
    word: { hi: 'दुःख है', en: 'Sad' },
    deity: 'krishna',
    mantra: 'हरे कृष्ण हरे कृष्ण',
    promise: { hi: 'कान्हा कहते हैं: मैं हर हाल में तुम्हारे साथ हूँ।', en: 'Kanha says: whatever comes, I am with you.' },
  },
  {
    id: 'gussa',
    word: { hi: 'गुस्सा है', en: 'Angry' },
    deity: 'ganesha',
    mantra: 'ॐ गं गणपतये नमः',
    promise: { hi: 'साँस लंबी कीजिए। गणपति रास्ते की रुकावटें हटाते हैं।', en: 'Breathe long. Ganapati clears what blocks the way.' },
  },
  {
    id: 'dhanyavad',
    word: { hi: 'धन्यवाद कहना है', en: 'Grateful' },
    deity: 'lakshmi',
    mantra: 'ॐ श्रीं महालक्ष्म्यै नमः',
    promise: { hi: 'आभार ही सबसे बड़ा प्रसाद है।', en: 'Gratitude is the greatest prasad.' },
  },
];

type Step = 'choose' | 'breathe' | 'chant' | 'bless';

export default function Man() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { lang } = useApp();
  const [f, setF] = useState<Feeling | null>(null);
  const [step, setStep] = useState<Step>('choose');

  useEffect(() => () => stopSfx('bowl'), []);

  const close = () => {
    stopSfx('bowl');
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };

  if (!f || step === 'choose') {
    return (
      <View style={[styles.root, { paddingTop: insets.top + 12 }]}>
        <StatusBar style="light" />
        <View style={styles.headRow}>
          <CloseBtn lang={lang} onPress={close} />
          <Txt size={26} weight="display" color="#FFF3DC" style={{ flex: 1, marginLeft: 12 }}>
            {L(lang, 'मन कैसा है?', 'How is your heart?')}
          </Txt>
        </View>
        <View style={{ flex: 1, gap: 10, paddingHorizontal: 16, paddingBottom: insets.bottom + 16 }}>
          {FEELINGS.map((x) => (
            <Pressable
              key={x.id}
              accessibilityRole="button"
              accessibilityLabel={x.word[lang]}
              onPress={() => {
                setF(x);
                setStep('breathe');
                playSfx('bowl');
                feel.bowl();
              }}
              style={styles.feelRow}>
              <Image source={deityImages(x.deity)[0]?.src ?? mandirDeity(x.deity)!.image} style={StyleSheet.absoluteFill} contentFit="cover" contentPosition={{ top: `${Math.round((deityImages(x.deity)[0]?.focus ?? 0.12) * 100)}%`, left: cropX(deityImages(x.deity)[0]?.src) }} />
              <LinearGradient colors={['rgba(20,8,4,0.92)', 'rgba(20,8,4,0.25)']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} />
              <Txt size={22} weight="bold" color="#FFF3DC" style={{ paddingHorizontal: 18 }}>
                {x.word[lang]}
              </Txt>
            </Pressable>
          ))}
        </View>
      </View>
    );
  }

  const d = mandirDeity(f.deity)!;
  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <Image source={deityImages(d.id)[0]?.src ?? d.image} style={StyleSheet.absoluteFill} contentFit="cover" contentPosition={{ top: `${Math.round((deityImages(d.id)[0]?.focus ?? 0.15) * 100)}%`, left: cropX(deityImages(d.id)[0]?.src) }} />
      <LinearGradient colors={['rgba(12,4,2,0.55)', 'rgba(12,4,2,0.2)', 'rgba(12,4,2,0.95)']} style={StyleSheet.absoluteFill} />
      <View style={[styles.topBar, { top: insets.top + 8 }]}>
        <CloseBtn lang={lang} onPress={close} />
      </View>
      <View style={[styles.stage, { paddingBottom: insets.bottom + 30 }]}>
        {step === 'breathe' && <Breathe lang={lang} size={width * 0.5} onDone={() => setStep('chant')} />}
        {step === 'chant' && <Chant lang={lang} mantra={f.mantra} onDone={() => setStep('bless')} />}
        {step === 'bless' && (
          <Animated.View entering={FadeIn.duration(700)} style={{ alignItems: 'center' }}>
            <Txt size={24} weight="display" color="#FFF3DC" center>
              {f.promise[lang]}
            </Txt>
            <View style={styles.row}>
              <Pressable onPress={() => Share.share({ message: `${f.mantra}\n${f.promise[lang]}` }).catch(() => {})} style={[styles.btn, styles.btnGhost]}>
                <Txt size={16} color="#F3C776">
                  {L(lang, 'किसी अपने को भेजें', 'Send to someone')}
                </Txt>
              </Pressable>
              <Pressable onPress={() => router.replace('/mandir')} style={styles.btn}>
                <Txt size={16} weight="bold" color="#2A0F06">
                  {L(lang, 'मंदिर में दीप जलाएं', 'Light a diya')}
                </Txt>
              </Pressable>
            </View>
          </Animated.View>
        )}
      </View>
    </View>
  );
}

/** Big, always-there way out: top-left X with a word under it. */
function CloseBtn({ lang, onPress }: { lang: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={L(lang, 'बंद करें', 'Close')} hitSlop={8} style={styles.close}>
      <Icon name="close" size={28} color="#FFF3DC" />
      <Txt size={12} color="#FFF3DC">
        {L(lang, 'बंद करें', 'Close')}
      </Txt>
    </Pressable>
  );
}

/** Three slow breaths: in 4s, out 6s, a soft pulse at each turn. */
function Breathe({ lang, size, onDone }: { lang: string; size: number; onDone: () => void }) {
  const s = useSharedValue(0.55);
  const [phase, setPhase] = useState<'in' | 'out'>('in');
  const [n, setN] = useState(0);

  useEffect(() => {
    if (n >= 3) {
      onDone();
      return;
    }
    feel.tick();
    s.set(withTiming(1, { duration: 4000, easing: Easing.inOut(Easing.sin) }));
    const t1 = setTimeout(() => {
      feel.tick();
      setPhase('out');
      s.set(withTiming(0.55, { duration: 6000, easing: Easing.inOut(Easing.sin) }));
    }, 4000);
    const t2 = setTimeout(() => {
      setPhase('in');
      setN((x) => x + 1);
    }, 10000);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [n, s, onDone]);

  const st = useAnimatedStyle(() => ({ transform: [{ scale: s.get() }] }));
  return (
    <View style={{ alignItems: 'center' }}>
      <Animated.View style={[{ width: size, height: size, borderRadius: size / 2, backgroundColor: 'rgba(255,190,100,0.18)', borderWidth: 2, borderColor: 'rgba(243,199,118,0.7)' }, st]} />
      <Txt size={22} color="#FFF3DC" center style={{ marginTop: 22 }}>
        {phase === 'in' ? L(lang, 'साँस लीजिए', 'Breathe in') : L(lang, 'धीरे छोड़िए', 'Slowly out')}
      </Txt>
      <Pressable onPress={onDone} hitSlop={10} style={{ marginTop: 18 }}>
        <Txt size={14} color="#BFA88A">
          {L(lang, 'आगे', 'Skip')}
        </Txt>
      </Pressable>
    </View>
  );
}

/** Say the mantra along, three times; the bell marks each. */
function Chant({ lang, mantra, onDone }: { lang: string; mantra: string; onDone: () => void }) {
  const [k, setK] = useState(0);
  const next = () => {
    playSfx('ghanti', 0.7);
    feel.bell();
    if (k + 1 >= 3) setTimeout(onDone, 900);
    setK((x) => x + 1);
  };
  return (
    <Pressable onPress={next} style={{ alignItems: 'center', alignSelf: 'stretch' }} accessibilityRole="button">
      <Txt size={17} color="#E9D7BC" center>
        {L(lang, 'मंत्र मेरे साथ बोलिए। हर बार बोलने के बाद नीचे का बटन छुइए।', 'Say the mantra with me. After each time, touch the button below.')}
      </Txt>
      <Txt size={32} weight="display" color="#FFF3DC" center style={{ marginTop: 14 }}>
        {mantra}
      </Txt>
      <View style={styles.dots}>
        {[0, 1, 2].map((i) => (
          <View key={i} style={[styles.dot, i < k && styles.dotOn]} />
        ))}
      </View>
      <Pressable onPress={next} accessibilityRole="button" style={[styles.btn, { marginTop: 22, minWidth: 220, alignItems: 'center' }]}>
        <Txt size={18} weight="bold" color="#2A0F06">
          {L(lang, `बोल लिया (${Math.min(k + 1, 3)}/3)`, `I said it (${Math.min(k + 1, 3)}/3)`)}
        </Txt>
      </Pressable>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#140804' },
  headRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, marginBottom: 12 },
  topBar: { position: 'absolute', left: 16, zIndex: 5 },
  close: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(20,8,4,0.6)', borderWidth: 1, borderColor: 'rgba(243,199,118,0.35)' },
  feelRow: { flex: 1, minHeight: 84, borderRadius: 18, overflow: 'hidden', justifyContent: 'center', backgroundColor: '#2A130A' },
  stage: { flex: 1, justifyContent: 'flex-end', alignItems: 'center', paddingHorizontal: 24 },
  row: { flexDirection: 'row', gap: 10, marginTop: 26 },
  btn: { minHeight: 52, paddingHorizontal: 18, borderRadius: 26, justifyContent: 'center', backgroundColor: '#F3C776' },
  btnGhost: { backgroundColor: 'transparent', borderWidth: 1, borderColor: '#F3C776' },
  dots: { flexDirection: 'row', gap: 10, marginTop: 20 },
  dot: { width: 12, height: 12, borderRadius: 6, borderWidth: 1.5, borderColor: '#F3C776' },
  dotOn: { backgroundColor: '#F3C776' },
});
