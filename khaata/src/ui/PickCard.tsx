import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { placeKey } from '../engine/learn';
import type { RejectReason } from '../engine/picks';
import type { Mode, Pick } from '../engine/types';
import { useFood } from '../store/food';
import { Btn, Card, Chip, Chips, Line, T } from './kit';
import { openMaps, openSwiggy, openZomato } from './links';
import { Thali } from './Thali';

const WHY: { v: RejectReason | 'full'; label: string; mode?: Mode; need?: 'km' | 'price' }[] = [
  { v: 'not_in_mood', label: 'Not in the mood' }, { v: 'too_far', label: 'Too far', need: 'km' }, { v: 'too_pricey', label: 'Too pricey', mode: 'dine_in', need: 'price' },
  { v: 'been_there', label: 'Been there', mode: 'dine_in' }, { v: 'full', label: 'Full or closed', mode: 'dine_in' }, { v: 'other', label: 'Just not this' },
];
const CONFIDENCE = { high: null, medium: 'Going on one or two ratings', low: 'Low confidence' } as const;

export function PickCard({ pick, mode, lead, onReject }: { pick: Pick; mode: Mode; lead?: boolean; onReject: (r: RejectReason | 'full') => void }) {
  const { state, now, toggleSaved, setPending } = useFood();
  const [open, setOpen] = useState<'none' | 'why' | 'order'>('none');
  const city = state.prefs.home?.label ?? null;
  const saved = state.saved.some((s) => placeKey(s.place.name) === placeKey(pick.restaurant));
  const acted = () => setPending({ restaurant: pick.restaurant, dish: pick.dish, mode, date: now.date });
  const sure = CONFIDENCE[pick.confidence];

  return (
    <Card style={lead ? { padding: 20, gap: 16 } : undefined}>
      <Pressable accessibilityRole="button" accessibilityHint="Opens everything you know about this place" onPress={() => router.push({ pathname: '/place/[key]', params: { key: placeKey(pick.restaurant) } })} style={{ gap: lead ? 16 : 12 }}>
        {lead ? <View style={{ alignItems: 'center' }}><Thali flavour={pick.flavour} size={184} /></View> : null}
        <View style={{ flexDirection: 'row', gap: 16, alignItems: 'center' }}>
          <View style={{ flex: 1, gap: 4 }}>
            <T s="small" w="medium" c={pick.slot === 'stretch' ? 'accent' : 'mute'}>{pick.slotLabel}</T>
            <T s={lead ? 'title' : 'head'} w="semi">{pick.title}</T>
            {pick.subtitle ? <T s="small" c="soft">{pick.subtitle}</T> : null}
          </View>
          {lead ? null : <Thali flavour={pick.flavour} size={72} />}
        </View>
        <T>{pick.reason.text}</T>
        {sure && pick.reason.factor !== 'guess' ? <T s="small" c="mute">{sure}</T> : null}
      </Pressable>

      {open === 'why' ? (
        <View style={{ gap: 12 }}>
          <Line />
          <T w="medium">Why not?</T>
          <Chips>
            {WHY.filter((w) => (!w.mode || w.mode === mode) && !(w.need === 'km' && pick.km == null) && !(w.need === 'price' && pick.priceForTwo == null) && !(w.v === 'full' && pick.place?.lat == null)).map((w) => (
              <Chip key={w.v} label={w.label} onPress={() => { setOpen('none'); onReject(w.v); }} />
            ))}
            <Chip label="Cancel" onPress={() => setOpen('none')} />
          </Chips>
        </View>
      ) : open === 'order' ? (
        <View style={{ gap: 12 }}>
          <Line />
          <T s="small" c="soft">Check there that it is open and delivers to you</T>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Btn style={{ flex: 1 }} label="Swiggy" icon="external-link" onPress={() => { acted(); openSwiggy(pick.restaurant); }} />
            <Btn style={{ flex: 1 }} label="Zomato" icon="external-link" onPress={() => { acted(); openZomato(pick.restaurant, city); }} />
          </View>
        </View>
      ) : (
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Btn
            style={{ flex: 1 }} kind={lead ? 'primary' : 'secondary'} label={mode === 'dine_in' ? 'Go here' : 'Order this'} icon={mode === 'dine_in' ? 'navigation' : 'shopping-bag'}
            onPress={() => { if (mode === 'dine_in') { acted(); openMaps(pick.place ?? { name: pick.restaurant, area: null, lat: null, lng: null }, city); } else setOpen('order'); }} />
          {mode === 'dine_in' && pick.place && pick.place.source !== 'user' ? (
            <Btn label={saved ? 'Saved' : 'Save'} icon={saved ? 'check' : 'bookmark'} onPress={() => toggleSaved(pick.place!)} />
          ) : null}
          <Btn kind="quiet" label="Not this" onPress={() => setOpen('why')} />
        </View>
      )}
    </Card>
  );
}
