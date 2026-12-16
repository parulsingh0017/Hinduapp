// Written by scripts/import_assets.py. Do not edit by hand: re-run the script.
type Map = Record<string, number>;

/** Commissioned deity portraits (3:4), by deity id. */
export const GEN_PORTRAITS: Map = {};
/** Transparent murti cut-outs for the 3D altar, by deity id. */
export const GEN_MURTIS: Map = {};
/** Guided journey scenes, by meditation id. */
export const GEN_JOURNEYS: Map = {};
/** Lock-screen wallpapers, several per deity id. */
export const GEN_WALLPAPERS: Record<string, number[]> = {};
/** Weekday vrat banners, by weekday (0 = Sunday). */
export const GEN_VRAT_BANNERS: Map = {};
/** Festival banners, by festival id. */
export const GEN_FESTIVAL_BANNERS: Map = {};
/** Puja cards, by puja id. */
export const GEN_PUJA_CARDS: Map = {};
/** Licensed darshan photos, by temple slug. */
export const GEN_DARSHAN: Map = {};
