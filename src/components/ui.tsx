import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { createContext, useContext, type ComponentProps, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type StyleProp, type TextProps, type TextStyle, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useApp } from '@/lib/store';
import { C, F, R, shadow } from '@/theme';

export type IconName = ComponentProps<typeof Ionicons>['name'];

/**
 * Light is the first version's cream look; dark is the warm night look of the
 * home mandir. A dark <Screen> (or a <ToneContext.Provider value="dark">) makes
 * every primitive below pick readable colours without per-call props.
 */
export type Tone = 'light' | 'dark';
export const ToneContext = createContext<Tone>('light');
export const useTone = () => useContext(ToneContext);

/** Dark-warm palette, shared by the dark screens. */
export const D = {
  bg: '#140806',
  card: 'rgba(60,26,10,0.6)',
  cardSolid: '#2A120A',
  line: 'rgba(243,199,118,0.2)',
  lineSoft: 'rgba(243,199,118,0.12)',
  ink: '#F6E6CF',
  inkSoft: 'rgba(246,230,207,0.7)',
  inkFaint: 'rgba(246,230,207,0.5)',
  gold: '#F3C776',
  goldMuted: '#C9A46A',
  goldWash: 'rgba(243,199,118,0.12)',
  good: '#7FD39A',
  bad: '#FF8A7A',
  heart: '#F0625A',
};

/** Colours that differ by tone, for screens and blocks that draw their own pieces. */
export function palette(tone: Tone) {
  return tone === 'dark'
    ? { bg: D.bg, card: D.card, line: D.line, ink: D.ink, inkSoft: D.inkSoft, inkFaint: D.inkFaint, heading: D.gold, accent: D.gold, wash: D.goldWash, good: D.good, bad: D.bad }
    : { bg: C.bg, card: C.card, line: C.line, ink: C.ink, inkSoft: C.inkSoft, inkFaint: C.inkFaint, heading: C.primaryDeep, accent: C.saffron, wash: C.goldSoft, good: C.good, bad: C.bad };
}
export const usePalette = () => palette(useTone());

type TxtProps = TextProps & {
  size?: number;
  weight?: 'regular' | 'medium' | 'bold' | 'display';
  color?: string;
  center?: boolean;
};

export function Txt({ size = 15, weight = 'regular', color, center, style, ...rest }: TxtProps) {
  const tone = useTone();
  color ??= tone === 'dark' ? D.ink : C.ink;
  const fontFamily = weight === 'display' ? F.display : weight === 'bold' ? F.uiBold : weight === 'medium' ? F.uiMedium : F.ui;
  return <Text {...rest} style={[{ fontFamily, fontSize: size, color, lineHeight: Math.round(size * (weight === 'display' ? 1.55 : 1.45)) }, center && { textAlign: 'center' }, style]} />;
}

export function Icon({ name, size = 22, color }: { name: IconName; size?: number; color?: string }) {
  const tone = useTone();
  return <Ionicons name={name} size={size} color={color ?? (tone === 'dark' ? D.ink : C.ink)} />;
}

export function IconBtn({ name, onPress, color, bg, size = 22, label }: { name: IconName; onPress?: () => void; color?: string; bg?: string; size?: number; label?: string }) {
  const tone = useTone();
  color ??= tone === 'dark' ? D.ink : C.ink;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label ?? name}
      onPress={onPress}
      hitSlop={8}
      style={({ pressed }) => [styles.iconBtn, bg ? { backgroundColor: bg } : null, pressed && { opacity: 0.6 }]}>
      <Ionicons name={name} size={size} color={color} />
    </Pressable>
  );
}

/** Standard screen: safe area, optional header with back button and a scroll body. */
export function Screen({
  title,
  subtitle,
  right,
  children,
  scroll = true,
  back = true,
  contentStyle,
  bottomInset = 24,
  tone = 'light',
}: {
  title?: string;
  subtitle?: string;
  right?: ReactNode;
  children: ReactNode;
  scroll?: boolean;
  back?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
  bottomInset?: number;
  /** 'dark' gives the warm night look of the home mandir to the screen and everything in it. */
  tone?: Tone;
}) {
  const insets = useSafeAreaInsets();
  const dark = tone === 'dark';
  const header = title !== undefined && (
    <View style={[styles.header, dark && styles.headerDark, { paddingTop: insets.top + 8 }]}>
      {back && <IconBtn name="chevron-back" label="back" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />}
      <View style={{ flex: 1, marginLeft: back ? 4 : 12 }}>
        <Txt size={dark ? 22 : 20} weight="bold" color={dark ? D.ink : C.primaryDeep} numberOfLines={1}>
          {title}
        </Txt>
        {subtitle ? (
          <Txt size={dark ? 14 : 13} color={dark ? D.inkSoft : C.inkSoft} numberOfLines={dark ? 2 : 1}>
            {subtitle}
          </Txt>
        ) : null}
      </View>
      {right}
    </View>
  );
  return (
    <ToneContext.Provider value={tone}>
      <View style={[styles.screen, dark && styles.screenDark]}>
        {header}
        {scroll ? (
          <ScrollView contentContainerStyle={[{ padding: 16, paddingBottom: insets.bottom + bottomInset }, contentStyle]} showsVerticalScrollIndicator={false}>
            {children}
          </ScrollView>
        ) : (
          <View style={[{ flex: 1 }, contentStyle]}>{children}</View>
        )}
      </View>
    </ToneContext.Provider>
  );
}

export function Card({ children, style, onPress }: { children: ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void }) {
  const look = useTone() === 'dark' ? styles.cardDark : [styles.card, shadow];
  if (onPress) {
    return (
      <Pressable onPress={onPress} style={({ pressed }) => [look, style, pressed && { opacity: 0.85 }]}>
        {children}
      </Pressable>
    );
  }
  return <View style={[look, style]}>{children}</View>;
}

