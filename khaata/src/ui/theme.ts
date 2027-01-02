import { useColorScheme } from 'react-native';
import type { FlavourKey } from '../engine/types';

// Stainless steel and banana leaf: the surfaces stay steel grey, the leaf marks
// the one thing to press, and the food on the plate carries the colour.
const light = { bg: '#EFF1F0', card: '#FFFFFF', raised: '#E4E7E5', line: 'rgba(24,28,26,0.10)', text: '#181C1A', soft: '#4C5450', mute: '#646C68', accent: '#1B6540', onAccent: '#FFFFFF', bad: '#A3321F', star: '#1F5C9C', dark: false };
const dark: typeof light = { bg: '#111312', card: '#1A1D1B', raised: '#272B29', line: 'rgba(236,240,238,0.11)', text: '#ECF0EE', soft: '#AAB2AE', mute: '#8E9692', accent: '#86CFA0', onAccent: '#0E2317', bad: '#EE8F7C', star: '#8FBEEF', dark: true };
export type Theme = typeof light;
export const useTheme = (): Theme => (useColorScheme() === 'dark' ? dark : light);

export const FLAVOUR_COLOUR: Record<FlavourKey, [string, string]> = {
  spice: ['#C2371F', '#8F2212'], tang: ['#7FA33A', '#587425'], sweet: ['#A8632B', '#774016'],
  rich: ['#E8B544', '#C08B20'], smoky: ['#4B4340', '#2C2624'], crunch: ['#E3C48A', '#BE9A5B'],
};
export const font = { regular: 'AnekLatin_400Regular', medium: 'AnekLatin_500Medium', semi: 'AnekLatin_600SemiBold' } as const;
export const radius = { control: 10, card: 16 } as const;
