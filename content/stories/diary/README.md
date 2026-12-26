# डायरी (The Diary)

A made-up story in two Hindi reels. Say so in the caption: काल्पनिक कहानी.

- **Reel 1** shows a bride escaping her own wedding, then the good months, and ends with her father helping her go. Dowry is never mentioned.
- **Reel 2** opens the diary: each happy memory was an item on a dowry list. Her father had left it for her to find.
- **Clues in the pictures:** in the happy scenes she looks at him; he looks at the house, the shop and the car.
- The rope is saris hung from a window sill, for climbing down. Never draw it near a neck or a ceiling.

`scenes.js` adds the puppets and scenes to `../nachiketa/art.js`. Build from `../nachiketa`:

    python make/build_reel.py reel-diary-1 <takes folder>
    node make/render_reel.mjs reel-diary-1

## The modern look
`flat.js` draws the reel full-frame in a flat modern style (`"art": "flat"` in the script); `scenes.js` is the older puppet version.
The voice is a real performance plus lines cloned from it, disguised with `../nachiketa/make/disguise.py` so it does not sound like the speaker. Samples stay out of git.
