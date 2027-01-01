"""Mehndi: a film without words. The mehndi on a bride's hands is everyone else's opinion. Pictures for ../likhawat/make_pictures.py (LIST=mehndi PYTHONPATH=<this folder>). Everyone is an invented adult."""
LOOK = ", handmade stop motion film, everyone is a hand sculpted clay doll with matte painted clay skin and fingerprints in the clay, painted plaster walls, real cloth, deep teal and marigold orange colours, soft side light, shallow depth of field, vertical frame, no text"
BRIDE = "a young adult Indian bride of 26, round face, thick eyebrows, big dark eyes, long black braid with marigolds, marigold orange sari"
MOTHER = "her mother, an adult Indian woman of 52, tired kind face, grey streak in her black bun, teal sari"
NANI = "her grandmother, a very old Indian woman, deeply wrinkled, white bun, round glasses, plain white sari"
SHOTS = {
 'first': f"Close-up of {BRIDE}, smiling down at her open palm, one small dark brown mehndi flower freshly drawn in the middle of it, a mehndi cone beside her hand" + LOOK,
 'whisper': "Three gossiping middle aged Indian aunties in bright saris crowded in one small carved wooden window in a teal wall, whispering behind their hands, eyes looking sideways down at someone below" + LOOK,
 'climb': f"{BRIDE}, staring in alarm at her own raised forearms, dark brown mehndi vines covering both hands and climbing up her arms to her neck" + LOOK,
 'cuffs': "Close-up of a clay doll bride's two sculpted clay hands held out side by side, palms up, covered in dark brown mehndi patterns, locked in heavy dark brown clay handcuffs carved with the same mehndi flowers and joined by a short dark brown chain, orange sari behind" + LOOK,
 'three': f"{BRIDE}, {MOTHER}, and {NANI}, sitting side by side on a stone step, looking down sadly at their own hands in their laps, all three wearing the same heavy dark brown clay handcuffs joined by short chains" + LOOK,
 'wash': "Close-up of the sculpted clay hands of three clay doll women, one in an orange sleeve, one in a teal sleeve, one wrinkled in a white sleeve, held together over a wide brass bowl, clear water pouring over them from a brass jug, dark brown mehndi washing off into the water, pieces of broken dark brown handcuffs in the bowl" + LOOK,
 'draw': f"Close-up of {BRIDE}, calm and proud, drawing with a mehndi cone on her own clean open palm, a small bird in dark brown lines" + LOOK,
 'bird': f"{BRIDE}, laughing, arm stretched up with an open empty palm, a small dark brown bird made of mehndi lines flying up from it into a bright marigold sky, {MOTHER}, and {NANI}, smiling behind her" + LOOK,
}
START = "Stop motion film made with handmade clay dolls: "
SHOTS = {k: START + v for k, v in SHOTS.items()}
