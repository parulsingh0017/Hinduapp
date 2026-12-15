import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import type { ComponentProps, ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type StyleProp, type TextProps, type TextStyle, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useApp } from '@/lib/store';
import { C, F, R, shadow } from '@/theme';

export type IconName = ComponentProps<typeof Ionicons>['name'];

type TxtProps = TextProps & {
  size?: number;
  weight?: 'regular' | 'medium' | 'bold' | 'display';
  color?: string;
  center?: boolean;
};

export function Txt({ size = 15, weight = 'regular', color = C.ink, center, style, ...rest }: TxtProps) {
  const fontFamily = weight === 'display' ? F.display : weight === 'bold' ? F.uiBold : weight === 'medium' ? F.uiMedium : F.ui;
  return (
    <Text
      {...rest}
      style={[{ fontFamily, fontSize: size, color, lineHeight: Math.round(size * (weight === 'display' ? 1.55 : 1.45)) }, center && { textAlign: 'center' }, style]}
    />
  );
}

export function Icon({ name, size = 22, color = C.ink }: { name: IconName; size?: number; color?: string }) {
  return <Ionicons name={name} size={size} color={color} />;
}

export function IconBtn({ name, onPress, color = C.ink, bg, size = 22, label }: { name: IconName; onPress?: () => void; color?: string; bg?: string; size?: number; label?: string }) {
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
}: {
  title?: string;
  subtitle?: string;
  right?: ReactNode;
  children: ReactNode;
  scroll?: boolean;
  back?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
  bottomInset?: number;
}) {
  const insets = useSafeAreaInsets();
  const header = title !== undefined && (
    <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
      {back && <IconBtn name="chevron-back" label="back" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />}
      <View style={{ flex: 1, marginLeft: back ? 4 : 12 }}>
        <Txt size={20} weight="bold" color={C.primaryDeep} numberOfLines={1}>
          {title}
        </Txt>
        {subtitle ? (
          <Txt size={13} color={C.inkSoft} numberOfLines={1}>
            {subtitle}
          </Txt>
        ) : null}
      </View>
      {right}
    </View>
  );
  return (
    <View style={styles.screen}>
      {header}
      {scroll ? (
        <ScrollView contentContainerStyle={[{ padding: 16, paddingBottom: insets.bottom + bottomInset }, contentStyle]} showsVerticalScrollIndicator={false}>
          {children}
        </ScrollView>
      ) : (
        <View style={[{ flex: 1 }, contentStyle]}>{children}</View>
      )}
    </View>
  );
}

export function Card({ children, style, onPress }: { children: ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void }) {
  if (onPress) {
    return (
      <Pressable onPress={onPress} style={({ pressed }) => [styles.card, shadow, style, pressed && { opacity: 0.85 }]}>
        {children}
      </Pressable>
    );
  }
  return <View style={[styles.card, shadow, style]}>{children}</View>;
}

/** Section heading with the small ornament used across the app. */
export function Section({ title, action, onAction, style }: { title: string; action?: string; onAction?: () => void; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[styles.section, style]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 }}>
        <View style={styles.ornament} />
        <Txt size={18} weight="bold" color={C.primaryDeep}>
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
  const bg = variant === 'primary' ? C.primary : variant === 'gold' ? C.gold : 'transparent';
  const fg = variant === 'primary' ? '#fff' : variant === 'gold' ? C.primaryDeep : C.primary;
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: bg },
        variant === 'outline' && { borderWidth: 1.5, borderColor: C.primary },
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
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.chip, active && styles.chipActive, pressed && { opacity: 0.7 }]}>
      {left}
      <Txt size={14} weight="medium" color={active ? '#fff' : C.ink}>
        {label}
      </Txt>
    </Pressable>
  );
}

/** Underlined tab strip (Details / For you, Packages / How it works …). */
export function Tabs<T extends string>({ tabs, value, onChange }: { tabs: { key: T; label: string }[]; value: T; onChange: (k: T) => void }) {
  return (
    <View style={styles.tabs}>
      {tabs.map((t) => (
        <Pressable key={t.key} onPress={() => onChange(t.key)} style={[styles.tab, value === t.key && styles.tabActive]}>
          <Txt size={15} weight={value === t.key ? 'bold' : 'medium'} color={value === t.key ? C.saffron : C.inkFaint} center>
            {t.label}
          </Txt>
        </Pressable>
      ))}
    </View>
  );
}

export function FavButton({ id, color = C.primary, bg }: { id: string; color?: string; bg?: string }) {
  const { isFavorite, toggleFavorite } = useApp();
  const fav = isFavorite(id);
  return <IconBtn name={fav ? 'heart' : 'heart-outline'} color={fav ? C.bad : color} bg={bg} label="favourite" onPress={() => toggleFavorite(id)} />;
}

export function Row({ children, style, gap = 8 }: { children: ReactNode; style?: StyleProp<ViewStyle>; gap?: number }) {
  return <View style={[{ flexDirection: 'row', alignItems: 'center', gap }, style]}>{children}</View>;
}

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.bg },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingBottom: 8, backgroundColor: C.bg },
  iconBtn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  card: { backgroundColor: C.card, borderRadius: R.lg, padding: 16, borderWidth: 1, borderColor: C.line },
  section: { flexDirection: 'row', alignItems: 'center', marginTop: 24, marginBottom: 12 },
  ornament: { width: 8, height: 8, borderRadius: 2, backgroundColor: C.gold, transform: [{ rotate: '45deg' }] },
  button: { height: 52, borderRadius: R.pill, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', paddingHorizontal: 20 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, paddingVertical: 8, borderRadius: R.pill, backgroundColor: C.card, borderWidth: 1, borderColor: C.line },
  chipActive: { backgroundColor: C.primary, borderColor: C.primary },
  tabs: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: C.line },
  tab: { flex: 1, paddingVertical: 12, borderBottomWidth: 3, borderBottomColor: 'transparent', marginBottom: -1 },
  tabActive: { borderBottomColor: C.saffron },
});
