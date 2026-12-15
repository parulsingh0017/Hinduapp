/// <reference types="node" />
/**
 * Re-checks every YouTube reference in src/data/media.ts.
 *
 *   npm run verify:media
 *
 * Needs network access to youtube.com (run it on your machine or in CI, not
 * in a sandbox that blocks it).
 *  - Bhajan video IDs: YouTube oEmbed must know the video, and its channel
 *    must match `expectedChannel` (catches re-uploads by random channels).
 *  - Temple channel IDs and handles: the channel page must exist.
 */
import { BHAJANS, TEMPLES } from '../src/data/media';

let failed = 0;
const ok = (m: string) => console.log(`ok    ${m}`);
const bad = (m: string) => {
  failed++;
  console.log(`FAIL  ${m}`);
};

async function main() {
  for (const b of BHAJANS) {
    if (!b.youtubeId) continue;
    const url = `https://www.youtube.com/oembed?url=${encodeURIComponent(`https://www.youtube.com/watch?v=${b.youtubeId}`)}&format=json`;
    const res = await fetch(url);
    if (!res.ok) {
      bad(`${b.id}: video ${b.youtubeId} not found or not embeddable (HTTP ${res.status})`);
      continue;
    }
    const data = (await res.json()) as { title: string; author_name: string };
    if (b.expectedChannel && data.author_name !== b.expectedChannel) bad(`${b.id}: uploaded by "${data.author_name}", expected "${b.expectedChannel}"`);
    else ok(`${b.id}: "${data.title}" by ${data.author_name}`);
  }
  for (const t of TEMPLES) {
    for (const s of t.sources) {
      if (s.kind === 'search') continue;
      const url = s.kind === 'channel' ? `https://www.youtube.com/channel/${s.channelId}` : `https://www.youtube.com/@${s.handle}`;
      const res = await fetch(url, { redirect: 'follow' });
      if (res.ok) ok(`${t.id}: ${url}`);
      else bad(`${t.id}: ${url} → HTTP ${res.status}`);
    }
  }
  if (failed) {
    console.log(`\n${failed} problem(s).`);
    process.exit(1);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
