import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DeityArt, Mandala } from '@/components/Art';
import { DailyPrayerCard, FestivalRow, formatDateKey, nextWeekdayKey, PujaCard, StreakBadge } from '@/components/blocks';
import { Button, Card, Chip, Icon, IconBtn, Row, Section, Txt, type IconName } from '@/components/ui';
import { DAY_DEITY, deityById } from '@/data/deities';
import { PUJAS } from '@/data/pujas';
import { DAILY_PRAYER, trackById } from '@/data/tracks';
import { MASA, PAKSHA, RASHI, tithiName } from '@/lib/astro/names';
import { formatTime, wallClock } from '@/lib/astro/time';
import { useApp } from '@/lib/store';
import { currentTithi, useFestivals, useTodayPanchang } from '@/lib/usePanchang';
import { BRAND, C, R, TAB_CLEARANCE } from '@/theme';

export default function Home() {
  const insets = useSafeAreaInsets();
  const app = useApp();
  const { lang, t, city, profile, recent, favorites } = app;
  const { now, key, p } = useTodayPanchang(city);
  const tithi = currentTithi(p, now);
  const festivals = useFestivals(city, key, 45).slice(0, 4);
  const hour = wallClock(now, city.tz).hh;
  const greeting = hour < 12 ? t('greetingMorning') : hour < 17 ? t('greetingDay') : t('greetingEvening');
  const prayer = DAILY_PRAYER[p.weekday];
  const deity = deityById(DAY_DEITY[p.weekday])!;
  const puja = PUJAS.find((x) => x.weekday === p.weekday) ?? PUJAS[0];
  const masa = MASA[lang === 'hi' ? p.masaPurnimanta : p.masaAmanta][lang];
  const paksha = (tithi.value <= 15 ? PAKSHA.shukla : PAKSHA.krishna)[lang];
  const rahuNow = p.rahuKaal && now >= p.rahuKaal.start && now < p.rahuKaal.end;

  const updates: { label: string; caption: string; icon: IconName; colors: [string, string]; to: string }[] = [
    { label: tithiName(tithi.value)[lang], caption: t('panchang'), icon: 'calendar', colors: [C.gold, C.goldDeep], to: '/panchang' },
    { label: t('abhijit'), caption: t('muhurat'), icon: 'sunny', colors: ['#3A8F6E', '#14432F'], to: '/panchang?section=muhurat' },
    { label: t('rahuKaal'), caption: t('kaal'), icon: 'time', colors: ['#3E4A7A', '#1A2142'], to: '/panchang?section=kaal' },
    { label: profile.rashi !== undefined ? RASHI[profile.rashi][lang].split(' ')[0] : t('rashifal'), caption: t('rashifal'), icon: 'planet', colors: [C.primary, C.primaryDeep], to: '/jyotish' },
  ];

  const shortcuts = [...new Set([...recent, ...favorites])].slice(0, 8);

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={{ paddingBottom: TAB_CLEARANCE }} showsVerticalScrollIndicator={false}>
        <LinearGradient colors={[C.primaryDeep, C.primary]} style={[styles.hero, { paddingTop: insets.top + 12 }]}>
          <View style={styles.heroMandala} pointerEvents="none">
            <Mandala size={320} color="#FFE7B0" opacity={0.12} rings={4} />
          </View>
          <Row style={{ justifyContent: 'space-between' }}>
            <Pressable onPress={() => router.push('/city')} accessibilityLabel="change city">
              <Txt size={24} weight="bold" color="#fff">
                🪔 {BRAND.name[lang]}
              </Txt>
              <Row gap={4}>
                <Icon name="location-sharp" size={14} color="#FFE7B0" />
                <Txt size={14} color="#FFE7B0">
                  {city.name[lang]}
                </Txt>
                <Icon name="chevron-down" size={14} color="#FFE7B0" />
              </Row>
            </Pressable>
            <Row>
              <StreakBadge onPress={() => router.push('/profile')} />
              <IconBtn name="person-circle-outline" color="#fff" size={30} onPress={() => router.push('/profile')} label="profile" />
            </Row>
          </Row>

          <Txt size={15} color="#FFE7B0" style={{ marginTop: 20 }}>
            {greeting} · {formatDateKey(key, lang)}
          </Txt>
          <Txt size={26} weight="bold" color="#fff" style={{ marginTop: 2 }}>
            {masa} {paksha} {tithiName(tithi.value)[lang]}
          </Txt>
          <Txt size={13} color="rgba(255,255,255,0.8)">
            {tithi.ends ? `${tithiName(tithi.value)[lang]} ${formatTime(tithi.ends, city.tz)} ${t('until')}` : ''}
            {'  ·  '}
            {t('vikramSamvat')} {p.vikramSamvat}
          </Txt>
          <Row style={{ marginTop: 14, gap: 16 }}>
            <MiniStat icon="sunny-outline" label={t('sunrise')} value={formatTime(p.sunrise, city.tz)} />
            <MiniStat icon="partly-sunny-outline" label={t('sunset')} value={formatTime(p.sunset, city.tz)} />
            <MiniStat icon="moon-outline" label={t('moonrise')} value={formatTime(p.moonrise, city.tz)} />
          </Row>
          {rahuNow ? (
            <View style={styles.alert}>
              <Icon name="warning-outline" size={16} color={C.primaryDeep} />
              <Txt size={13} weight="medium" color={C.primaryDeep}>
                {t('rahuKaal')} {t('current')}: {formatTime(p.rahuKaal!.start, city.tz)} – {formatTime(p.rahuKaal!.end, city.tz)}
              </Txt>
            </View>
          ) : null}
        </LinearGradient>

        <View style={{ paddingHorizontal: 16 }}>
          <Card style={{ marginTop: -28 }}>
            <Txt size={17} weight="bold" color={C.primaryDeep}>
              {t('todaysUpdates')}
            </Txt>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 14, paddingTop: 12 }}>
              {updates.map((u) => (
                <Pressable key={u.caption} onPress={() => router.push(u.to as never)} style={{ alignItems: 'center', width: 76 }}>
                  <LinearGradient colors={u.colors} style={styles.bubble}>
                    <Icon name={u.icon} size={18} color="#FFE7B0" />
                    <Txt size={11} weight="bold" color="#fff" center numberOfLines={2} style={{ lineHeight: 14, marginTop: 2 }}>
                      {u.label}
                    </Txt>
                  </LinearGradient>
                  <Txt size={12} color={C.inkSoft} style={{ marginTop: 4 }}>
                    {u.caption}
                  </Txt>
                </Pressable>
              ))}
            </ScrollView>
          </Card>

          <Row style={{ marginTop: 16, alignItems: 'stretch' }} gap={12}>
            <DailyPrayerCard title={prayer.title[lang]} trackIds={prayer.trackIds} />
            <Pressable style={styles.epuja} onPress={() => router.push(`/epuja/${deity.id}`)}>
              <DeityArt deityId={deity.id} width={400} height={400} radius={0} style={StyleSheet.absoluteFill} variant={1} />
              <LinearGradient colors={['rgba(0,0,0,0.0)', 'rgba(0,0,0,0.55)']} style={StyleSheet.absoluteFill} />
              <View style={styles.tag}>
                <Txt size={12} color="#fff">
                  {t('todaysEpuja')}
                </Txt>
              </View>
              <Txt size={17} weight="bold" color="#fff" style={{ marginTop: 8 }}>
                {t('doEpuja')}
              </Txt>
              <Txt size={12} color="rgba(255,255,255,0.85)">
                {deity.name[lang]}
              </Txt>
              <View style={styles.cornerBtn}>
                <Icon name="arrow-forward" size={16} color={C.primary} />
              </View>
            </Pressable>
          </Row>

          {shortcuts.length > 0 && (
            <>
              <Section title={t('recentFav')} />
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {shortcuts.map((id) => (
                  <Shortcut key={id} id={id} />
                ))}
              </View>
            </>
          )}

          {!app.morningReminder && (
            <Card style={{ marginTop: 16, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View style={styles.bellBox}>
                <Icon name="notifications-outline" color={C.goldDeep} />
              </View>
              <View style={{ flex: 1 }}>
                <Txt size={16} weight="bold">
                  {t('stayUpdated')}
                </Txt>
                <Txt size={13} color={C.inkSoft}>
                  {t('stayUpdatedBody')}
                </Txt>
              </View>
              <Button title={t('allow')} variant="gold" style={{ height: 40, paddingHorizontal: 14 }} onPress={() => app.set({ morningReminder: true })} />
            </Card>
          )}

          <Section title={t('upcomingFestivals')} action={t('seeAll')} onAction={() => router.push('/festivals')} />
          <Card style={{ paddingVertical: 4 }}>
            {festivals.map((f) => (
              <FestivalRow key={f.id} f={f} todayKey={key} />
            ))}
          </Card>

          <Section title={t('bookPuja')} action={t('seeAll')} onAction={() => router.push('/puja')} />
          <PujaCard puja={puja} nextKey={nextWeekdayKey(key, puja.weekday)} />
        </View>
      </ScrollView>
    </View>
  );
}

