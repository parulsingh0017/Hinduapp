import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, Platform, StyleSheet, TextInput, View } from 'react-native';

import { Button, Icon, Row, Screen, Txt } from '@/components/ui';
import { useApp } from '@/lib/store';
import { C, F, R } from '@/theme';

/**
 * Phone + OTP login. The OTP step is a stub: wire `sendOtp`/`verifyOtp` to the
 * auth provider (Firebase Auth, MSG91, Twilio Verify …) — see README → Auth.
 */
async function sendOtp(_phone: string) {
  return true;
}
async function verifyOtp(_phone: string, code: string) {
  return /^\d{4}$/.test(code);
}

export default function Login() {
  const { next } = useLocalSearchParams<{ next?: string }>();
  const { t, setProfile } = useApp();
  const [phone, setPhone] = useState('');
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [code, setCode] = useState('');
  const valid = /^[6-9]\d{9}$/.test(phone);

  const confirmLeave = () => {
    const leave = () => (router.canGoBack() ? router.back() : router.replace('/'));
    if (Platform.OS === 'web') return leave();
    Alert.alert(
      '',
      t('saveStreakBody'),
      [
        { text: t('back'), style: 'destructive', onPress: leave },
        { text: t('continue'), style: 'cancel' },
      ],
    );
  };

  const verify = async () => {
    if (!(await verifyOtp(phone, code))) return;
    setProfile({ phone: `+91${phone}` });
    if (next) router.replace(decodeURIComponent(next) as never);
    else router.back();
  };

  return (
    <Screen title="" back={false} right={<Button title="✕" variant="ghost" onPress={confirmLeave} />}>
      <View style={{ alignItems: 'center', marginTop: 8 }}>
        <View style={styles.hero}>
          <Icon name="phone-portrait-outline" size={40} color={C.primary} />
        </View>
        <Txt size={22} weight="bold" color={C.primaryDeep} center style={{ marginTop: 16 }}>
          {t('loginTitle')}
        </Txt>
        <Txt size={14} color={C.inkSoft} center>
          {t('loginBody')}
        </Txt>
      </View>

      <View style={styles.card}>
        {step === 'phone' ? (
          <>
            <Txt size={17} weight="bold">
              {t('phonePrompt')}
            </Txt>
            <Txt size={13} color={C.inkSoft}>
              {t('phoneHint')}
            </Txt>
            <Row style={{ marginTop: 16 }}>
              <View style={styles.cc}>
                <Txt size={16}>🇮🇳 +91</Txt>
              </View>
              <TextInput
                value={phone}
                onChangeText={(v) => setPhone(v.replace(/\D/g, '').slice(0, 10))}
                keyboardType="phone-pad"
                style={[styles.input, { flexGrow: 1, flexBasis: 0, minWidth: 0 }]}
                placeholder="98765 43210"
                placeholderTextColor={C.inkFaint}
                autoFocus
              />
            </Row>
            <Button
              title={t('sendOtp')}
              icon="chatbubble-ellipses-outline"
              disabled={!valid}
              style={{ marginTop: 20 }}
              onPress={async () => {
                if (await sendOtp(phone)) setStep('otp');
              }}
            />
          </>
        ) : (
          <>
            <Txt size={17} weight="bold">
              {t('enterOtp')}
            </Txt>
            <Txt size={13} color={C.inkSoft}>
              +91 {phone} · {t('otpDemo')}
            </Txt>
            <TextInput
              value={code}
              onChangeText={(v) => setCode(v.replace(/\D/g, '').slice(0, 4))}
              keyboardType="number-pad"
              style={[styles.input, { marginTop: 16, letterSpacing: 12, textAlign: 'center', fontSize: 24 }]}
              placeholder="• • • •"
              placeholderTextColor={C.inkFaint}
              autoFocus
            />
            <Button title={t('verify')} disabled={code.length !== 4} style={{ marginTop: 20 }} onPress={verify} />
            <Txt size={14} color={C.saffron} center style={{ marginTop: 12 }} onPress={() => setStep('phone')}>
              {t('back')}
            </Txt>
          </>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { width: 88, height: 88, borderRadius: 24, backgroundColor: C.goldSoft, alignItems: 'center', justifyContent: 'center' },
  card: { marginTop: 24, backgroundColor: C.card, borderRadius: R.lg, padding: 20, borderWidth: 1, borderColor: C.line },
  cc: { height: 50, paddingHorizontal: 12, borderRadius: R.sm, borderWidth: 1, borderColor: C.line, justifyContent: 'center' },
  input: { height: 50, borderRadius: R.sm, borderWidth: 1, borderColor: C.line, paddingHorizontal: 14, fontFamily: F.ui, fontSize: 18, color: C.ink },
});