/** Section heading with the small ornament used across the app. */
export function Section({ title, action, onAction, style }: { title: string; action?: string; onAction?: () => void; style?: StyleProp<ViewStyle> }) {
  const dark = useTone() === 'dark';
  return (
    <View style={[styles.section, style]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 }}>
        <View style={[styles.ornament, dark && { backgroundColor: D.gold }]} />
        <Txt size={dark ? 19 : 18} weight="bold" color={dark ? D.gold : C.primaryDeep}>
          {title}
        </Txt>
      </View>
      {action ? (
        <Pressable onPress={onAction} hitSlop={8}>
          <Txt size={14} weight="medium" color={C.saffron}>
            {action}
          </Txt>
        </Pressable>
      ) : null}
    </View>
  );
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  icon,
  disabled,
  style,
  textStyle,
}: {
  title: string;
  onPress?: () => void;
  variant?: 'primary' | 'gold' | 'outline' | 'ghost';
  icon?: IconName;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}) {
  const dark = useTone() === 'dark';
  const bg = variant === 'primary' ? (dark ? C.saffron : C.primary) : variant === 'gold' ? (dark ? D.gold : C.gold) : 'transparent';
  const fg = variant === 'primary' ? '#fff' : variant === 'gold' ? (dark ? D.bg : C.primaryDeep) : dark ? D.gold : C.primary;
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: bg },
        variant === 'outline' && { borderWidth: 1.5, borderColor: dark ? 'rgba(243,199,118,0.55)' : C.primary },
        disabled && { opacity: 0.45 },
        pressed && { opacity: 0.8 },
        style,
      ]}>
      {icon ? <Ionicons name={icon} size={18} color={fg} style={{ marginRight: 6 }} /> : null}
      <Txt size={16} weight="bold" color={fg} style={textStyle}>
        {title}
      </Txt>
    </Pressable>
  );
}

export function Chip({ label, active, onPress, left }: { label: string; active?: boolean; onPress?: () => void; left?: ReactNode }) {
  const dark = useTone() === 'dark';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: !!active }}
      onPress={onPress}
      style={({ pressed }) => [styles.chip, active && styles.chipActive, dark && styles.chipDark, dark && active && styles.chipDarkActive, pressed && { opacity: 0.7 }]}>
      {left}
      <Txt size={dark ? 15 : 14} weight={dark && active ? 'bold' : 'medium'} color={dark ? (active ? D.bg : D.ink) : active ? '#fff' : C.ink}>
        {label}
      </Txt>
    </Pressable>
  );
}

/** Underlined tab strip (Details / For you, Packages / How it works …). */
export function Tabs<T extends string>({ tabs, value, onChange }: { tabs: { key: T; label: string }[]; value: T; onChange: (k: T) => void }) {
  const dark = useTone() === 'dark';
  const on = dark ? D.gold : C.saffron;
  return (
    <View style={[styles.tabs, dark && { borderBottomColor: D.line }]}>
      {tabs.map((t) => (
        <Pressable key={t.key} accessibilityRole="tab" onPress={() => onChange(t.key)} style={[styles.tab, value === t.key && { borderBottomColor: on }]}>
          <Txt size={dark ? 16 : 15} weight={value === t.key ? 'bold' : 'medium'} color={value === t.key ? on : dark ? D.inkSoft : C.inkFaint} center>
            {t.label}
          </Txt>
        </Pressable>
      ))}
    </View>
  );
}

export function FavButton({ id, color, bg }: { id: string; color?: string; bg?: string }) {
  const { isFavorite, toggleFavorite } = useApp();
  const dark = useTone() === 'dark';
  const fav = isFavorite(id);
  return <IconBtn name={fav ? 'heart' : 'heart-outline'} color={fav ? (dark ? D.heart : C.bad) : (color ?? (dark ? D.ink : C.primary))} bg={bg} label="favourite" onPress={() => toggleFavorite(id)} />;
}

export function Row({ children, style, gap = 8 }: { children: ReactNode; style?: StyleProp<ViewStyle>; gap?: number }) {
  return <View style={[{ flexDirection: 'row', alignItems: 'center', gap }, style]}>{children}</View>;
}

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.bg },
  screenDark: { backgroundColor: D.bg },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingBottom: 8, backgroundColor: C.bg },
  headerDark: { backgroundColor: D.bg, paddingBottom: 4 },
  iconBtn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  card: { backgroundColor: C.card, borderRadius: R.lg, padding: 16, borderWidth: 1, borderColor: C.line },
  cardDark: { backgroundColor: D.card, borderRadius: R.lg, padding: 16, borderWidth: 1, borderColor: D.line },
  section: { flexDirection: 'row', alignItems: 'center', marginTop: 24, marginBottom: 12 },
  ornament: { width: 8, height: 8, borderRadius: 2, backgroundColor: C.gold, transform: [{ rotate: '45deg' }] },
  button: { height: 52, borderRadius: R.pill, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', paddingHorizontal: 20 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, paddingVertical: 8, borderRadius: R.pill, backgroundColor: C.card, borderWidth: 1, borderColor: C.line },
  chipActive: { backgroundColor: C.primary, borderColor: C.primary },
  chipDark: { backgroundColor: 'transparent', borderColor: 'rgba(243,199,118,0.4)', paddingVertical: 9 },
  chipDarkActive: { backgroundColor: D.gold, borderColor: D.gold },
  tabs: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: C.line },
  tab: { flex: 1, paddingVertical: 12, borderBottomWidth: 3, borderBottomColor: 'transparent', marginBottom: -1 },
  tabActive: { borderBottomColor: C.saffron },
});