function MiniStat({ icon, label, value }: { icon: IconName; label: string; value: string }) {
  return (
    <View>
      <Row gap={4}>
        <Icon name={icon} size={14} color="#FFE7B0" />
        <Txt size={12} color="rgba(255,255,255,0.75)">
          {label}
        </Txt>
      </Row>
      <Txt size={15} weight="bold" color="#fff">
        {value}
      </Txt>
    </View>
  );
}

/** A recent/favourite item stored as "kind:id". */
function Shortcut({ id }: { id: string }) {
  const { lang, t } = useApp();
  const [kind, ref] = id.split(':');
  let label = ref;
  let to = '/';
  let deityId = ref;
  if (kind === 'deity') {
    label = deityById(ref)?.name[lang] ?? ref;
    to = `/deities/${ref}`;
  } else if (kind === 'track') {
    const tr = trackById(ref);
    label = tr?.title[lang] ?? ref;
    deityId = tr?.deityId ?? ref;
    to = `/prayers?track=${ref}`;
  } else if (kind === 'wall') {
    label = `${deityById(ref.split('-')[0])?.name[lang] ?? ''} · ${t('wallpapers')}`;
    deityId = ref.split('-')[0];
    to = `/wallpapers/${ref}`;
  } else if (kind === 'screen') {
    label = t(ref as never);
    to = `/${ref}`;
    deityId = 'surya';
  }
  return <Chip label={label} onPress={() => router.push(to as never)} left={<DeityArt deityId={deityId} size={26} radius={8} glyph={false} />} />;
}

