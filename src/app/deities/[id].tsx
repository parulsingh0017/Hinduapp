import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";

import { DeityArt } from "@/components/Art";
import { nextWeekdayKey, PujaCard, TrackCard } from "@/components/blocks";
import { Button, Card, FavButton, Row, Screen, Txt } from "@/components/ui";
import { deityById } from "@/data/deities";
import { deityImages } from "@/data/visuals";
import { PUJAS } from "@/data/pujas";
import { TRACKS } from "@/data/tracks";
import { WEEKDAY } from "@/lib/astro/names";
import { dateKey } from "@/lib/astro/time";
import { useApp } from "@/lib/store";
import { useFestivals } from "@/lib/usePanchang";
import { C, F } from "@/theme";

export default function DeityScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { lang, t, city } = useApp();
  const d = deityById(id);
  const key = dateKey(new Date(), city.tz);
  const fests = useFestivals(city, key, 365)
    .filter((f) => f.deityId === id && f.kind === "major")
    .slice(0, 3);
  const [tab, setTab] = useState<"prayers" | "festivals" | "puja">("prayers");
  if (!d) return <Screen title="—">{null}</Screen>;
  const tracks = TRACKS.filter((x) => x.deityId === d.id);
  const pujas = PUJAS.filter((p) => p.deityId === d.id);

  return (
    <Screen title={d.name[lang]} right={<FavButton id={`deity:${d.id}`} />}>
      <DeityArt
        deityId={d.id}
        width={1000}
        height={420}
        radius={24}
        style={{ width: "100%" }}
      />
      {deityImages(d.id).length || d.id === "shiva" ? (
        <Row style={{ marginTop: 16 }}>
          <Button
            title={t("doEpuja")}
            icon="flower-outline"
            onPress={() => router.push(`/epuja/${d.id}`)}
            style={{ flex: 1 }}
          />
          <Button
            title={t("wallpapers")}
            variant="outline"
            icon="images-outline"
            onPress={() => router.push(`/wallpapers/${d.id}-0`)}
            style={{ flex: 1 }}
          />
        </Row>
      ) : (
        <Txt size={13} color={C.inkSoft} style={{ marginTop: 12 }}>
          {lang === "hi"
            ? "इनका चित्र जल्द आ रहा है; तब ई-पूजा और वॉलपेपर भी मिलेंगे।"
            : "Their picture is coming soon, with e-puja and wallpapers."}
        </Txt>
      )}

      <Card style={{ marginTop: 16 }}>
        <Txt size={13} color={C.inkSoft}>
          {t("alsoKnownAs")}
        </Txt>
        <Txt size={15} weight="medium">
          {d.altNames[lang]}
        </Txt>
        <Txt size={15} style={{ marginTop: 12 }}>
          {d.about[lang]}
        </Txt>
        <View
          style={{
            marginTop: 12,
            padding: 12,
            borderRadius: 12,
            backgroundColor: C.goldSoft,
          }}
        >
          <Txt size={13} color={C.goldDeep}>
            {t("mantra")}
          </Txt>
          <Txt
            size={20}
            color={C.primaryDeep}
            style={{ fontFamily: F.display }}
          >
            {d.mantra}
          </Txt>
        </View>
        {d.day !== undefined ? (
          <Txt size={14} color={C.inkSoft} style={{ marginTop: 10 }}>
            {t("dedicatedDay")}: {WEEKDAY[d.day][lang]}
          </Txt>
        ) : null}
      </Card>

      <Row
        style={{
          marginTop: 20,
          borderBottomWidth: 1,
          borderBottomColor: C.line,
        }}
      >
        {(
          [
            ["prayers", t("prayers")],
            ["festivals", t("festivals")],
            ["puja", lang === "hi" ? "पूजा" : "Puja"],
          ] as const
        ).map(([k, label]) => (
          <Pressable
            key={k}
            onPress={() => setTab(k)}
            style={{
              flex: 1,
              alignItems: "center",
              paddingVertical: 10,
              borderBottomWidth: 2.5,
              borderBottomColor: tab === k ? C.saffron : "transparent",
            }}
          >
            <Txt
              size={15}
              weight={tab === k ? "bold" : "medium"}
              color={tab === k ? C.saffron : C.inkSoft}
            >
              {label}
            </Txt>
          </Pressable>
        ))}
      </Row>

      {tab === "prayers" &&
        (tracks.length ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 14, paddingTop: 14 }}
          >
            {tracks.map((x) => (
              <TrackCard key={x.id} track={x} queue={tracks.map((y) => y.id)} />
            ))}
          </ScrollView>
        ) : (
          <Txt size={14} color={C.inkSoft} style={{ marginTop: 14 }}>
            {lang === "hi" ? "जल्द ही।" : "Coming soon."}
          </Txt>
        ))}

      {tab === "festivals" && (
        <Card style={{ marginTop: 14 }}>
          {fests.length ? (
            fests.map((f) => (
              <Row
                key={f.id}
                style={{ justifyContent: "space-between", paddingVertical: 6 }}
              >
                <Txt size={15} weight="bold">
                  {f.name[lang]}
                </Txt>
                <Txt size={14} color={C.inkSoft}>
                  {f.dateKey.split("-").reverse().join(".")}
                </Txt>
              </Row>
            ))
          ) : (
            <Txt size={14} color={C.inkSoft}>
              {lang === "hi"
                ? "अगले वर्ष में कोई बड़ा पर्व नहीं।"
                : "No major festival in the next year."}
            </Txt>
          )}
        </Card>
      )}

      {tab === "puja" && (
        <View style={{ gap: 14, marginTop: 14 }}>
          {pujas.length ? (
            pujas.map((p) => (
              <PujaCard
                key={p.id}
                puja={p}
                nextKey={nextWeekdayKey(key, p.weekday)}
              />
            ))
          ) : (
            <Button
              title={t("bookPuja")}
              variant="outline"
              onPress={() => router.push("/puja")}
            />
          )}
        </View>
      )}
    </Screen>
  );
}
