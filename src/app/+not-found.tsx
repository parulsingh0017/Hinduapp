import { Image } from 'expo-image';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Button, Txt } from '@/components/ui';
import { useApp } from '@/lib/store';
import { C } from '@/theme';

/** Any old or mistyped link lands here instead of a technical error page. */
export default function NotFound() {
  const { lang } = useApp();
  const hi = lang === 'hi';
  return (
    <View style={styles.root}>
      <Image source={require('../../assets/icons3d/diya-lit.png')} style={{ width: 120, height: 120 }} contentFit="contain" />
      <Txt size={20} weight="bold" color="#F6E6CF" center style={{ marginTop: 12 }}>
        {hi ? 'यह पन्ना अब यहाँ नहीं है' : 'This page has moved'}
      </Txt>
      <Txt size={15} color="rgba(246,230,207,0.75)" center style={{ marginTop: 6 }}>
        {hi ? 'चलिए, अपने मंदिर चलते हैं।' : "Let's go back to your mandir."}
      </Txt>
      <Button title={hi ? 'मंदिर खोलें' : 'Open my mandir'} icon="home-outline" style={{ marginTop: 20, alignSelf: 'stretch' }} onPress={() => router.replace('/')} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.primaryDeep, alignItems: 'center', justifyContent: 'center', padding: 32 },
});
