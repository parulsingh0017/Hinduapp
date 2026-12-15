/**
 * Home is the mandir (brief v1 §3): the user's God full-screen, lamplit, and a ritual
 * tray under the thumb. Every offering has its own sound and its own feel in the hand.
 */
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Modal, PanResponder, Pressable, Share, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { Easing, FadeIn, FadeOut, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

import { BhajanLayer } from '@/components/mandir/BhajanLayer';
import { MoreSheet } from '@/components/mandir/MoreSheet';
import { Bell, Diya, DiyaMini, Marigold, Thali } from '@/components/mandir/objects';
import { makeShower, PetalLayer, type PetalSpec } from '@/components/mandir/Petals';
import { lampLevel, SANKALP_DAYS, useMandir, WISHES, type Offering } from '@/components/mandir/useMandir';
import { Txt } from '@/components/ui';
import { tithiName, WEEKDAY } from '@/lib/astro/names';
import { feel, playSfx, stopSfx } from '@/lib/sfx';
import { useApp } from '@/lib/store';
import { currentTithi, useTodayPanchang } from '@/lib/usePanchang';

const L = (lang: string, hi: string, en: string) => (lang === 'hi' ? hi : en);
const GOLD = '#F3C776';

export default function Mandir() {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const { city, sankalp, set } = useApp();
  const reduced = useReducedMotion();
  const m = useMandir();
  const { lang, shown, done } = m;
  const { now, p } = useTodayPanchang(city);
  const tithi = currentTithi(p, now);

  const [petals, setPetals] = useState<PetalSpec[]>([]);
  const [aarti, setAarti] = useState(false);
  const [blessing, setBlessing] = useState(false);
  const [more, setMore] = useState(false);
  const [bhajan, setBhajan] = useState(false);
  const lit = done.includes('diya');
  const lamp = lampLevel(m.puja.days);
  const wish = sankalp ? WISHES.find((w) => w.id === sankalp.wish) : null;

  const trayH = 112 + Math.max(insets.bottom, 10);
  // The deity stands on a ledge just above the tray: feet visible, offerings land there.
  const ledgeH = 64;
  const imageBottom = trayH - 8;
  const floorY = height - imageBottom - ledgeH + 6;

  // Warm light on the deity when the lamp is lit.
  const warm = useSharedValue(lit ? 1 : 0);
  useEffect(() => {
    warm.set(withTiming(lit ? 1 : 0, { duration: 1400, easing: Easing.out(Easing.cubic) }));
  }, [lit, warm]);
  const darkStyle = useAnimatedStyle(() => ({ opacity: 0.55 - warm.get() * 0.4 }));
  const warmStyle = useAnimatedStyle(() => ({ opacity: warm.get() * 0.9 }));

  const doOffering = (o: Offering) => {
    switch (o) {
      case 'diya':
        feel.diya();
        playSfx('chime', 0.5);
        break;
      case 'phool':
        feel.petals();
        setPetals((ps) => [...ps, ...makeShower(width, floorY, reduced ? 6 : 14)].slice(-70));
        break;
      case 'ghanti':
        feel.bell();
        playSfx('ghanti');
        break;
      case 'aarti':
        setAarti(true);
        playSfx('aarti', 0.8);
        return; // marked done when the circles are complete
      case 'pranam':
        feel.blessing();
        playSfx('bowl', 0.9);
        setBlessing(true);
        break;
    }
    m.offer(o);
  };

  // Swipe sideways on the sanctum to change God.
  const swipe = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 24 && Math.abs(g.dy) < 30,
        onPanResponderRelease: (_, g) => {
          if (Math.abs(g.dx) < 60) return;
          if (m.gods.length > 1) {
            feel.tick();
            m.go(g.dx < 0 ? 1 : -1);
          } else router.push('/gods?mode=change');
        },
      }),
    [m],
  );

  return (
    <View style={styles.root}>
      {/* Sanctum */}
      <View style={StyleSheet.absoluteFill} {...swipe.panHandlers}>
        <Image key={shown.key} source={shown.image} style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: imageBottom }} contentFit="cover" contentPosition="bottom" transition={500} accessibilityLabel={shown.name} />
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: '#140703' }, darkStyle]} />
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, warmStyle]}>
          <Svg width={width} height={height}>
            <Defs>
              <RadialGradient id="warm" cx="50%" cy="78%" r="70%">
                <Stop offset="0" stopColor="#FF9A2E" stopOpacity="0.38" />
                <Stop offset="0.6" stopColor="#FF7A00" stopOpacity="0.08" />
                <Stop offset="1" stopColor="#000" stopOpacity="0" />
              </RadialGradient>
            </Defs>
            <Rect width={width} height={height} fill="url(#warm)" />
          </Svg>
        </Animated.View>
        {/* Carved arch edges + vignette so it reads as a sanctum, not a wallpaper. */}
        <Svg pointerEvents="none" width={width} height={height} style={StyleSheet.absoluteFill}>
          <Defs>
            <RadialGradient id="vig" cx="50%" cy="45%" r="75%">
              <Stop offset="0.55" stopColor="#000" stopOpacity="0" />
              <Stop offset="1" stopColor="#0B0402" stopOpacity="0.92" />
            </RadialGradient>
          </Defs>
          <Rect width={width} height={height} fill="url(#vig)" />
        </Svg>
        <LinearGradient pointerEvents="none" colors={['rgba(12,4,2,0.85)', 'rgba(12,4,2,0)']} style={[styles.topShade, { height: insets.top + 150 }]} />
        <LinearGradient pointerEvents="none" colors={['rgba(12,4,2,0)', 'rgba(12,4,2,0.75)']} style={[styles.bottomShade, { bottom: imageBottom + ledgeH - 10, height: 140 }]} />
        {/* Ledge (the mandir's platform) where the lamp sits and petals land. */}
        <LinearGradient pointerEvents="none" colors={['#5A2E12', '#2A1308', '#120703']} style={[styles.bottomShade, { height: imageBottom + ledgeH }]} />
        <View pointerEvents="none" style={[styles.ledgeEdge, { bottom: imageBottom + ledgeH }]} />
      </View>

      {/* Header: name, today, and two quiet doors */}
      <View style={[styles.header, { paddingTop: insets.top + 6 }]}>
        <Pressable accessibilityRole="button" onPress={() => router.push('/man')} style={styles.softPill} hitSlop={6}>
          <Txt size={14} color="#F6E6CF" weight="medium">
            {L(lang, 'मन भारी है?', 'Heavy heart?')}
          </Txt>
        </Pressable>
        <View style={{ flex: 1 }} />
        <Pressable accessibilityRole="button" accessibilityLabel={L(lang, 'भगवान बदलें', 'Change God')} onPress={() => router.push('/gods?mode=change')} style={styles.softPill} hitSlop={6}>
          <Txt size={14} color="#F6E6CF" weight="medium">
            {L(lang, 'भगवान बदलें', 'Change')}
          </Txt>
        </Pressable>
      </View>

      <View pointerEvents="none" style={[styles.titleWrap, { top: insets.top + 2 }]}>
        <Txt size={24} weight="display" color="#FFF3DC" center style={styles.titleShadow}>
          {shown.name}
        </Txt>
        <Txt size={14} color="#EBD6B5" center numberOfLines={1} style={styles.titleShadow}>
          {WEEKDAY[p.weekday][lang]} · {tithiName(tithi.value)[lang]}
        </Txt>
        {sankalp && wish && (
          <Txt size={14} color="#F3C776" center numberOfLines={1} style={styles.titleShadow}>
            {L(lang, `संकल्प: ${wish.hi} · दिन ${Math.min(sankalp.days.length, SANKALP_DAYS)} / ${SANKALP_DAYS}`, `Sankalp: ${wish.en} · day ${Math.min(sankalp.days.length, SANKALP_DAYS)} / ${SANKALP_DAYS}`)}
          </Txt>
        )}
        {m.gods.length > 1 && (
          <View style={styles.dots}>
            {m.gods.map((_, i) => (
              <View key={i} style={[styles.dot, i === m.index && styles.dotOn]} />
            ))}
          </View>
        )}
      </View>

      <PetalLayer petals={petals} />

      {/* The lamp, in front of the deity */}
      <Pressable accessibilityRole="button" accessibilityLabel={L(lang, 'दीप जलाएं', 'Light the lamp')} onPress={() => !lit && doOffering('diya')} style={[styles.diya, { bottom: imageBottom + 4, left: width / 2 - 60 }]}>
        <Diya size={120} lit={lit} tone={lamp.tone} />
      </Pressable>
      {m.puja.days > 0 && (
        <View pointerEvents="none" style={[styles.lampLabel, { bottom: imageBottom + ledgeH - 26 }]}>
          <Txt size={13} color="#E9C98F">
            {L(lang, `${lamp.hi} · ${m.puja.days} दिन`, `${lamp.en} · ${m.puja.days} days`)}
          </Txt>
        </View>
      )}

      {/* Ritual tray */}
      <View style={[styles.tray, { paddingBottom: Math.max(insets.bottom, 10) }, aarti && { opacity: 0 }]} pointerEvents={aarti ? 'none' : 'auto'}>
        <View style={styles.trayRow}>
          <TrayItem label={L(lang, 'दीप', 'Diya')} done={lit} next={m.nextOffering === 'diya'} onPress={() => !lit && doOffering('diya')}>
            <DiyaMini size={36} lit={lit} />
          </TrayItem>
          <TrayItem label={L(lang, 'फूल', 'Flowers')} done={done.includes('phool')} next={m.nextOffering === 'phool'} onPress={() => doOffering('phool')}>
            <Marigold size={36} />
          </TrayItem>
          <TrayItem label={L(lang, 'घंटी', 'Bell')} done={done.includes('ghanti')} next={m.nextOffering === 'ghanti'} onPress={() => doOffering('ghanti')}>
            <Bell size={28} />
          </TrayItem>
          <TrayItem label={L(lang, 'आरती', 'Aarti')} done={done.includes('aarti')} next={m.nextOffering === 'aarti'} onPress={() => doOffering('aarti')}>
            <View style={{ transform: [{ scale: 0.42 }] }}>
              <Thali size={100} />
            </View>
          </TrayItem>
          <PranamItem label={L(lang, 'प्रणाम', 'Pranam')} hint={L(lang, 'दबाए रखें', 'Hold')} done={done.includes('pranam')} next={m.nextOffering === 'pranam'} onDone={() => doOffering('pranam')} />
        </View>
        <View style={styles.moreHandle}>
          <View style={styles.grabber} />
          <View style={styles.handleRow}>
            <Pressable accessibilityRole="button" onPress={() => setBhajan(true)} style={styles.handleBtn} hitSlop={6}>
              <Txt size={15} weight="medium" color="#F3C776">
                {L(lang, 'भजन सुनें', 'Bhajans')}
              </Txt>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={() => setMore(true)} style={styles.handleBtn} hitSlop={6}>
              <Txt size={15} color="#D9C3A3">
                {L(lang, 'दर्शन · पंचांग · और', 'Darshan · Panchang · more')}
              </Txt>
            </Pressable>
          </View>
        </View>
      </View>

      {aarti && (
        <AartiLayer
          lang={lang}
          bottomInset={Math.max(insets.bottom, 10)}
          onClose={(completed) => {
            setAarti(false);
            stopSfx('aarti');
            if (completed) m.offer('aarti');
          }}
        />
      )}

      <BlessingCard
        visible={blessing}
        onClose={() => setBlessing(false)}
        name={shown.name}
        line={shown.deity.ashirvad.line}
        meaning={shown.deity.ashirvad.meaning[lang]}
        days={m.puja.days}
        lang={lang}
        askWish={!sankalp}
        onWish={(id) => set({ sankalp: { wish: id, start: new Date().toISOString().slice(0, 10), days: m.puja.last ? [m.puja.last] : [] } })}
        sankalpDone={!!sankalp && sankalp.days.length >= SANKALP_DAYS}
      />
      {bhajan && <BhajanLayer deityId={shown.deity.id} lang={lang} onClose={() => setBhajan(false)} />}
      <MoreSheet visible={more} onClose={() => setMore(false)} onBhajan={() => setBhajan(true)} />
    </View>
  );
}

