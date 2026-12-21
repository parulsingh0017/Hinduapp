import { Asset } from 'expo-asset';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useIsFocused } from 'expo-router';
import { useEffect, useRef, useState, type ComponentProps } from 'react';
import { Pressable, Share, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BhajanLayer } from '@/components/mandir/BhajanLayer';
import { lampLevel, SANKALP_DAYS, useMandir } from '@/components/mandir/useMandir';
import Shrine3D, { type ShrineAct, type ShrineHandle } from '@/components/shrine3d/Shrine3D';
import { Icon, Row, Txt } from '@/components/ui';
import { WEEKDAY } from '@/lib/astro/names';
import { feel, playSfx } from '@/lib/sfx';
import { altarIsCutout, deityImages } from '@/data/visuals';
import { useApp } from '@/lib/store';
import { C, R } from '@/theme';
import { todayWeekday } from '@/lib/astro/time';

const ICON: Record<ShrineAct, number> = {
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

/** Home: your own God in the 3D sanctum, for the daily puja. */
export default function Mandir() {
  const insets = useSafeAreaInsets();
  const focused = useIsFocused();
  const { checkIn, sankalp, city } = useApp();
  const { shown, done, offer, puja, lang, mandir } = useMandir();
  const noGodChosen = mandir.gods.length === 0;
  const hi = lang === 'hi';
  const [resolved, setResolved] = useState<{ key: string; uri?: string } | null>(null);
  const [jal, setJal] = useState(false);
  const [blessing, setBlessing] = useState<number | null>(null);
  const [bhajan, setBhajan] = useState(false);
  // WebGL could not start: show the picture instead and run offerings without the scene
  const [failed, setFailed] = useState(false);
  const shrineRef = useRef<ShrineHandle>(null);

  // what goes in the sanctum: the shivling for Shiva, else the God's picture as a URL
  const isShiva = shown.key === 'art:shiva';
  // the altar shows a shivling, so call him by that name rather than the painting's "Shiva-Parvati"
  const godName = isShiva ? (hi ? 'महादेव' : 'Mahadev') : shown.name;
  const directUri = typeof shown.image === 'object' ? shown.image.uri : undefined;
  useEffect(() => {
    if (isShiva || directUri || typeof shown.image !== 'number') return;
    let live = true;
    Asset.fromModule(shown.image)
      .downloadAsync()
      .then((a) => live && setResolved({ key: shown.key, uri: a.localUri ?? a.uri }))
      .catch(() => live && setResolved({ key: shown.key }));
    return () => {
      live = false;
    };
  }, [shown.key, shown.image, isShiva, directUri]);
  const ready = isShiva || !!directUri || resolved?.key === shown.key;
  const imageUri = isShiva ? undefined : (directUri ?? resolved?.uri);

  const isDone = (a: ShrineAct) => (a === 'jal' ? jal : done.includes(a));
  const next = ACTS.find((a) => !isDone(a.key));
  const completedToday = done.includes('pranam');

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
    if (act === 'jal') setJal(true);
    else if (act === 'diya' || act === 'phool' || act === 'ghanti' || act === 'aarti') offer(act);
    const after = new Set<string>([...done, act, ...(jal ? ['jal'] : [])]);
    if (!completedToday && ACTS.every((a) => after.has(a.key))) {
      setTimeout(() => {
        offer('pranam');
        const r = checkIn();
        feel.blessing();
        setBlessing(r.count);
      }, 2200);
    }
  };

  const perform = (act: ShrineAct) => {
    if (failed || !shrineRef.current) onAction(act);
    else shrineRef.current.perform(act);
  };
  const openBhajan = () => {
    setBlessing(null);
    setBhajan(true);
  };
  // the tab bar floats over this screen; the bhajan sheet keeps its content above it
  const tabBarSpace = Math.max(insets.bottom, 12) + 84;

  const lamp = lampLevel(puja.days);
  const sankalpDay = sankalp ? sankalp.days.length : 0;

  return (
    <View style={{ flex: 1, backgroundColor: '#0b0302' }}>
      {failed ? (
        <Darshan
          source={shown.own ? shown.image : (deityImages(shown.deity.id)[0]?.src ?? shown.image)}
          focus={shown.own ? shown.focusY : (deityImages(shown.deity.id)[0]?.focus ?? shown.focusY)}
          top={insets.top + 130}
          bottom={tabBarSpace + 130}
        />
      ) : focused && ready ? (
        <View style={StyleSheet.absoluteFill}>
          <Shrine3D
            key={shown.key}
            ref={shrineRef}
            image={imageUri}
            cutout={!shown.own && altarIsCutout(shown.deity.id)}
            lit={done.includes('diya')}
            onAction={onAction}
            onFail={() => setFailed(true)}
            dom={{ style: { flex: 1, backgroundColor: '#0b0302' }, scrollEnabled: false, bounces: false } as never}
          />
        </View>
      ) : null}

      <LinearGradient colors={['rgba(11,3,2,0.85)', 'rgba(11,3,2,0)']} style={[styles.top, { paddingTop: insets.top + 8 }]} pointerEvents="box-none">
        <Row style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Pressable onPress={() => router.push('/man')} style={styles.pill} accessibilityRole="button">
            <Txt size={14} color="#F6E6CF">
              {hi ? 'मन भारी है?' : 'Heavy heart?'}
            </Txt>
          </Pressable>
          <View style={{ alignItems: 'center', flex: 1 }}>
            <Txt size={22} weight="bold" color="#fff" style={styles.shadow}>
              {godName}
            </Txt>
            <Txt size={13} color="#FFE7B0">
              {WEEKDAY[todayWeekday(city.tz)][lang]} · {hi ? lamp.hi : lamp.en} · {puja.days} {hi ? 'दिन' : 'days'}
            </Txt>
            {sankalp ? (
              <Txt size={13} color="#F3C776">
                {hi ? `संकल्प: दिन ${sankalpDay} / ${SANKALP_DAYS}` : `Sankalp: day ${sankalpDay} / ${SANKALP_DAYS}`}
              </Txt>
            ) : null}
          </View>
          <Pressable onPress={() => router.push('/gods?mode=change' as never)} style={styles.pill} accessibilityRole="button">
            <Txt size={14} color="#F6E6CF">
              {hi ? 'भगवान बदलें' : 'Change God'}
            </Txt>
          </Pressable>
        </Row>
        {noGodChosen ? (
          <Pressable onPress={() => router.push('/gods?mode=change' as never)} style={styles.choosePill} accessibilityRole="button">
            <Icon name="flower" size={20} color="#2A0F06" />
            <Txt size={17} weight="bold" color="#2A0F06">
              {hi ? 'अपने भगवान चुनें' : 'Choose your God'}
            </Txt>
            <Icon name="chevron-forward" size={18} color="#2A0F06" />
          </Pressable>
        ) : null}
      </LinearGradient>

      {/* offerings, sitting above the tab bar */}
      <LinearGradient colors={['rgba(11,3,2,0)', 'rgba(11,3,2,0.9)', '#0b0302']} style={[styles.tray, { paddingBottom: Math.max(insets.bottom, 12) + 84 }]}>
        <Row style={{ justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, paddingHorizontal: 8 }}>
          <Txt size={15} color="#FFE7B0">
            {completedToday ? (hi ? 'आज की पूजा पूरी हुई 🙏' : "Today's puja is done 🙏") : next ? (hi ? `अब ${next.hi} अर्पित करें` : `Now offer: ${next.en}`) : ''}
          </Txt>
          <Pressable onPress={openBhajan} style={styles.smallPill} accessibilityRole="button">
            <Icon name="musical-notes" size={14} color="#F3C776" />
            <Txt size={13} color="#F3C776">
              {hi ? 'भजन सुनें' : 'Bhajans'}
            </Txt>
          </Pressable>
        </Row>
        <Row style={{ justifyContent: 'space-around' }}>
          {ACTS.map((a) => {
            const d = isDone(a.key);
            const isNext = next?.key === a.key && !completedToday;
            return (
              <Pressable key={a.key} onPress={() => perform(a.key)} style={styles.act} accessibilityRole="button" accessibilityLabel={hi ? a.hi : a.en}>
                <View style={[styles.disc, isNext && styles.discNext, d && styles.discDone]}>
                  <Image source={ICON[a.key]} style={{ width: 44, height: 44 }} contentFit="contain" />
                </View>
                <Txt size={15} weight="medium" color={d ? '#F3C776' : '#F6E6CF'}>
                  {hi ? a.hi : a.en}
                </Txt>
              </Pressable>
            );
          })}
        </Row>
      </LinearGradient>

      {blessing !== null ? (
        <View style={[styles.blessing, { bottom: Math.max(insets.bottom, 12) + 200 }]}>
          <Txt size={13} color={C.goldDeep} center>
            {hi ? `साधना · लगातार ${blessing} दिन` : `Sadhana · ${blessing} days in a row`}
          </Txt>
          <Txt size={20} weight="display" color={C.primary} center style={{ marginTop: 4 }}>
            {shown.deity.ashirvad.line}
          </Txt>
          <Txt size={14} color={C.inkSoft} center style={{ marginTop: 4 }}>
            {shown.deity.ashirvad.meaning[lang]}
          </Txt>
          <Row gap={10} style={{ marginTop: 14 }}>
            <Pressable style={[styles.btn, { backgroundColor: C.goldSoft }]} onPress={() => Share.share({ message: `${shown.deity.ashirvad.line}\n— ${godName}` }).catch(() => {})}>
              <Txt size={15} weight="bold" color={C.primary}>
                {hi ? 'शेयर करें' : 'Share'}
              </Txt>
            </Pressable>
            <Pressable style={[styles.btn, { backgroundColor: C.saffron }]} onPress={() => setBlessing(null)}>
              <Txt size={15} weight="bold" color="#fff">
                {hi ? 'प्रणाम' : 'Pranam'}
              </Txt>
            </Pressable>
          </Row>
        </View>
      ) : null}

      {bhajan ? <BhajanLayer deityId={shown.deity.id} lang={lang} bottomInset={tabBarSpace + 8} onClose={() => setBhajan(false)} /> : null}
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
  top: { position: 'absolute', left: 0, right: 0, top: 0, paddingHorizontal: 12, paddingBottom: 30 },
  shadow: { textShadowColor: 'rgba(0,0,0,0.8)', textShadowRadius: 8 },
  pill: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 12, borderRadius: R.pill, backgroundColor: 'rgba(30,12,6,0.75)', borderWidth: 1, borderColor: 'rgba(243,199,118,0.35)' },
  choosePill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    alignSelf: 'center',
    marginTop: 12,
    minHeight: 52,
    paddingHorizontal: 22,
    borderRadius: R.pill,
    backgroundColor: C.saffron,
    borderWidth: 1.5,
    borderColor: '#F3C776',
  },
  smallPill: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 6, borderRadius: R.pill, borderWidth: 1, borderColor: 'rgba(243,199,118,0.45)' },
  tray: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingTop: 36, paddingHorizontal: 8 },
  act: { alignItems: 'center', gap: 4, minWidth: 62 },
  disc: { width: 60, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(60,26,10,0.85)', borderWidth: 1.5, borderColor: 'rgba(243,199,118,0.3)' },
  discNext: { borderColor: '#F3C776', borderWidth: 2.5 },
  discDone: { backgroundColor: 'rgba(120,70,20,0.9)' },
  blessing: { position: 'absolute', left: 16, right: 16, backgroundColor: '#FFF8EE', borderRadius: R.lg, padding: 18, borderWidth: 1.5, borderColor: C.gold },
  btn: { flex: 1, minHeight: 46, borderRadius: R.pill, alignItems: 'center', justifyContent: 'center' },
});
