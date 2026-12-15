import { Platform } from 'react-native';

/** Working brand. Change the name and palette here; nothing else hard-codes them. */
export const BRAND = {
  name: { hi: 'संकल्प', en: 'Sankalp' },
  tagline: { hi: 'आपकी दैनिक साधना का साथी', en: 'Your daily sadhana companion' },
};

export const C = {
  // Kumkum maroon + haldi gold on a warm cream ground.
  primary: '#8C1D2F',
  primaryDeep: '#5A0F1E',
  primarySoft: '#F6E3E2',
  gold: '#E3A72F',
  goldDeep: '#B9791A',
  goldSoft: '#FBEFD3',
  saffron: '#E8781E',
  bg: '#FFF8EE',
  card: '#FFFFFF',
  ink: '#2B1A14',
  inkSoft: '#6E5A50',
  inkFaint: '#A8968B',
  line: '#EEDFCB',
  good: '#2E7D4F',
  bad: '#B3261E',
  night: '#24131A',
};

export const R = { sm: 10, md: 16, lg: 24, pill: 999 };

export const F = {
  ui: 'Mukta_400Regular',
  uiMedium: 'Mukta_500Medium',
  uiBold: 'Mukta_700Bold',
  display: 'TiroDevanagariHindi_400Regular',
};

export const shadow = Platform.select({
  web: { boxShadow: '0 6px 20px rgba(90, 15, 30, 0.08)' } as object,
  default: {
    shadowColor: '#5A0F1E',
    shadowOpacity: 0.08,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
});

/** Bottom padding tab screens need so content clears the floating tab bar (+ mini player). */
export const TAB_CLEARANCE = 170;
