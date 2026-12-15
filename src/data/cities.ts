import type { Bi } from '@/lib/astro/names';

export type City = { id: string; name: Bi; lat: number; lon: number; tz: string };

const c = (id: string, hi: string, en: string, lat: number, lon: number, tz = 'Asia/Kolkata'): City => ({
  id,
  name: { hi, en },
  lat,
  lon,
  tz,
});

export const CITIES: City[] = [
  c('delhi', 'दिल्ली', 'Delhi', 28.6139, 77.209),
  c('mumbai', 'मुंबई', 'Mumbai', 19.076, 72.8777),
  c('bengaluru', 'बेंगलुरु', 'Bengaluru', 12.9716, 77.5946),
  c('kolkata', 'कोलकाता', 'Kolkata', 22.5726, 88.3639),
  c('chennai', 'चेन्नई', 'Chennai', 13.0827, 80.2707),
  c('hyderabad', 'हैदराबाद', 'Hyderabad', 17.385, 78.4867),
  c('pune', 'पुणे', 'Pune', 18.5204, 73.8567),
  c('ahmedabad', 'अहमदाबाद', 'Ahmedabad', 23.0225, 72.5714),
  c('jaipur', 'जयपुर', 'Jaipur', 26.9124, 75.7873),
  c('lucknow', 'लखनऊ', 'Lucknow', 26.8467, 80.9462),
  c('varanasi', 'वाराणसी', 'Varanasi', 25.3176, 82.9739),
  c('ujjain', 'उज्जैन', 'Ujjain', 23.1765, 75.7885),
  c('haridwar', 'हरिद्वार', 'Haridwar', 29.9457, 78.1642),
  c('patna', 'पटना', 'Patna', 25.5941, 85.1376),
  c('bhopal', 'भोपाल', 'Bhopal', 23.2599, 77.4126),
  c('indore', 'इंदौर', 'Indore', 22.7196, 75.8577),
  c('kochi', 'कोच्चि', 'Kochi', 9.9312, 76.2673),
  c('guwahati', 'गुवाहाटी', 'Guwahati', 26.1445, 91.7362),
  // Diaspora: the panchang adjusts to local sunrise and time zone (with DST).
  c('kathmandu', 'काठमांडू', 'Kathmandu', 27.7172, 85.324, 'Asia/Kathmandu'),
  c('dubai', 'दुबई', 'Dubai', 25.2048, 55.2708, 'Asia/Dubai'),
  c('singapore', 'सिंगापुर', 'Singapore', 1.3521, 103.8198, 'Asia/Singapore'),
  c('london', 'लंदन', 'London', 51.5072, -0.1276, 'Europe/London'),
  c('new-york', 'न्यूयॉर्क', 'New York', 40.7128, -74.006, 'America/New_York'),
  c('toronto', 'टोरंटो', 'Toronto', 43.6532, -79.3832, 'America/Toronto'),
  c('san-francisco', 'सैन फ़्रांसिस्को', 'San Francisco', 37.7749, -122.4194, 'America/Los_Angeles'),
  c('sydney', 'सिडनी', 'Sydney', -33.8688, 151.2093, 'Australia/Sydney'),
];

export const DEFAULT_CITY = 'delhi';

export const cityById = (id: string) => CITIES.find((x) => x.id === id) ?? CITIES[0];
