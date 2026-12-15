import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Pressable, Share, StyleSheet, View } from 'react-native';

import { Button, Card, Icon, Row, Screen, Txt, type IconName } from '@/components/ui';
import { NAKSHATRA, RASHI } from '@/lib/astro/names';
import { DIYA_LEVELS, diyaLevel, useApp } from '@/lib/store';
import { BRAND, C, R } from '@/theme';

export default function Profile() {
  const { lang, t, profile, streak, bookings, favorites, logout, morningReminder, set } = useApp();
  const level = diyaLevel(streak.count);
  const nextLevel = DIYA_LEVELS.find((l) => l.min > streak.count);

  return (
    <Screen title={t('profile')}>
      <View style={{ alignItems: 'center' }}>
        <LinearGradient colors={[C.gold, C.saffron]} style={styles.avatar}>
          <Txt size={40}>🪔</Txt>
        </LinearGradient>
        <Txt size={22} weight="bold" color={C.primaryDeep} style={{ marginTop: 10 }}>
          {t('namaste')}
          {profile.name ? `, ${profile.name}` : ''}
        </Txt>
        {profile.phone ? (
          <Txt size={14} color={C.inkSoft}>
            {profile.phone}
          </Txt>
        ) : null}
        {profile.rashi !== undefined ? (
          <Txt size={14} color={C.inkSoft}>
            {RASHI[profile.rashi][lang]}
            {profile.nakshatra !== undefined ? ` · ${NAKSHATRA[profile.nakshatra][lang]}` : ''}
            {profile.gotra ? ` · ${t('gotra')} ${profile.gotra}` : ''}
          </Txt>
        ) : null}
      </View>

      <Card style={{ marginTop: 20, borderColor: C.gold, borderWidth: 1.5 }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <View>
            <Txt size={13} color={C.goldDeep} weight="bold">
              {t('streak')}
            </Txt>
            <Txt size={30} weight="bold">
              {streak.count} <Txt size={15} color={C.inkSoft}>{t('streakDays')}</Txt>
            </Txt>
            <Txt size={13} color={C.inkSoft}>
              {t('best')}: {streak.best} · {level ? level.name[lang] : '—'}
            </Txt>
          </View>
          <View style={[styles.diya, { borderColor: level?.color ?? C.line }]}>
            <Txt size={34}>🪔</Txt>
          </View>
        </Row>
        <Row style={{ marginTop: 14, justifyContent: 'space-between' }}>
          {DIYA_LEVELS.map((l) => (
            <View key={l.min} style={{ alignItems: 'center', opacity: streak.count >= l.min ? 1 : 0.35 }}>
              <View style={[styles.dot, { backgroundColor: l.color }]} />
              <Txt size={11} color={C.inkSoft}>
                {l.min}
              </Txt>
            </View>
          ))}
        </Row>
        <Txt size={13} color={C.inkSoft} style={{ marginTop: 10 }}>
          {nextLevel ? `${nextLevel.min - streak.count} ${lang === 'hi' ? 'दिन और: ' : 'more days to '}${nextLevel.name[lang]}. ` : ''}
          {t('streakHow')}
        </Txt>
        {!profile.phone ? (
          <Button title={t('login')} icon="log-in-outline" style={{ marginTop: 14 }} onPress={() => router.push('/login')} />
        ) : null}
      </Card>

      <Card style={{ marginTop: 16, paddingVertical: 4 }}>
        <Item icon="receipt-outline" label={t('myBookings')} badge={bookings.length || undefined} to="/bookings" />
        <Item icon="heart-outline" label={t('favourites')} badge={favorites.length || undefined} to="/favorites" />
        <Item icon="sparkles-outline" label={t('findRashi')} to="/rashi-finder" />
        <Pressable onPress={() => set({ morningReminder: !morningReminder })} style={styles.item}>
          <Icon name="notifications-outline" color={C.primary} />
          <Txt size={16} style={{ flex: 1 }}>
            {t('stayUpdated')}
          </Txt>
          <Txt size={14} weight="bold" color={morningReminder ? C.good : C.inkFaint}>
            {morningReminder ? t('on') : '—'}
          </Txt>
        </Pressable>
      </Card>

      <Card style={{ marginTop: 16, backgroundColor: C.goldSoft }}>
        <Txt size={17} weight="bold">
          {t('share')}
        </Txt>
        <Txt size={14} color={C.inkSoft}>
          {t('shareBody')}
        </Txt>
        <Button
          title={t('share')}
          variant="gold"
          icon="share-social-outline"
          style={{ marginTop: 12, alignSelf: 'flex-start' }}
          onPress={() => Share.share({ message: `${BRAND.name[lang]}: ${BRAND.tagline[lang]}` })}
        />
      </Card>

      {profile.phone ? <Button title={t('logout')} variant="ghost" style={{ marginTop: 16 }} onPress={logout} /> : null}
    </Screen>
  );
}

function Item({ icon, label, to, badge }: { icon: IconName; label: string; to: string; badge?: number }) {
  return (
    <Pressable onPress={() => router.push(to as never)} style={[styles.item, styles.border]}>
      <Icon name={icon} color={C.primary} />
      <Txt size={16} style={{ flex: 1 }}>
        {label}
      </Txt>
      {badge ? (
        <View style={styles.badge}>
          <Txt size={12} weight="bold" color="#fff">
            {badge}
          </Txt>
        </View>
      ) : null}
      <Icon name="chevron-forward" size={18} color={C.inkFaint} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  avatar: { width: 96, height: 96, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  diya: { width: 70, height: 70, borderRadius: 35, borderWidth: 3, alignItems: 'center', justifyContent: 'center', backgroundColor: C.goldSoft },
  dot: { width: 14, height: 14, borderRadius: 7, marginBottom: 2 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14 },
  border: { borderBottomWidth: 1, borderBottomColor: C.line },
  badge: { backgroundColor: C.saffron, borderRadius: R.pill, minWidth: 22, height: 22, paddingHorizontal: 6, alignItems: 'center', justifyContent: 'center' },
});
