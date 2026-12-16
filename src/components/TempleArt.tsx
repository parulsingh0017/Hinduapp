import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { GEN_DARSHAN } from '@/data/generated-assets';
import { templePhoto } from '@/data/photos';

/** Temple ids in the app -> names of the licensed darshan photos in the asset pack. */
const PHOTO_SLUG: Record<string, string> = {
  tirumala: 'tirupati-balaji',
  siddhivinayak: 'siddhivinayak',
  somnath: 'somnath',
  kashi: 'kashi-vishwanath',
  mahakal: 'mahakaleshwar',
  shirdi: 'shirdi',
  vaishno: 'vaishno-devi',
  jagannath: 'jagannath-puri',
};
const TEMPLE = require('../../assets/icons3d/temple.png');

/**
 * A temple's picture. Only a licensed photo of THAT temple is ever shown; until one exists we show
 * a neutral 3D temple, never another deity's murti, which a devotee would take for the temple's own.
 */
export function TempleArt({ templeId, style, iconSize = 0.55 }: { templeId: string; style?: StyleProp<ViewStyle>; iconSize?: number }) {
  const photo = GEN_DARSHAN[PHOTO_SLUG[templeId] ?? templeId] ?? templePhoto(templeId);
  if (photo) {
    return (
      <View style={[styles.box, style]}>
        <Image source={photo} style={StyleSheet.absoluteFill} contentFit="cover" />
      </View>
    );
  }
  return (
    <View style={[styles.box, style]}>
      <LinearGradient colors={['#3A1208', '#1A0805']} style={StyleSheet.absoluteFill} />
      <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>
        <Image source={TEMPLE} style={{ width: `${iconSize * 100}%`, aspectRatio: 1 }} contentFit="contain" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { overflow: 'hidden', backgroundColor: '#1A0805' },
});
