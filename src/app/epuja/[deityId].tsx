import { Asset } from 'expo-asset';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState, type ComponentProps } from 'react';
import { Animated, Easing, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Shrine3D, { type ShrineAct, type ShrineHandle } from '@/components/shrine3d/Shrine3D';
import { Icon, IconBtn, Row, Txt } from '@/components/ui';
import { deityById } from '@/data/deities';
import { altarImage, altarIsCutout, deityImages } from '@/data/visuals';
import { enableDailyReminder } from '@/lib/reminders';
import { feel, playSfx } from '@/lib/sfx';
import { useApp } from '@/lib/store';
import { C, F, R } from '@/theme';
import { track } from '@/lib/backend';

const ICON = {
  diya: require('../../../assets/icons3d/diya-lit.png'),
  phool: require('../../../assets/icons3d/tyohar.png'),
  jal: require('../../../assets/icons3d/pandit.png'),
  ghanti: require('../../../assets/icons3d/prarthana.png'),
  aarti: require('../../../assets/icons3d/thali.png'),
};
const ACTS: { key: ShrineAct; hi: string; en: string }[] = [
  { key: 'diya', hi: 'दीप', en: 'Lamp' },
  { key: 'phool', hi: 'फूल', en: 'Flowers' },
  { key: 'jal', hi: 'जल', en: 'Water' },
  { key: 'ghanti', hi: 'घंटी', en: 'Bell' },
  { key: 'aarti', hi: 'आरती', en: 'Aarti' },
];

type Phase = 'loading' | 'shrine' | 'puja' | 'done';

export default function EPuja() {
  const { deityId } = useLocalSearchParams<{ deityId: string }>();
  const insets = useSafeAreaInsets();
  const { lang, checkIn, streak, reminderPromptSeen, reminderTime, set } = useApp();
  const hi = lang === 'hi';
  const d = deityById(deityId) ?? deityById('shiva')!;
  const painting = altarImage(d.id);
  const noPicture = d.id !== 'shiva' && !painting;
  const [imageUri, setImageUri] = useState<string | undefined>(d.id === 'shiva' || !painting ? undefined : '');
  const [phase, setPhase] = useState<Phase>('loading');
  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);
  const [done, setDone] = useState<ShrineAct[]>([]);
  const [toast, setToast] = useState<number | null>(null);
  const [reminder, setReminder] = useState(false);
  // WebGL could not start: show the painting and run the offerings without the scene
  const [failed, setFailed] = useState(false);
  const shrine = useRef<ShrineHandle>(null);

  // the painting is handed to the 3D view as a URL
  useEffect(() => {
    if (d.id === 'shiva' || !painting) return;
    Asset.fromModule(painting)
      .downloadAsync()
      .then((a) => setImageUri(a.localUri ?? a.uri))
      .catch(() => setImageUri(undefined));
  }, [d.id, painting]);

  // staged loading, as long as the scene needs and never less than ~3 seconds
  useEffect(() => {
    if (phase !== 'loading') return;
    const id = setInterval(() => setProgress((p) => Math.min(ready ? 100 : 92, p + (ready ? 6 : 3))), 90);
    return () => clearInterval(id);
  }, [phase, ready]);
  useEffect(() => {
    if (phase === 'loading' && progress >= 100) {
      const t = setTimeout(() => setPhase('shrine'), 250);
      return () => clearTimeout(t);
    }
  }, [phase, progress]);

  const stage =
    progress < 34
      ? hi
        ? 'मंदिर के कपाट खुल रहे हैं'
        : 'The temple doors are opening'
      : progress < 67
        ? hi
          ? `${d.name.hi} की मूर्ति विराजमान हो रही है`
          : `Installing ${d.name.en}`
        : hi
          ? `आरती की थाली सज रही है · ${progress}%`
          : `Setting the aarti thali · ${progress}%`;

  const onAction = (act: string) => {
    if (act === 'diya') {
      playSfx('chime', 0.6);
      feel.diya();
    } else if (act === 'phool') feel.petals();
    else if (act === 'jal') playSfx('jal', 0.7);
    else if (act === 'ghanti') {
      playSfx('ghanti', 0.9);
      feel.bell();
    } else if (act === 'aarti') {
      playSfx('aarti', 0.7);
      feel.circle();
    }
    setDone((prev) => {
      if (prev.includes(act as ShrineAct)) return prev;
      const next = [...prev, act as ShrineAct];
      if (next.length === ACTS.length) {
        setTimeout(() => {
          const r = checkIn();
          track('puja_complete', { where: 'epuja', deity: deityId ?? '' });
          feel.blessing();
          setToast(r.count);
          setPhase('done');
          setTimeout(() => setToast(null), 4200);
          if (!reminderPromptSeen) setTimeout(() => setReminder(true), 2600);
        }, 2400);
      }
      return next;
    });
  };

  const start = () => setPhase('puja');
  const nextAct = ACTS.find((a) => !done.includes(a.key));
  const perform = (act: ShrineAct) => {
    if (failed || !shrine.current) onAction(act);
    else shrine.current.perform(act);
  };
  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));

  // a God we hold no picture for must never be shown as a shivling: let the person choose another
  if (noPicture) return <Redirect href="/epuja" />;

  return (
    <View style={{ flex: 1, backgroundColor: '#0b0302' }}>
      {failed ? (
        <Darshan source={deityImages(d.id)[0]?.src ?? painting} focus={deityImages(d.id)[0]?.focus ?? 0.2} top={insets.top + 70} bottom={insets.bottom + 150} />
      ) : imageUri !== '' ? (
        <View style={StyleSheet.absoluteFill}>
          <Shrine3D
            ref={shrine}
            image={imageUri}
            cutout={altarIsCutout(d.id)}
            onAction={onAction}
            onReady={() => setReady(true)}
            onFail={() => {
              setFailed(true);
              setReady(true);
            }}
            dom={{ style: { flex: 1, backgroundColor: '#0b0302' }, scrollEnabled: false, bounces: false } as never}
          />
        </View>
      ) : null}

      {/* top bar */}
      {phase !== 'loading' ? (
        <View style={[styles.top, { paddingTop: insets.top + 6 }]}>
          <IconBtn name="close" color="#fff" bg="rgba(0,0,0,0.35)" onPress={close} label="close" />
          <Txt size={20} weight="bold" color="#fff" style={styles.shadowText}>
            {d.name[lang]}
          </Txt>
          <IconBtn name="musical-notes" color="#fff" bg="rgba(0,0,0,0.35)" onPress={() => router.push('/prayers')} label="music" />
        </View>
      ) : null}

      {/* bottom actions */}
      {phase === 'shrine' ? (
        <View style={[styles.bottom, { paddingBottom: insets.bottom + 18 }]}>
          <Pressable onPress={start} style={styles.cta} accessibilityRole="button">
            <Txt size={18} weight="bold" color="#fff">
              {hi ? 'मंदिर में प्रवेश करें' : 'Step inside'}
            </Txt>
          </Pressable>
        </View>
      ) : null}

      {phase === 'puja' || phase === 'done' ? (
        <LinearGradient colors={['rgba(11,3,2,0)', 'rgba(11,3,2,0.92)']} style={[styles.tray, { paddingBottom: insets.bottom + 12 }]}>
          {phase === 'puja' && nextAct ? (
            <Txt size={15} color="#FFE7B0" center style={{ marginBottom: 8 }}>
              {hi ? `अब ${nextAct.hi} अर्पित करें` : `Now offer: ${nextAct.en}`}
            </Txt>
          ) : null}
          {phase === 'done' ? (
            <Txt size={18} weight="bold" color="#F3C776" center style={{ marginBottom: 8 }}>
              {hi ? `${d.name.hi} की कृपा आप पर बनी रहे` : `May ${d.name.en} bless you`}
            </Txt>
          ) : null}
          <Row style={{ justifyContent: 'space-around' }}>
            {ACTS.map((a) => {
              const isDone = done.includes(a.key);
              const isNext = nextAct?.key === a.key && phase === 'puja';
              return (
                <Pressable key={a.key} onPress={() => perform(a.key)} style={styles.act} accessibilityRole="button" accessibilityLabel={hi ? a.hi : a.en}>
                  <View style={[styles.actDisc, isNext && styles.actNext, isDone && styles.actDone]}>
                    <Image source={ICON[a.key]} style={{ width: 46, height: 46 }} contentFit="contain" />
                  </View>
                  <Txt size={15} weight="medium" color={isDone ? '#F3C776' : '#F6E6CF'}>
                    {hi ? a.hi : a.en}
                  </Txt>
                </Pressable>
              );
            })}
          </Row>
        </LinearGradient>
      ) : null}

      {phase === 'loading' ? <OmLoader stage={stage} progress={progress} hi={hi} top={insets.top} onClose={close} /> : null}

      {toast !== null ? (
        <View style={[styles.toast, { top: insets.top + 64 }]}>
          <View style={styles.toastHead}>
            <Txt size={12} weight="bold" color="#FFE7B0">
              {hi ? 'पूजा के दिन' : 'Days of puja'}
            </Txt>
            <View style={styles.dayBadge}>
              <Txt size={10} color={C.inkSoft}>
                {hi ? 'दिन' : 'Day'}
              </Txt>
              <Txt size={15} weight="bold" color={C.primary} style={{ marginTop: -4 }}>
                {toast}
              </Txt>
            </View>
          </View>
          <Txt size={16} weight="bold" color={C.ink} center style={{ paddingVertical: 10 }}>
            {toast <= 1 ? (hi ? 'पहला दीया जल गया। कल फिर आइए।' : 'The first lamp is lit. Come again tomorrow.') : hi ? `${toast} दिन से दीया जल रहा है` : `${toast} days in a row`}
          </Txt>
        </View>
      ) : null}

      {reminder ? (
        <ReminderSheet
          hi={hi}
          streak={streak}
          onClose={() => {
            setReminder(false);
            set({ reminderPromptSeen: true });
          }}
          onSet={async () => {
            const result = await enableDailyReminder({ hour: reminderTime.hour, minute: reminderTime.minute, lang });
            set({ reminderPromptSeen: true, morningReminder: result === 'scheduled' });
            return result;
          }}
        />
      ) : null}
    </View>
  );
}