function Glow({ on }: { on: boolean }) {
  const pulse = useSharedValue(0);
  useEffect(() => {
    pulse.set(on ? withRepeat(withSequence(withTiming(1, { duration: 900 }), withTiming(0.2, { duration: 900 })), -1, false) : withTiming(0));
  }, [on, pulse]);
  const s = useAnimatedStyle(() => ({ opacity: pulse.get(), transform: [{ scale: 1 + pulse.get() * 0.12 }] }));
  return <Animated.View pointerEvents="none" style={[styles.glowRing, s]} />;
}

function TrayItem({ label, children, onPress, done, next }: { label: string; children: React.ReactNode; onPress: () => void; done: boolean; next: boolean }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [styles.item, pressed && { transform: [{ scale: 0.94 }] }]}>
      <View style={[styles.itemDisc, done && styles.itemDone]}>
        <Glow on={next} />
        {children}
      </View>
      <Txt size={14} weight="medium" color={next ? '#FFE3A8' : '#E9D7BC'} center>
        {label}
      </Txt>
    </Pressable>
  );
}

/** Hold to offer pranam: a ring fills while the thumb stays down. */
function PranamItem({ label, hint, onDone, done, next }: { label: string; hint: string; onDone: () => void; done: boolean; next: boolean }) {
  const fill = useSharedValue(0);
  const [holding, setHolding] = useState(false);
  const ring = useAnimatedStyle(() => ({ transform: [{ scale: 0.5 + fill.get() * 0.5 }], opacity: fill.get() }));
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      delayLongPress={900}
      onPressIn={() => {
        setHolding(true);
        feel.tick();
        fill.set(withTiming(1, { duration: 900 }));
      }}
      onPressOut={() => {
        setHolding(false);
        fill.set(withTiming(0, { duration: 200 }));
      }}
      onLongPress={onDone}
      onPress={onDone}
      accessibilityActions={[{ name: 'activate' }]}
      onAccessibilityAction={onDone}
      style={styles.item}>
      <View style={[styles.itemDisc, done && styles.itemDone]}>
        <Glow on={next} />
        <Animated.View pointerEvents="none" style={[styles.pranamFill, ring]} />
        <Svg width={34} height={34} viewBox="0 0 40 40">
          {/* joined palms, drawn as two warm leaf shapes */}
          <Defs>
            <RadialGradient id="palm" cx="50%" cy="30%" r="80%">
              <Stop offset="0" stopColor="#F9D9B5" />
              <Stop offset="1" stopColor="#C98A55" />
            </RadialGradient>
          </Defs>
          <Path d="M20 4 C 23 8, 26.5 15, 26.5 24 L 27.5 31 Q 28 36, 23 36 L 17 36 Q 12 36, 12.5 31 L 13.5 24 C 13.5 15, 17 8, 20 4 Z" fill="url(#palm)" />
          <Path d="M20 6 L 20 35" stroke="#9A6338" strokeWidth="1" />
          <Path d="M14 26 Q 16 22, 18 25 M 26 26 Q 24 22, 22 25" stroke="#9A6338" strokeWidth="1" fill="none" />
          <Path d="M10 37 L 30 37" stroke="#C98A55" strokeWidth="3" strokeLinecap="round" />
        </Svg>
      </View>
      <Txt size={14} weight="medium" color={next ? '#FFE3A8' : '#E9D7BC'} center>
        {holding ? hint : label}
      </Txt>
    </Pressable>
  );
}