const styles = StyleSheet.create({
  hero: { paddingHorizontal: 16, paddingBottom: 44, borderBottomLeftRadius: 28, borderBottomRightRadius: 28, overflow: 'hidden' },
  heroMandala: { position: 'absolute', right: -90, top: -40 },
  alert: { flexDirection: 'row', gap: 6, alignItems: 'center', backgroundColor: '#FFE7B0', borderRadius: R.pill, paddingHorizontal: 12, paddingVertical: 6, marginTop: 14, alignSelf: 'flex-start' },
  bubble: { width: 70, height: 70, borderRadius: 35, alignItems: 'center', justifyContent: 'center', padding: 6, borderWidth: 3, borderColor: C.goldSoft },
  epuja: { flex: 1, borderRadius: R.lg, padding: 14, minHeight: 200, overflow: 'hidden' },
  tag: { alignSelf: 'flex-start', backgroundColor: 'rgba(0,0,0,0.3)', paddingHorizontal: 10, paddingVertical: 3, borderRadius: R.pill },
  cornerBtn: { position: 'absolute', left: 12, bottom: 12, width: 34, height: 34, borderRadius: 17, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  bellBox: { width: 44, height: 44, borderRadius: 12, backgroundColor: C.goldSoft, alignItems: 'center', justifyContent: 'center' },
});