/** A lit diya glowing in the dark, a line from the Gita, and staged progress. */
function OmLoader({ stage, progress, hi, top, onClose }: { stage: string; progress: number; hi: boolean; top: number; onClose: () => void }) {
  const [pulse] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 1400, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: 1400, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);
  return (
    <LinearGradient colors={['#0E0703', '#3A1C08', '#0E0703']} style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>
      <Txt size={15} color="rgba(255,240,220,0.85)" center style={{ position: 'absolute', top: top + 90, left: 32, right: 32, fontStyle: 'italic' }}>
        {hi
          ? '“पत्रं पुष्पं फलं तोयं यो मे भक्त्या प्रयच्छति” — प्रेम से चढ़ाया एक पत्ता, एक फूल, थोड़ा जल भी मैं स्वीकार करता हूँ। (गीता 9.26)'
          : '“Patram pushpam phalam toyam”: a leaf, a flower, a little water, offered with love, I accept. (Gita 9.26)'}
      </Txt>
      <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel={hi ? 'बंद करें' : 'Close'} hitSlop={8} style={[styles.omClose, { top: top + 8 }]}>
        <Icon name="close" size={26} color="#FFF3DC" />
        <Txt size={12} color="#FFF3DC">
          {hi ? 'बंद करें' : 'Close'}
        </Txt>
      </Pressable>
      <Animated.View
        style={{ opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.75, 1] }), transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.96, 1.04] }) }] }}>
        <Image source={require('../../../assets/icons3d/diya-lit.png')} style={{ width: 200, height: 200 }} contentFit="contain" />
      </Animated.View>
      <View style={{ position: 'absolute', bottom: 90, alignItems: 'center', gap: 10 }}>
        <Txt size={15} color="#F6E6CF">
          {stage}
        </Txt>
        <View style={styles.barTrack}>
          <View style={[styles.barFill, { width: `${progress}%` }]} />
        </View>
      </View>
    </LinearGradient>
  );
}


