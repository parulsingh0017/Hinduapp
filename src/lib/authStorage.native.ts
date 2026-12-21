// On Android and iOS, expo-sqlite provides a persistent localStorage that keeps the Supabase session across launches.
import 'expo-sqlite/localStorage/install';

export const authStorage: Storage | undefined = globalThis.localStorage;
