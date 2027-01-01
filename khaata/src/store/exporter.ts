import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

/** Hands the file to the share sheet, then removes the temporary copy. */
export async function exportJson(name: string, text: string) {
  const f = new File(Paths.cache, name);
  await f.write(text);
  try {
    await Sharing.shareAsync(f.uri, { mimeType: 'application/json', UTI: 'public.json' });
  } finally {
    f.delete();
  }
}
