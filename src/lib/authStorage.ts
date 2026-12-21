// On the web the browser's own localStorage holds the Supabase session.
export const authStorage: Storage | undefined = typeof window !== 'undefined' ? window.localStorage : undefined;
