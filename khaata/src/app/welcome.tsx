import { router } from 'expo-router';
import { View } from 'react-native';
import { useFood } from '../store/food';
import { Btn, Screen, T } from '../ui/kit';
import { Thali } from '../ui/Thali';

export default function Welcome() {
  const { startSample } = useFood();
  return (
    <Screen
      footer={
        <>
          <Btn kind="primary" label="Import my food history" icon="download" onPress={() => router.push('/import')} />
          <Btn label="Start from scratch" onPress={() => router.push('/start')} />
          <Btn kind="quiet" label="Try it with sample data" onPress={() => { startSample(); router.push('/quiz'); }} />
        </>
      }>
      <View style={{ alignItems: 'center', paddingBottom: 4 }}>
        <Thali size={208} flavour={{ spice: 0.85, tang: 0.55, sweet: 0.4, rich: 0.7, smoky: 0.5, crunch: 0.6 }} />
      </View>
      <View style={{ gap: 12 }}>
        <T s="display" w="semi">It remembers what you ate, and tells you where to eat next</T>
        <T c="soft">Khaata keeps every meal out and every order in, with what you thought of it. No restaurant can pay to be suggested. Your history stays on this phone.</T>
      </View>
    </Screen>
  );
}
