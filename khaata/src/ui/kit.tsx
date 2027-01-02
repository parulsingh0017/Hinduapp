import Feather from '@expo/vector-icons/Feather';
import { router } from 'expo-router';
import type { ComponentProps, ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View, type TextInputProps, type TextProps, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NeverReason, VerdictValue } from '../engine/types';
import { font, radius, useTheme } from './theme';

export type IconName = ComponentProps<typeof Feather>['name'];
export const Icon = ({ name, color, size = 18 }: { name: IconName; color: string; size?: number }) => <Feather aria-hidden importantForAccessibility="no" name={name} size={size} color={color} />;

const SIZES = { display: [30, 34], title: [22, 28], head: [18, 24], body: [16, 23], small: [14, 20], tiny: [12, 16] } as const;
type TProps = TextProps & { s?: keyof typeof SIZES; w?: keyof typeof font; c?: 'text' | 'soft' | 'mute' | 'accent' | 'onAccent' | 'bad' };
export function T({ s = 'body', w = 'regular', c = 'text', style, ...p }: TProps) {
  const t = useTheme();
  return <Text maxFontSizeMultiplier={1.5} {...p} style={[{ fontFamily: font[w], fontSize: SIZES[s][0], lineHeight: SIZES[s][1], color: t[c] }, style]} />;
}

export function Btn({ label, onPress, kind = 'secondary', icon, disabled, style, small }: { label: string; onPress: () => void; kind?: 'primary' | 'secondary' | 'quiet' | 'danger'; icon?: IconName; disabled?: boolean; style?: ViewStyle; small?: boolean }) {
  const t = useTheme();
  const c = kind === 'primary' ? 'onAccent' : kind === 'danger' ? 'bad' : kind === 'quiet' ? 'soft' : 'text';
  return (
    <Pressable
      accessibilityRole="button" accessibilityState={{ disabled: !!disabled }} disabled={disabled} onPress={onPress} hitSlop={small ? 4 : 0}
      style={({ pressed }) => [styles.btn, { minHeight: small ? 40 : 48, paddingHorizontal: kind === 'quiet' ? 8 : 16, backgroundColor: kind === 'primary' ? t.accent : kind === 'quiet' ? 'transparent' : t.raised, opacity: disabled ? 0.45 : pressed ? 0.75 : 1 }, style]}>
      {icon ? <Icon name={icon} color={t[c]} /> : null}
      <T w="medium" c={c} style={{ textAlign: 'center', flexShrink: 1 }}>{label}</T>
    </Pressable>
  );
}

export function Chip({ label, on, onPress, icon }: { label: string; on?: boolean; onPress: () => void; icon?: IconName }) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="button" accessibilityState={{ selected: !!on }} onPress={onPress} hitSlop={4}
      style={({ pressed }) => [styles.chip, { backgroundColor: on ? t.text : t.card, borderColor: on ? t.text : t.line, opacity: pressed ? 0.75 : 1 }]}>
      {icon ? <Icon name={icon} size={16} color={on ? t.bg : t.soft} /> : null}
      <T s="small" w="medium" style={{ color: on ? t.bg : t.text }}>{label}</T>
    </Pressable>
  );
}
export function RoundBtn({ icon, label, onPress, big, accent, on, disabled, tone, size }: { icon: IconName; label: string; onPress: () => void; big?: boolean; accent?: boolean; on?: boolean; disabled?: boolean; /** Colours the icon only. */ tone?: 'bad' | 'star' | 'accent'; size?: number }) {
  const t = useTheme();
  const d = size ?? (big ? 64 : 48);
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled: !!disabled }} disabled={disabled} onPress={onPress}
      style={({ pressed }) => ({ width: d, height: d, borderRadius: d / 2, alignItems: 'center', justifyContent: 'center', backgroundColor: accent ? t.accent : on ? t.text : big ? t.card : t.raised, borderWidth: big && !accent ? 1 : 0, borderColor: t.line, opacity: disabled ? 0.35 : pressed ? 0.75 : 1 })}>
      <Icon name={icon} size={big ? 26 : 20} color={accent ? t.onAccent : on ? t.bg : tone ? t[tone] : t.text} />
    </Pressable>
  );
}
export const BackBtn = ({ to = '/' }: { to?: '/' | '/khaata' }) => <RoundBtn icon="arrow-left" label="Back" onPress={() => (router.canGoBack() ? router.back() : router.replace(to))} />;
export const Chips = ({ children }: { children: ReactNode }) => <View style={styles.chips}>{children}</View>;

export function Segment<V extends string>({ options, value, onChange, big }: { options: { v: V; label: string }[]; value: V; onChange: (v: V) => void; big?: boolean }) {
  const t = useTheme();
  return (
    <View accessibilityRole="tablist" style={[styles.segment, { backgroundColor: t.raised }]}>
      {options.map((o) => (
        <Pressable
          key={o.v} accessibilityRole="tab" accessibilityState={{ selected: o.v === value }} onPress={() => onChange(o.v)}
          style={[styles.segItem, { minHeight: big ? 48 : 40, backgroundColor: o.v === value ? t.card : 'transparent' }]}>
          <T s={big ? 'head' : 'small'} w="medium" c={o.v === value ? 'text' : 'soft'} style={{ textAlign: 'center' }}>{o.label}</T>
        </Pressable>
      ))}
    </View>
  );
}

