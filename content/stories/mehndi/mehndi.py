"""Mehndi: a film without words. The mehndi on a bride's hands is everyone else's opinion. Pictures for ../likhawat/make_pictures.py (LIST=mehndi PYTHONPATH=<this folder>). Everyone is an invented adult."""
LOOK = ", handmade stop motion film, everyone is a hand sculpted clay doll with matte painted clay skin and fingerprints in the clay, painted plaster walls, real cloth, deep teal and marigold orange colours, soft side light, shallow depth of field, vertical frame, no text"
BRIDE = "a young adult Indian bride of 26, round face, thick eyebrows, big dark eyes, long black braid with marigolds, marigold orange sari"
MOTHER = "her mother, an adult Indian woman of 52, tired kind face, grey streak in her black bun, teal sari"
NANI = "her grandmother, a very old Indian woman, deeply wrinkled, white bun, round glasses, plain white sari"
SHOTS = {
 'first': f"Close-up of {BRIDE}, smiling down at her open palm, one small dark brown mehndi flower freshly drawn in the middle of it, a mehndi cone beside her hand" + LOOK,
 'whisper': "Three gossiping middle aged Indian aunties in bright saris crowded in one small carved wooden window in a teal wall, whispering behind their hands, eyes looking sideways down at someone below" + LOOK,
 'climb': f"{BRIDE}, staring in alarm at her own raised forearms, dark brown mehndi vines covering both hands and climbing up her arms to her neck" + LOOK,
 'cuffs': f"{BRIDE}, very sad, eyebrows raised in worry, mouth turned down, looking down at her two hands held out towards the camera, palms up, dark brown mehndi flowers on both palms, her wrists locked in heavy dark brown clay handcuffs carved with mehndi flowers and joined by a short chain" + LOOK,
 'three': f"{BRIDE}, {MOTHER}, and {NANI}, sitting side by side on a stone step in front of a teal wall, plain black hair parting on the bride, looking down sadly at their own hands in their laps, all three wearing the same heavy dark brown clay handcuffs joined by short chains" + LOOK,
 'wash': "Close-up of the sculpted clay hands of three clay doll women, one in an orange sleeve, one in a teal sleeve, one wrinkled in a white sleeve, held together over a wide brass bowl, clear water pouring over them from a brass jug, dark brown mehndi washing off into the water, crumbled pieces of dark brown clay sinking in the bowl" + LOOK,
 'draw': f"Close-up of {BRIDE}, calm and proud, drawing with a mehndi cone on her own clean open palm, a small bird in dark brown lines" + LOOK,
 'sky': "Three clay doll women standing side by side in the lower half of the picture, all looking up and laughing with joy, wide empty teal wall above them. In the middle the young bride, long black braid with marigolds, plain black hair parting, gold ornament on her forehead, marigold orange sari, one arm stretched up with an open empty palm. On the left her mother, grey streak in a black bun, teal sari. On the right her grandmother, deeply wrinkled, white hair in a bun, round black glasses, plain white sari" + LOOK,
 'flap': "One small bird made of dark brown clay with carved mehndi flower patterns, flying, seen from the side, both wings spread up high, on a plain flat pure white background, nothing else in the picture" + LOOK.split(', painted plaster')[0],
}
START = "Stop motion film made with handmade clay dolls: "
SHOTS = {k: START + v for k, v in SHOTS.items()}
