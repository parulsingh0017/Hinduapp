import { Linking } from 'react-native';
import type { Place } from '../engine/types';

const q = encodeURIComponent;
const open = (url: string) => void Linking.openURL(url).catch(() => {});
// Only searches: the app cannot know what is open or deliverable right now.
export const openSwiggy = (what: string) => open(`https://www.swiggy.com/search?query=${q(what)}`);
// Zomato has no documented search link, so this goes through a web search limited to its site.
export const openZomato = (restaurant: string, city: string | null) => open(`https://www.google.com/search?q=${q(`site:zomato.com ${restaurant} ${city ?? ''} order online`)}`);
/** Opens WhatsApp with the message ready. The user picks who gets it. */
export const openWhatsApp = (text: string) => open(`https://wa.me/?text=${q(text)}`);
export const openMaps = (p: Pick<Place, 'name' | 'area' | 'lat' | 'lng'>, city: string | null) =>
  open(`https://www.google.com/maps/search/?api=1&query=${q([p.name, p.area, city].filter(Boolean).join(', '))}`);