/** Aarti: move the plate in circles in front of the deity. A tap does it for you. */
function AartiLayer({ lang, onClose, bottomInset }: { lang: string; onClose: (completed: boolean) => void; bottomInset: number }) {
  const { width, height } = useWindowDimensions();
  const cx = width / 2;
  const cy = height * 0.46;
  const R = Math.min(width * 0.34, 150);
  const x = useSharedValue(cx);
  const y = useSharedValue(cy + R);
  const [circles, setCircles] = useState(0);
  const GOAL = 3;

  const responder = useMemo(() => {
    const g = { last: null as number | null, acc: 0, count: 0, moved: false };
    const finish = () => {
      feel.blessing();
      setTimeout(() => onClose(true), 600);
    };
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (e) => {
        g.moved = false;
        g.last = Math.atan2(e.nativeEvent.pageY - cy, e.nativeEvent.pageX - cx);
      },
      onPanResponderMove: (e) => {
        g.moved = true;
        const px = e.nativeEvent.pageX;
        const py = e.nativeEvent.pageY;
        // Thumb sits under the plate; lift the flame a little so the thumb doesn't hide it.
        x.set(px);
        y.set(py - 30);
        const a = Math.atan2(py - cy, px - cx);
        if (g.last !== null) {
          let d = a - g.last;
          if (d > Math.PI) d -= 2 * Math.PI;
          if (d < -Math.PI) d += 2 * Math.PI;
          g.acc += d;
          if (Math.abs(g.acc) >= Math.PI * 2) {
            g.acc = 0;
            g.count += 1;
            feel.circle();
            setCircles(g.count);
            if (g.count >= GOAL) finish();
          }
        }
        g.last = a;
      },
      onPanResponderRelease: () => {
        if (!g.moved && g.count < GOAL) {
          // Tap: the plate goes round by itself.
          let k = 0;
          const step = () => {
            k += 1;
            const a = Math.PI / 2 + (k / 40) * Math.PI * 2;
            x.set(withTiming(cx + Math.cos(a) * R, { duration: 60 }));
            y.set(withTiming(cy + Math.sin(a) * R, { duration: 60 }));
            if (k % 40 === 0) {
              g.count += 1;
              feel.circle();
              setCircles(g.count);
            }
            if (g.count < GOAL) setTimeout(step, 60);
            else finish();
          };
          step();
        }
        g.last = null;
      },
    });
  }, [cx, cy, R, x, y, onClose]);

  const plate = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() - 60 }, { translateY: y.get() - 70 }] }));

  return (
    <Animated.View entering={FadeIn.duration(300)} exiting={FadeOut.duration(300)} style={StyleSheet.absoluteFill} {...responder.panHandlers}>
      <Svg pointerEvents="none" width={width} height={height} style={StyleSheet.absoluteFill}>
        <Circle cx={cx} cy={cy} r={R} stroke={GOLD} strokeOpacity={0.35} strokeWidth={2} strokeDasharray="6 10" fill="none" />
      </Svg>
      <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 0, top: 0 }, plate]}>
        <Thali size={120} />
      </Animated.View>
      <View style={[styles.aartiFoot, { paddingBottom: bottomInset + 8 }]}>
        <View style={styles.circleCount}>
          {Array.from({ length: GOAL }, (_, i) => (
            <View key={i} style={[styles.countDot, i < circles && styles.countDotOn]} />
          ))}
        </View>
        <Txt size={16} color="#F6E6CF" center>
          {L(lang, 'थाली को घुमाइए, या छू दीजिए', 'Circle the plate, or just tap')}
        </Txt>
        <Pressable onPress={() => onClose(false)} hitSlop={12} style={{ marginTop: 8, minHeight: 40, justifyContent: 'center' }}>
          <Txt size={14} color="#BFA88A" center>
            {L(lang, 'बंद करें', 'Close')}
          </Txt>
        </Pressable>
      </View>
    </Animated.View>
  );
}

