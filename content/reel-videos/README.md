# Reel videos in the app

Finished reels (the vertical 1080×1920 MP4s made for Instagram) show in the app under
रात की कहानी → रील. To add one:

1. Put the file here as `<id>.mp4`, for example `hanuman-naam.mp4`. Keep it under about 15 MB
   (re-encode with `ffmpeg -i in.mp4 -c:v libx264 -crf 26 -preset slow -c:a aac -b:a 96k out.mp4`).
2. Add an entry to `reels.json`:
   ```json
   { "id": "hanuman-naam", "deity": "hanuman", "title": { "hi": "हनुमान जी का नाम हनुमान क्यों पड़ा?", "en": "Why is Hanuman called Hanuman?" }, "katha": "hanuman-naam" }
   ```
   `katha` is optional: the id of the narrated story it belongs to.
3. Run `npm run kathas`. Entries without a video file are left out, so nothing empty shows.
