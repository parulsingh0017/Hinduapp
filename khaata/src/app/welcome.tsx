import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { photoById } from '../data/photos';
import { useFood } from '../store/food';
import { Btn, Screen, T } from '../ui/kit';
import { ON_PHOTO, Photo, Shade } from '../ui/Photo';

export default function Welcome() {
  const { startSample, finishOnboarding } = useFood();
  const white = { color: ON_PHOTO.text };
  return (
    <View style={{ flex: 1, backgroundColor: '#0C0E0D' }}>
      <Photo src={photoById('biryani').src} style={StyleSheet.absoluteFill} />
      <Shade from={0.3} to={1} />
      <Screen over>
        <View style={{ flex: 1 }} />
        <View style={{ gap: 12, paddingBottom: 12 }}>
          <T s="display" w="semi" style={white}>Nobody in the group can decide where to eat. Swipe on it</T>
          <T style={white}>See places near you, alone or with friends. It remembers where you have been, and no restaurant can pay to show up.</T>
        </View>
        <Btn kind="primary" label="Show places near me" icon="map-pin" onPress={() => router.push('/start')} />
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Btn style={{ flex: 1 }} small label="Try a sample" onPress={() => { startSample(); finishOnboarding(); router.replace('/'); }} />
          <Btn style={{ flex: 1 }} small label="Import orders" onPress={() => router.push('/import')} />
        </View>
      </Screen>
    </View>
  );
}