type ReminderResult = Awaited<ReturnType<typeof enableDailyReminder>>;

function ReminderSheet({ hi, streak, onClose, onSet }: { hi: boolean; streak: { count: number; best: number }; onClose: () => void; onSet: () => Promise<ReminderResult> }) {
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<ReminderResult | null>(null);
  const message =
    result === 'scheduled'
      ? hi
        ? 'हर सुबह 7 बजे याद दिलाएँगे'
        : 'We will remind you every morning at 7'
      : result === 'unsupported'
        ? hi
          ? 'यह सुविधा फ़ोन ऐप में काम करेगी'
          : 'This works in the phone app'
        : result === 'denied'
          ? hi
            ? 'सूचनाएँ बंद हैं। फ़ोन की सेटिंग्स → ऐप्स → यह ऐप → सूचनाएँ चालू करें।'
            : 'Notifications are off. Turn them on in phone Settings → Apps → this app → Notifications.'
          : null;
  const press = async () => {
    if (result !== null) return onClose();
    setBusy(true);
    try {
      setResult(await onSet());
    } catch {
      setResult('unsupported' as ReminderResult);
    } finally {
      setBusy(false);
    }
  };
  return (
    <View style={StyleSheet.absoluteFill}>
      <Pressable style={styles.scrim} onPress={onClose} />
      <View style={styles.leaveSheet}>
        <Image source={require('../../../assets/icons3d/diya-lit.png')} style={{ width: 64, height: 64, alignSelf: 'center', marginTop: -48 }} />
        <Txt size={18} weight="bold" center>
          {hi ? 'कल सुबह भगवान याद दिलाएँ?' : 'Shall we remind you tomorrow morning?'}
        </Txt>
        <Txt size={13} color={C.inkSoft} center>
          {hi ? 'हर सुबह एक याद, ताकि आपका अभ्यास बना रहे।' : 'A nudge each morning so the practice holds.'}
        </Txt>
        <Row style={{ justifyContent: 'space-around', marginTop: 14 }}>
          {[
            [hi ? 'इस बार' : 'This run', streak.count],
            [hi ? 'अब तक सबसे ज़्यादा' : 'Best so far', streak.best],
          ].map(([l, v]) => (
            <View key={String(l)} style={{ alignItems: 'center' }}>
              <Txt size={22} weight="bold" color={C.primary}>
                {v} {hi ? 'दिन' : 'd'}
              </Txt>
              <Txt size={12} color={C.inkSoft}>
                {l}
              </Txt>
            </View>
          ))}
        </Row>
        {message ? (
          <Txt size={15} weight="medium" color={result === 'scheduled' ? C.primary : C.ink} center style={{ marginTop: 14 }}>
            {message}
          </Txt>
        ) : null}
        <Pressable onPress={press} disabled={busy} style={[styles.cta, { marginTop: 16 }, busy && { opacity: 0.6 }]}>
          <Row gap={6} style={{ alignItems: 'center' }}>
            <Txt size={16} weight="bold" color="#fff">
              {result !== null ? (hi ? 'ठीक है' : 'OK') : busy ? '…' : hi ? 'हाँ, याद दिलाएँ' : 'Yes, remind me'}
            </Txt>
            {result === null ? <Icon name="arrow-forward" size={16} color="#fff" /> : null}
          </Row>
        </Pressable>
        {result === null ? (
          <Pressable onPress={onClose} style={{ alignItems: 'center', justifyContent: 'center', minHeight: 44 }}>
            <Txt size={15} color={C.inkSoft}>
              {hi ? 'अभी नहीं' : 'Not now'}
            </Txt>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

/** When 3D cannot run: the God's picture. A tall picture fills the screen; a wide one is shown whole over a blurred copy of itself. */
function Darshan({ source, focus, top, bottom }: { source: ComponentProps<typeof Image>['source']; focus: number; top: number; bottom: number }) {
  const [wide, setWide] = useState(false);
  return (
    <View style={StyleSheet.absoluteFill}>
      <Image
        source={source}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
        contentPosition={{ top: `${Math.round(focus * 100)}%`, left: '50%' }}
        blurRadius={wide ? 24 : 0}
        onLoad={(e) => setWide(e.source.width / Math.max(1, e.source.height) > 0.8)}
      />
      {wide ? (
        <>
          <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(11,3,2,0.45)' }]} />
          <Image source={source} style={{ position: 'absolute', left: 8, right: 8, top, bottom }} contentFit="contain" />
        </>
      ) : null}
      <LinearGradient colors={['rgba(11,3,2,0.35)', 'rgba(11,3,2,0)', 'rgba(11,3,2,0.6)']} style={StyleSheet.absoluteFill} />
    </View>
  );
}

const styles = StyleSheet.create({
  top: { position: 'absolute', left: 0, right: 0, top: 0, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12 },
  shadowText: { textShadowColor: 'rgba(0,0,0,0.8)', textShadowRadius: 8 },
  bottom: { position: 'absolute', left: 16, right: 16, bottom: 0 },
  cta: { backgroundColor: C.saffron, borderRadius: R.pill, minHeight: 54, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20 },
  tray: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingTop: 40, paddingHorizontal: 8 },
  act: { alignItems: 'center', gap: 4, minWidth: 64 },
  actDisc: { width: 62, height: 62, borderRadius: 31, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(60,26,10,0.85)', borderWidth: 1.5, borderColor: 'rgba(243,199,118,0.3)' },
  actNext: { borderColor: '#F3C776', borderWidth: 2.5 },
  actDone: { backgroundColor: 'rgba(120,70,20,0.9)' },
  omClose: {
    position: 'absolute',
    left: 16,
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(20,8,4,0.5)',
    borderWidth: 1,
    borderColor: 'rgba(243,199,118,0.35)',
    zIndex: 5,
  },
  barTrack: { width: 160, height: 4, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.2)', overflow: 'hidden' },
  barFill: { height: 4, backgroundColor: '#F3C776' },
  scrim: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.55)' },
  cc: { borderWidth: 1, borderColor: C.line, borderRadius: R.sm, paddingHorizontal: 12, justifyContent: 'center' },
  input: { flex: 1, minWidth: 0, borderWidth: 1, borderColor: C.line, borderRadius: R.sm, paddingHorizontal: 12, minHeight: 50, fontSize: 18, fontFamily: F.ui, color: C.ink },
  leaveSheet: { position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: C.card, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, paddingBottom: 34, gap: 4 },
  toast: { position: 'absolute', left: 20, right: 20, backgroundColor: '#FFF8EE', borderRadius: 14, borderWidth: 1.5, borderColor: C.gold, overflow: 'hidden' },
  toastHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: C.primary, paddingHorizontal: 12, paddingVertical: 6 },
  dayBadge: { backgroundColor: '#fff', borderRadius: 6, paddingHorizontal: 8, alignItems: 'center' },
});
