import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { BANGALORE_COUNT } from '../data/places';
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
          <T s="display" w="semi" style={white}>Swipe your way through Bengaluru’s food</T>
          <T style={white}>{(Math.floor(BANGALORE_COUNT / 100) * 100).toLocaleString('en-IN')} real places. Like, pass or super like. It learns what you want, and nobody can pay to show up first.</T>
        </View>
        <Btn kind="primary" label="Start swiping" onPress={() => router.push('/start')} />
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Btn style={{ flex: 1 }} small label="See a sample" onPress={() => { startSample(); finishOnboarding(); router.replace('/'); }} />
          <Btn style={{ flex: 1 }} small label="Import orders" onPress={() => router.push('/import')} />
        </View>
      </Screen>
    </View>
  );
}