function BlessingCard({
  visible,
  onClose,
  name,
  line,
  meaning,
  days,
  lang,
  askWish,
  onWish,
  sankalpDone,
}: {
  visible: boolean;
  onClose: () => void;
  name: string;
  line: string;
  meaning: string;
  days: number;
  lang: string;
  askWish: boolean;
  onWish: (id: string) => void;
  sankalpDone: boolean;
}) {
  const [choosing, setChoosing] = useState(false);
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.scrim} onPress={onClose}>
        <View style={styles.card}>
          <Txt size={24} weight="display" color="#5A1A0C" center>
            {line}
          </Txt>
          <Txt size={17} color="#4A3226" center style={{ marginTop: 12 }}>
            {meaning}
          </Txt>
          <Txt size={14} color="#8C6A4A" center style={{ marginTop: 14 }}>
            — {name}
            {days > 1 ? L(lang, ` · ${days} दिन से आपका दीप जल रहा है`, ` · your lamp, ${days} days`) : L(lang, ' · आज पहला दीप', ' · your first lamp')}
          </Txt>
          {sankalpDone && (
            <Txt size={16} weight="bold" color="#7A1F12" center style={{ marginTop: 10 }}>
              {L(lang, '40 दिन पूरे हुए। संकल्प पूर्ण।', '40 days complete. Your sankalp is fulfilled.')}
            </Txt>
          )}
          {askWish && !choosing && (
            <Pressable onPress={() => setChoosing(true)} style={styles.wishAsk} accessibilityRole="button">
              <Txt size={16} color="#7A1F12" center>
                {L(lang, 'कोई मनोकामना है? 40 दिन का संकल्प लें', 'A wish in your heart? Take a 40-day sankalp')}
              </Txt>
            </Pressable>
          )}
          {askWish && choosing && (
            <View style={styles.wishes}>
              {WISHES.map((w) => (
                <Pressable
                  key={w.id}
                  accessibilityRole="button"
                  onPress={() => {
                    feel.blessing();
                    onWish(w.id);
                    setChoosing(false);
                  }}
                  style={styles.wishChip}>
                  <Txt size={16} color="#5A1A0C">
                    {lang === 'hi' ? w.hi : w.en}
                  </Txt>
                </Pressable>
              ))}
            </View>
          )}
          <View style={styles.cardRow}>
            <Pressable
              accessibilityRole="button"
              onPress={() => Share.share({ message: `${line}\n\n${meaning}\n\n— ${name}` }).catch(() => {})}
              style={[styles.cardBtn, { backgroundColor: '#7A1F12' }]}>
              <Txt size={16} weight="bold" color="#FFF3DC">
                {L(lang, 'परिवार को भेजें', 'Send to family')}
              </Txt>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={onClose} style={styles.cardBtn}>
              <Txt size={16} weight="medium" color="#7A1F12">
                {L(lang, 'जय हो', 'Jai ho')}
              </Txt>
            </Pressable>
          </View>
        </View>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0B0402' },
  topShade: { position: 'absolute', left: 0, right: 0, top: 0 },
  bottomShade: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  header: { position: 'absolute', left: 0, right: 0, top: 0, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14 },
  softPill: { minHeight: 48, paddingHorizontal: 14, borderRadius: 24, justifyContent: 'center', backgroundColor: 'rgba(30,12,6,0.55)', borderWidth: 1, borderColor: 'rgba(243,199,118,0.25)' },
  titleWrap: { position: 'absolute', left: 120, right: 120, alignItems: 'center' },
  titleShadow: { textShadowColor: 'rgba(0,0,0,0.8)', textShadowRadius: 10, textShadowOffset: { width: 0, height: 1 } },
  dots: { flexDirection: 'row', gap: 6, marginTop: 8 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,240,210,0.35)' },
  dotOn: { backgroundColor: GOLD, width: 16 },
  diya: { position: 'absolute', width: 120, alignItems: 'center' },
  lampLabel: { position: 'absolute', left: 14, maxWidth: 110 },
  wishAsk: { marginTop: 16, minHeight: 48, borderRadius: 14, borderWidth: 1, borderColor: '#E3C48C', justifyContent: 'center', paddingHorizontal: 12, backgroundColor: '#F7E6C4' },
  wishes: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center', marginTop: 14 },
  wishChip: { minHeight: 46, paddingHorizontal: 16, borderRadius: 23, justifyContent: 'center', borderWidth: 1, borderColor: '#C9A160', backgroundColor: '#FFF7E8' },
  tray: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingTop: 6 },
  trayRow: { flexDirection: 'row', justifyContent: 'space-evenly', paddingHorizontal: 6 },
  item: { alignItems: 'center', width: 66, gap: 4 },
  itemDisc: { width: 58, height: 58, borderRadius: 29, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(60,26,10,0.75)', borderWidth: 1, borderColor: 'rgba(243,199,118,0.35)', overflow: 'visible' },
  itemDone: { borderColor: 'rgba(243,199,118,0.9)', backgroundColor: 'rgba(110,52,14,0.8)' },
  glowRing: { position: 'absolute', width: 66, height: 66, borderRadius: 33, borderWidth: 2, borderColor: '#FFC86B' },
  pranamFill: { position: 'absolute', width: 58, height: 58, borderRadius: 29, backgroundColor: 'rgba(255,200,107,0.35)' },
  moreHandle: { alignItems: 'center', paddingTop: 8, paddingBottom: 2 },
  handleRow: { flexDirection: 'row', gap: 8 },
  handleBtn: { minHeight: 40, paddingHorizontal: 12, justifyContent: 'center' },
  grabber: { width: 40, height: 4, borderRadius: 2, backgroundColor: 'rgba(243,199,118,0.45)', marginBottom: 6 },
  aartiFoot: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center', paddingTop: 16, backgroundColor: '#1A0B05', borderTopWidth: 1, borderColor: 'rgba(243,199,118,0.3)' },
  ledgeEdge: { position: 'absolute', left: 0, right: 0, height: 2, backgroundColor: 'rgba(243,199,118,0.45)' },
  circleCount: { flexDirection: 'row', gap: 10, marginBottom: 10 },
  countDot: { width: 12, height: 12, borderRadius: 6, borderWidth: 1.5, borderColor: GOLD },
  countDotOn: { backgroundColor: GOLD },
  scrim: { flex: 1, backgroundColor: 'rgba(10,4,2,0.7)', justifyContent: 'center', padding: 22 },
  card: { backgroundColor: '#FBF1DE', borderRadius: 22, padding: 24, borderWidth: 1, borderColor: '#E3C48C' },
  cardRow: { flexDirection: 'row', gap: 10, marginTop: 22 },
  cardBtn: { flex: 1, minHeight: 50, borderRadius: 25, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#7A1F12' },
});

