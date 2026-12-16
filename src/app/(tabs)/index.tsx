import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { DeityArt } from "@/components/Art";
import {
  formatDateKey,
  nextWeekdayKey,
  StreakBadge,
} from "@/components/blocks";
import { Icon, Row, Txt } from "@/components/ui";
import { DAY_DEITY, deityById } from "@/data/deities";
import { TEMPLES } from "@/data/media";
import { PUJAS } from "@/data/pujas";
import { DAILY_PRAYER } from "@/data/tracks";
import { ART } from "@/data/visuals";
import { WEEKDAY } from "@/lib/astro/names";
import { dateKey, weekdayOfKey } from "@/lib/astro/time";
import { formatINR } from "@/lib/i18n";
import { usePlayer } from "@/lib/player";
import { useApp } from "@/lib/store";
import { useFestivals } from "@/lib/usePanchang";
import { BRAND, C, R, shadow, TAB_CLEARANCE } from "@/theme";

const ICONS = {
  temple: require("../../../assets/icons3d/temple.png"),
  epuja: require("../../../assets/icons3d/epuja.png"),
  pandit: require("../../../assets/icons3d/pandit.png"),
  prarthana: require("../../../assets/icons3d/prarthana.png"),
  devta: require("../../../assets/icons3d/devta.png"),
  tyohar: require("../../../assets/icons3d/tyohar.png"),
  wallpaper: require("../../../assets/icons3d/wallpaper.png"),
  diya: require("../../../assets/icons3d/diya-lit.png"),
  thali: require("../../../assets/icons3d/thali.png"),
};
const CARD_AARTI = require("../../../assets/icons3d/card-aarti.png");
const CARD_SHIV = require("../../../assets/icons3d/card-epuja-shiv.png");

type GridItem = { hi: string; en: string; icon: number; to: string };
const GRID: GridItem[] = [
  { hi: "पूजा बुक करें", en: "Book puja", icon: ICONS.temple, to: "/puja" },
  { hi: "ई-पूजा", en: "E-puja", icon: ICONS.epuja, to: "/epuja" },
  {
    hi: "पंडित बुक करें",
    en: "Book pandit",
    icon: ICONS.pandit,
    to: "/pandit",
  },
  { hi: "प्रार्थना", en: "Prayers", icon: ICONS.prarthana, to: "/prayers" },
  { hi: "देवता", en: "Deities", icon: ICONS.devta, to: "/deities" },
  { hi: "त्योहार", en: "Festivals", icon: ICONS.tyohar, to: "/festivals" },
  { hi: "वॉलपेपर", en: "Wallpapers", icon: ICONS.wallpaper, to: "/wallpapers" },
];

/** Gold "-•- title -•-" heading used between sections. */
function Ornament({ title, sub }: { title: string; sub?: string }) {
  return (
    <View style={{ alignItems: "center", marginTop: 28, marginBottom: 14 }}>
      <Row gap={8} style={{ alignItems: "center" }}>
        <View style={styles.ornLine} />
        <View style={styles.ornDot} />
        <Txt size={20} weight="bold" color={C.primaryDeep}>
          {title}
        </Txt>
        <View style={styles.ornDot} />
        <View style={styles.ornLine} />
      </Row>
      {sub ? (
        <Txt size={13} color={C.inkSoft}>
          {sub}
        </Txt>
      ) : null}
    </View>
  );
}