export const Card = ({ children, style }: { children: ReactNode; style?: ViewStyle }) => {
  const t = useTheme();
  return <View style={[styles.card, { backgroundColor: t.card, borderColor: t.line }, style]}>{children}</View>;
};
export const Line = () => <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: useTheme().line }} />;

export function Field(p: TextInputProps & { label: string; hideLabel?: boolean }) {
  const t = useTheme();
  return (
    <View style={{ gap: 4 }}>
      {p.hideLabel ? null : <T s="small" c="soft">{p.label}</T>}
      <TextInput
        accessibilityLabel={p.label} placeholderTextColor={t.mute} maxFontSizeMultiplier={1.5} {...p}
        style={[{ minHeight: 48, borderRadius: radius.control, borderWidth: 1, borderColor: t.line, backgroundColor: t.card, color: t.text, paddingHorizontal: 12, paddingVertical: 10, fontFamily: font.regular, fontSize: 16 }, p.style]}
      />
    </View>
  );
}

export function Screen({ children, tabs, footer, fixed, over }: { children: ReactNode; tabs?: boolean; footer?: ReactNode; /** No scrolling, so a card can own every swipe. */ fixed?: boolean; /** Sits on a photo, so it has no background of its own. */ over?: boolean }) {
  const t = useTheme();
  const i = useSafeAreaInsets();
  if (fixed || over)
    return (
      <View style={{ flex: 1, backgroundColor: over ? 'transparent' : t.bg }}>
        <View style={[styles.page, { flex: 1, gap: 12, paddingTop: i.top + 12, paddingBottom: tabs ? 12 : i.bottom + 12 }]}>{children}</View>
      </View>
    );
  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[styles.page, { paddingTop: i.top + 16, paddingBottom: tabs || footer ? 32 : i.bottom + 32 }]}>{children}</ScrollView>
      {footer ? <View style={[styles.footer, { paddingBottom: i.bottom + 12, backgroundColor: t.bg, borderColor: t.line }]}>{footer}</View> : null}
    </View>
  );
}

export const VERDICTS: { v: VerdictValue; dine: string; dish: string; icon: IconName }[] = [
  { v: 'loved', dine: 'Loved it', dish: 'Again', icon: 'heart' },
  { v: 'fine', dine: 'Fine', dish: 'Fine', icon: 'minus' },
  { v: 'never_again', dine: 'Never again', dish: 'Never again', icon: 'x' },
];
export const verdictWord = (v: VerdictValue, dish = false) => VERDICTS.find((x) => x.v === v)![dish ? 'dish' : 'dine'];
export const REASONS: { v: NeverReason; label: string; only?: 'delivery' | 'dine_in' }[] = [
  { v: 'taste', label: 'Taste' }, { v: 'arrived_badly', label: 'Arrived badly', only: 'delivery' }, { v: 'late', label: 'Late', only: 'delivery' },
  { v: 'wrong_item', label: 'Wrong item', only: 'delivery' }, { v: 'overpriced', label: 'Overpriced' }, { v: 'atmosphere', label: 'Atmosphere', only: 'dine_in' },
];
export function VerdictRow({ value, onPick, dish }: { value?: VerdictValue | null; onPick: (v: VerdictValue) => void; dish?: boolean }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', gap: 8 }}>
      {VERDICTS.map((o) => {
        const on = value === o.v;
        return (
          <Pressable
            key={o.v} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => onPick(o.v)}
            style={({ pressed }) => [styles.verdict, { backgroundColor: on ? t.text : t.raised, opacity: pressed ? 0.75 : 1 }]}>
            <Icon name={o.icon} color={on ? t.bg : t.text} />
            <T s="small" w="medium" style={{ color: on ? t.bg : t.text, textAlign: 'center' }}>{dish ? o.dish : o.dine}</T>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: 20, gap: 20, width: '100%', maxWidth: 560, alignSelf: 'center' },
  footer: { paddingHorizontal: 20, paddingTop: 12, gap: 8, borderTopWidth: StyleSheet.hairlineWidth },
  btn: { borderRadius: radius.control, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  chip: { minHeight: 36, borderRadius: radius.control, borderWidth: 1, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', gap: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  segment: { flexDirection: 'row', borderRadius: 14, padding: 4, gap: 4 },
  segItem: { flex: 1, borderRadius: radius.control, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  card: { borderRadius: radius.card, borderWidth: StyleSheet.hairlineWidth, padding: 16, gap: 12 },
  verdict: { flex: 1, minHeight: 60, borderRadius: radius.control, alignItems: 'center', justifyContent: 'center', gap: 4, paddingHorizontal: 4 },
});
