import { Image } from 'expo-image';
import { View } from 'react-native';

import { Card, Row, Screen, Txt } from '@/components/ui';
import { PHOTOS } from '@/data/photos';
import { deityById } from '@/data/deities';
import { openExternal } from '@/lib/open';
import { useApp } from '@/lib/store';
import { C } from '@/theme';

/** Credits the free licences ask for: every photo's title, author, licence and source. */
export default function Credits() {
  const { lang } = useApp();
  const hi = lang === 'hi';
  return (
    <Screen title={hi ? 'चित्र सौजन्य' : 'Image credits'} subtitle={hi ? 'इन फ़ोटोग्राफ़रों का आभार' : 'With thanks to these photographers'}>
      <View style={{ gap: 12 }}>
        {PHOTOS.map((p) => (
          <Card key={p.id} onPress={() => openExternal(p.credit.url)}>
            <Row gap={12} style={{ alignItems: 'center' }}>
              <Image source={p.src} style={{ width: 56, height: 72, borderRadius: 8 }} contentFit="cover" />
              <View style={{ flex: 1 }}>
                <Txt size={15} weight="bold" numberOfLines={2}>
                  {p.credit.title}
                </Txt>
                <Txt size={13} color={C.inkSoft}>
                  {p.credit.creator} · {p.credit.license}
                </Txt>
                <Txt size={12} color={C.inkFaint}>
                  {deityById(p.deityId)?.name[lang]} · {p.credit.url.includes('wikimedia') ? 'Wikimedia Commons' : 'Flickr'}
                </Txt>
              </View>
            </Row>
          </Card>
        ))}
        <Txt size={13} color={C.inkSoft} style={{ marginTop: 8 }}>
          {hi
            ? 'पुराने चित्र राजा रवि वर्मा और उनके समय के चित्रकारों के हैं, जो पब्लिक डोमेन में हैं। 3D चित्र इसी ऐप के लिए बनाए गए हैं।'
            : 'The older paintings are by Raja Ravi Varma and his contemporaries and are in the public domain. The 3D images were made for this app.'}
        </Txt>
      </View>
    </Screen>
  );
}
