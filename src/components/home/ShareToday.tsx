/**
 * Home: today's "शुभ प्रभात" card, the image families forward to each other every morning,
 * made from the app's own panchang and the day's deity, and shared as an image to WhatsApp
 * or anywhere else. On the web it shares the same words as text.
 */
import * as Sharing from 'expo-sharing';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useRef, useState, type ComponentRef } from 'react';
import { ActivityIndicator, Platform, Pressable, Share, StyleSheet, View } from 'react-native';
import { captureRef } from 'react-native-view-shot';

import { Icon, Row, Txt } from '@/components/ui';
import { DAY_DEITY, deityById } from '@/data/deities';
import { deityImages } from '@/data/visuals';
import { MASA, PAKSHA, tithiName, WEEKDAY } from '@/lib/astro/names';
import { formatTime, weekdayOfKey } from '@/lib/astro/time';
import { useApp } from '@/lib/store';
import { useTodayPanchang } from '@/lib/usePanchang';
import { BRAND, R, shadow } from '@/theme';
import { track } from '@/lib/backend';

const FALLBACK = require('../../../assets/icons3d/card-aarti.png');

export function ShareToday() {
  const { lang, city } = useApp();
  const hi = lang === 'hi';
  const { key, p } = useTodayPanchang(city);
  const weekday = weekdayOfKey(key);
  const deity = deityById(DAY_DEITY[weekday]);
  const img = (deity && deityImages(deity.id)[0]?.src) || FALLBACK;
  const card = useRef<ComponentRef<typeof View>>(null);
  const [busy, setBusy] = useState(false);

  const greeting = hi ? `शुभ ${WEEKDAY[weekday].hi}` : `Shubh ${WEEKDAY[weekday].en}`;
  const date = new Date(`${key}T12:00:00Z`).toLocaleDateString(hi ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  const tithi = `${MASA[p.masaPurnimanta][lang]} ${PAKSHA[p.paksha][lang]} ${tithiName(p.tithi.value)[lang]}`;
  const sunrise = `${hi ? 'सूर्योदय' : 'Sunrise'} ${formatTime(p.sunrise, city.tz, lang)} · ${city.name[lang]}`;
  const message = `${greeting} 🙏\n${deity?.mantra ?? ''}\n${date} · ${tithi}\n${sunrise}\n\n— ${BRAND.name[lang]}`;

  const shareText = () => Share.share({ message }).catch(() => {});

  const share = async () => {
    if (busy) return;
    track('card_shared', { day: key });
    if (Platform.OS === 'web') {
      shareText();
      return;
    }
    setBusy(true);
    try {
      const uri = await captureRef(card, { format: 'png', quality: 1, result: 'tmpfile' });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, { mimeType: 'image/png', UTI: 'public.png', dialogTitle: hi ? 'आज का संदेश भेजें' : "Send today's card" });
      } else {
        shareText();
      }
    } catch (e) {
      console.warn('[share today] image share failed, sharing text instead', e);
      shareText();
    } finally {
      setBusy(false);
    }
  };

  return (
    <View>
      <View ref={card} collapsable={false} style={[styles.card, shadow]}>
        <Image source={img} style={StyleSheet.absoluteFill} contentFit="cover" contentPosition="top" />
        <LinearGradient colors={['rgba(20,8,6,0.55)', 'rgba(20,8,6,0)', 'rgba(20,8,6,0.2)', 'rgba(20,8,6,0.92)']} locations={[0, 0.3, 0.55, 1]} style={StyleSheet.absoluteFill} />
        <View style={styles.top}>
          <Txt size={30} weight="display" color="#F6E6CF" center>
            {greeting}
          </Txt>
          {deity ? (
            <Txt size={17} color="#F3C776" center>
              {deity.mantra}
            </Txt>
          ) : null}
        </View>
        <View style={styles.bottom}>
          <Txt size={16} weight="bold" color="#F6E6CF" center>
            {date}
          </Txt>
          <Txt size={15} color="#F3C776" center>
            {tithi}
          </Txt>
          <Txt size={13} color="rgba(246,230,207,0.85)" center>
            {sunrise}
          </Txt>
          <Txt size={12} color="rgba(246,230,207,0.7)" center style={{ marginTop: 8 }}>
            {BRAND.name[lang]} · {BRAND.tagline[lang]}
          </Txt>
        </View>
      </View>
      <Pressable onPress={share} style={styles.btn} accessibilityRole="button" disabled={busy}>
        <Row gap={8} style={{ alignItems: 'center', justifyContent: 'center' }}>
          {busy ? <ActivityIndicator color="#fff" /> : <Icon name="logo-whatsapp" size={22} color="#fff" />}
          <Txt size={17} weight="bold" color="#fff">
            {hi ? 'परिवार को भेजें' : 'Send to family'}
          </Txt>
        </Row>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { width: '100%', aspectRatio: 4 / 5, borderRadius: R.lg, overflow: 'hidden', backgroundColor: '#140806', justifyContent: 'space-between' },
  top: { paddingTop: 22, paddingHorizontal: 16, gap: 2 },
  bottom: { paddingBottom: 18, paddingHorizontal: 16, gap: 2 },
  btn: { marginTop: 12, minHeight: 54, borderRadius: 27, backgroundColor: '#1F8F4E', justifyContent: 'center' },
});