export default function Bhakti() {
  const insets = useSafeAreaInsets();
  const { lang, city } = useApp();
  const p = usePlayer();
  const hi = lang === "hi";
  const key = dateKey(new Date(), city.tz);
  const weekday = weekdayOfKey(key);
  const prayer = DAILY_PRAYER[weekday];
  const deity = deityById(DAY_DEITY[weekday])!;
  const festivals = useFestivals(city, key, 75);
  const majors = festivals.filter((f) => f.kind === "major").slice(0, 6);
  const todayPujas = [...PUJAS].sort(
    (a, b) => ((a.weekday - weekday + 7) % 7) - ((b.weekday - weekday + 7) % 7),
  );

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: TAB_CLEARANCE }}
        showsVerticalScrollIndicator={false}
      >
        <LinearGradient
          colors={[C.primaryDeep, C.primary, "#A8323C"]}
          style={[styles.hero, { paddingTop: insets.top + 10 }]}
        >
          {/* top bar */}
          <Row
            style={{ justifyContent: "space-between", alignItems: "center" }}
          >
            <Pressable
              onPress={() => router.push("/city")}
              accessibilityRole="button"
            >
              <Row gap={6} style={{ alignItems: "center" }}>
                <Image source={ICONS.diya} style={{ width: 26, height: 26 }} />
                <Txt size={22} weight="display" color="#fff">
                  {BRAND.name[lang]}
                </Txt>
              </Row>
              <Row
                gap={2}
                style={{ alignItems: "center", marginLeft: 32, marginTop: -4 }}
              >
                <Txt size={13} color="#FFE7B0">
                  {city.name[lang]}
                </Txt>
                <Icon name="chevron-down" size={14} color="#FFE7B0" />
              </Row>
            </Pressable>
            <Row gap={10} style={{ alignItems: "center" }}>
              <StreakBadge onPress={() => router.push("/profile")} />
              <Pressable
                onPress={() => router.push("/profile")}
                style={styles.avatar}
                accessibilityLabel={hi ? "प्रोफ़ाइल" : "Profile"}
              >
                <Icon name="person" size={20} color={C.primary} />
              </Pressable>
            </Row>
          </Row>

          <Txt
            size={26}
            weight="bold"
            color="#fff"
            center
            style={{ marginTop: 18 }}
          >
            {hi ? "भक्ति" : "Bhakti"}
          </Txt>
          <Txt size={14} color="#FFE7B0" center>
            {hi
              ? "अपने तरीके से पूजा करें — घर पर या मंदिर में"
              : "Worship your way, at home or at a temple"}
          </Txt>

          {/* the two hero cards */}
          <Row gap={12} style={{ marginTop: 16, alignItems: "stretch" }}>
            <Pressable
              style={styles.heroCard}
              onPress={() => {
                p.play(prayer.trackIds, 0, prayer.title);
                router.push("/player");
              }}
            >
              <View style={styles.tag}>
                <Txt size={12} color="#fff">
                  {hi ? "दैनिक प्रार्थना" : "Daily prayer"}
                </Txt>
              </View>
              <Txt
                size={16}
                weight="bold"
                color="#fff"
                style={{ marginTop: 6 }}
                numberOfLines={2}
              >
                {prayer.title[lang]}
              </Txt>
              <DeityArt
                deityId={deity.id}
                size={92}
                radius={46}
                style={styles.heroArt}
              />
              <View style={styles.cornerBtn}>
                <Icon name="arrow-forward" size={16} color={C.saffron} />
              </View>
            </Pressable>
            <Pressable
              style={styles.heroCard}
              onPress={() => router.push(`/epuja/${deity.id}`)}
            >
              <View style={styles.tag}>
                <Txt size={12} color="#fff">
                  {hi ? "आज की ई-पूजा" : "Today's e-puja"}
                </Txt>
              </View>
              <Txt
                size={16}
                weight="bold"
                color="#fff"
                style={{ marginTop: 6 }}
              >
                {hi ? "आज की ई-पूजा करें" : "Do today's e-puja"}
              </Txt>
              <Txt size={12} color="rgba(255,255,255,0.8)">
                {deity.name[lang]} · {hi ? "अर्चना" : "archana"}
              </Txt>
              <Image
                source={ICONS.thali}
                style={styles.heroThali}
                contentFit="contain"
              />
              <View style={styles.cornerBtn}>
                <Icon name="arrow-forward" size={16} color={C.saffron} />
              </View>
            </Pressable>
          </Row>
        </LinearGradient>

        <View style={{ paddingHorizontal: 16 }}>
          {/* icon grid */}
          <View style={[styles.grid, shadow]}>
            {GRID.map((g) => (
              <Pressable
                key={g.to}
                style={styles.gridItem}
                onPress={() => router.push(g.to as never)}
                accessibilityRole="button"
              >
                <Image
                  source={g.icon}
                  style={styles.gridIcon}
                  contentFit="contain"
                />
                <Txt size={13} weight="medium" center numberOfLines={1}>
                  {hi ? g.hi : g.en}
                </Txt>
              </Pressable>
            ))}
          </View>

          {/* weekday vrat banner */}
          <Pressable
            onPress={() => router.push("/festivals")}
            style={[styles.vrat, shadow]}
          >
            <LinearGradient
              colors={["#FFE6A8", "#FFF4D6"]}
              style={styles.vratTop}
            >
              <Image source={ICONS.diya} style={{ width: 44, height: 44 }} />
              <View style={{ alignItems: "center" }}>
                <Txt size={12} color={C.goldDeep}>
                  {hi ? "साप्ताहिक" : "Weekly"}
                </Txt>
                <Txt size={24} weight="display" color={C.primary}>
                  {WEEKDAY[weekday][lang]} {hi ? "व्रत" : "vrat"}
                </Txt>
              </View>
              <Image
                source={ICONS.diya}
                style={{ width: 44, height: 44, transform: [{ scaleX: -1 }] }}
              />
            </LinearGradient>
            <Image
              source={CARD_AARTI}
              style={{ width: "100%", height: 150 }}
              contentFit="cover"
            />
            <View style={styles.vratFoot}>
              <Txt size={14} color={C.ink} style={{ flex: 1 }}>
                {hi
                  ? `${deity.name.hi} की कथा, विधि, आरती और नियम`
                  : `${deity.name.en}: katha, vidhi, aarti and rules`}
              </Txt>
              <View style={styles.orangeBtn}>
                <Icon name="arrow-forward" size={16} color="#fff" />
              </View>
            </View>
          </Pressable>

          {/* today's pujas */}
          <Ornament
            title={hi ? "आज की पूजाएँ" : "Today's pujas"}
            sub={
              hi
                ? "मंदिरों में आपके नाम से होने वाली विशेष पूजाएँ"
                : "Special pujas performed in your name"
            }
          />
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 14, paddingHorizontal: 16 }}
        >
          {todayPujas.map((pj, i) => {
            const d = deityById(pj.deityId);
            return (
              <Pressable
                key={pj.id}
                onPress={() => router.push(`/puja/${pj.id}`)}
                style={[styles.pujaCard, shadow]}
              >
                <DeityArt
                  deityId={pj.deityId}
                  width={240}
                  height={150}
                  radius={0}
                  variant={i + 1}
                />
                {pj.weekday === weekday ? (
                  <View style={styles.todayTag}>
                    <Txt size={11} weight="bold" color="#fff">
                      {hi ? "आज" : "Today"}
                    </Txt>
                  </View>
                ) : null}
                <View style={{ padding: 12, gap: 2 }}>
                  <Txt size={12} color={C.inkSoft}>
                    {d?.name[lang]} {hi ? "के लिए पूजा" : "puja"}
                  </Txt>
                  <Txt size={16} weight="bold" color={C.ink} numberOfLines={1}>
                    {pj.title[lang]}
                  </Txt>
                  <Row
                    style={{
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginTop: 6,
                    }}
                  >
                    <Txt size={15} weight="bold" color={C.ink}>
                      {formatINR(pj.packages[0].price)}{" "}
                      <Txt size={12} color={C.inkSoft}>
                        {hi ? "से आगे" : "onwards"}
                      </Txt>
                    </Txt>
                    <View style={styles.orangeBtn}>
                      <Icon name="arrow-forward" size={16} color="#fff" />
                    </View>
                  </Row>
                </View>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* festival pujas */}
        <View style={{ paddingHorizontal: 16 }}>
          <Ornament
            title={
              hi ? "आने वाले त्योहारों की पूजाएँ" : "Pujas for coming festivals"
            }
            sub={
              hi ? "आपके नाम से की जाने वाली पूजाएँ" : "Performed in your name"
            }
          />
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 14, paddingHorizontal: 16 }}
        >
          {majors
            .filter((f) => PUJAS.some((x) => x.deityId === f.deityId))
            .slice(0, 4)
            .map((f, i) => {
              const pj = PUJAS.find((x) => x.deityId === f.deityId)!;
              return (
                <Pressable
                  key={f.id + f.dateKey}
                  onPress={() => router.push(`/puja/${pj.id}`)}
                  style={[styles.pujaCard, shadow]}
                >
                  {f.deityId ? (
                    <DeityArt
                      deityId={f.deityId}
                      width={240}
                      height={150}
                      radius={0}
                      variant={i + 2}
                    />
                  ) : (
                    <Image
                      source={i % 2 ? CARD_SHIV : CARD_AARTI}
                      style={{ width: 240, height: 150 }}
                      contentFit="cover"
                    />
                  )}
                  <View style={styles.dateTag}>
                    <Txt size={12} weight="bold" color={C.primaryDeep}>
                      {formatDateKey(f.dateKey, lang, false)}
                    </Txt>
                  </View>
                  <View style={{ padding: 12, gap: 2 }}>
                    <Txt size={12} color={C.inkSoft}>
                      {f.name[lang]} {hi ? "के लिए पूजा" : "puja"}
                    </Txt>
                    <Txt size={16} weight="bold" numberOfLines={1}>
                      {pj.title[lang]}
                    </Txt>
                    <Row
                      style={{
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginTop: 6,
                      }}
                    >
                      <Txt size={15} weight="bold">
                        {formatINR(pj.packages[0].price)}{" "}
                        <Txt size={12} color={C.inkSoft}>
                          {hi ? "से आगे" : "onwards"}
                        </Txt>
                      </Txt>
                      <View style={styles.orangeBtn}>
                        <Icon name="arrow-forward" size={16} color="#fff" />
                      </View>
                    </Row>
                  </View>
                </Pressable>
              );
            })}
        </ScrollView>

        <View style={{ paddingHorizontal: 16 }}>
          {/* festival calendar */}
          <Ornament
            title={hi ? "आने वाले त्योहार" : "Coming festivals"}
            sub={
              hi
                ? "पूजा बुक करें या घर पर मनाएँ"
                : "Book a puja or celebrate at home"
            }
          />
          <View style={[styles.calendar, shadow]}>
            {majors.slice(0, 4).map((f) => (
              <Pressable
                key={f.id + f.dateKey}
                onPress={() => router.push("/festivals")}
                accessibilityRole="button"
              >
                <Row gap={12} style={styles.calRow}>
                  <View style={styles.calDate}>
                    <Txt size={18} weight="bold" color={C.primary}>
                      {Number(f.dateKey.slice(8, 10))}
                    </Txt>
                    <Txt size={11} color={C.inkSoft}>
                      {formatDateKey(f.dateKey, lang, false)
                        .split(" ")
                        .slice(1)
                        .join(" ")}
                    </Txt>
                  </View>
                  {f.deityId ? (
                    <DeityArt deityId={f.deityId} size={44} radius={12} />
                  ) : (
                    <Image
                      source={ICONS.diya}
                      style={{ width: 44, height: 44 }}
                    />
                  )}
                  <Txt
                    size={16}
                    weight="medium"
                    style={{ flex: 1 }}
                    numberOfLines={1}
                  >
                    {f.name[lang]}
                  </Txt>
                  <Icon name="chevron-forward" size={18} color={C.inkFaint} />
                </Row>
              </Pressable>
            ))}
            <Pressable
              onPress={() => router.push("/festivals")}
              style={[
                styles.orangePill,
                { alignSelf: "center", marginTop: 12 },
              ]}
            >
              <Txt size={15} weight="bold" color="#fff">
                {hi ? "पूरा कैलेंडर →" : "Full calendar →"}
              </Txt>
            </Pressable>
          </View>

          {/* live darshan (ours, beyond the reference) */}
          <Ornament
            title={hi ? "लाइव दर्शन" : "Live darshan"}
            sub={hi ? "मंदिरों से सीधा प्रसारण" : "Streams from temples"}
          />
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 14, paddingHorizontal: 16 }}
        >
          {TEMPLES.slice(0, 6).map((tm, i) => (
            <Pressable
              key={tm.id}
              onPress={() => router.push(`/darshan/${tm.id}`)}
              style={{ width: 200 }}
            >
              <View>
                <DeityArt
                  deityId={tm.deityId}
                  width={200}
                  height={130}
                  radius={16}
                  glyph={false}
                  variant={i}
                />
                <View style={styles.live}>
                  <View style={styles.liveDot} />
                  <Txt size={11} weight="bold" color="#fff">
                    LIVE
                  </Txt>
                </View>
              </View>
              <Txt
                size={14}
                weight="bold"
                numberOfLines={1}
                style={{ marginTop: 6 }}
              >
                {tm.name[lang]}
              </Txt>
              <Txt size={12} color={C.inkSoft} numberOfLines={1}>
                {tm.place[lang]}
              </Txt>
            </Pressable>
          ))}
        </ScrollView>

        <View style={{ paddingHorizontal: 16 }}>
          <Ornament title={hi ? "मन की शांति" : "Peace of mind"} />
          <Row gap={12}>
            {[
              {
                hi: "ध्यान",
                en: "Meditation",
                to: "/meditation",
                art: ART.krishnaYashoda,
              },
              {
                hi: "जाप माला",
                en: "Japa mala",
                to: "/japa",
                art: ART.ganeshaRiddhiSiddhi,
              },
              {
                hi: "मंत्र सीखें",
                en: "Learn mantras",
                to: "/learn",
                art: ART.shivaGanga,
              },
            ].map((x) => (
              <Pressable
                key={x.to}
                onPress={() => router.push(x.to as never)}
                style={{ flex: 1 }}
              >
                <Image
                  source={x.art}
                  style={styles.calmImg}
                  contentFit="cover"
                  contentPosition="top"
                />
                <Txt size={14} weight="bold" center style={{ marginTop: 6 }}>
                  {hi ? x.hi : x.en}
                </Txt>
              </Pressable>
            ))}
          </Row>
          <Txt size={12} color={C.inkFaint} center style={{ marginTop: 24 }}>
            {hi ? "अगली पूजा: " : "Next puja: "}
            {formatDateKey(nextWeekdayKey(key, todayPujas[0].weekday), lang)}
          </Txt>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    paddingHorizontal: 16,
    paddingBottom: 64,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#FFF4E2",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#FFE7B0",
  },
  heroCard: {
    flex: 1,
    minHeight: 190,
    borderRadius: R.lg,
    padding: 12,
    backgroundColor: "rgba(0,0,0,0.22)",
    borderWidth: 1,
    borderColor: "rgba(255,231,176,0.35)",
    overflow: "hidden",
  },
  heroArt: {
    position: "absolute",
    right: 10,
    bottom: 10,
    borderWidth: 2,
    borderColor: "rgba(255,231,176,0.7)",
  },
  heroThali: {
    position: "absolute",
    right: -4,
    bottom: 2,
    width: 112,
    height: 112,
  },
  tag: {
    alignSelf: "flex-start",
    backgroundColor: "rgba(255,255,255,0.18)",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  cornerBtn: {
    position: "absolute",
    left: 10,
    bottom: 10,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  grid: {
    marginTop: -44,
    backgroundColor: C.card,
    borderRadius: R.lg,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: C.line,
  },
  gridItem: { width: "25%", alignItems: "center", paddingVertical: 8, gap: 4 },
  gridIcon: { width: 58, height: 58 },
  vrat: {
    marginTop: 22,
    borderRadius: R.lg,
    overflow: "hidden",
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.line,
  },
  vratTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  vratFoot: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    gap: 10,
  },
  ornLine: { width: 22, height: 1.5, backgroundColor: C.gold },
  ornDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: C.gold },
  pujaCard: {
    width: 240,
    backgroundColor: C.card,
    borderRadius: R.md,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: C.line,
  },
  todayTag: {
    position: "absolute",
    left: 8,
    top: 8,
    backgroundColor: C.saffron,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  dateTag: {
    position: "absolute",
    left: 8,
    top: 8,
    backgroundColor: "#FFF4D6",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  orangeBtn: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: C.saffron,
    alignItems: "center",
    justifyContent: "center",
  },
  orangePill: {
    backgroundColor: C.saffron,
    paddingHorizontal: 22,
    paddingVertical: 10,
    borderRadius: R.pill,
  },
  calendar: {
    backgroundColor: C.card,
    borderRadius: R.lg,
    padding: 12,
    borderWidth: 1,
    borderColor: C.line,
  },
  calRow: {
    alignItems: "center",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: C.line,
  },
  calDate: { width: 52, alignItems: "center" },
  live: {
    position: "absolute",
    left: 8,
    top: 8,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(0,0,0,0.55)",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  liveDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: "#FF3B30" },
  calmImg: { width: "100%", aspectRatio: 0.8, borderRadius: R.md },
});
