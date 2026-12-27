"""The Other Son: a father shouts so that nobody hears the question. What each picture shows; make_pictures.py draws them.
Everyone is an adult and nobody is real. Say the feeling that should be there, never the one that should not."""
FILM = " as a high-end animated film character"
SON = "a handsome adult Indian man of 27" + FILM + ", slim, short black beard, wavy black hair, warm brown eyes, plain navy blue kurta"
PAPA = "a proud 56 year old Indian father" + FILM + ", broad shoulders, thick black and grey moustache, side parted greying hair, white kurta and maroon Nehru jacket"
MAA = "a dignified 53 year old Indian mother" + FILM + ", older lined face, tired eyes, grey streaked hair in a bun, red bindi, mustard yellow silk saree"
HALL = ", a middle class Indian home decorated for an engagement party at night, marigold strings and warm lights"
TOON = "Stylised 3D cartoon animation still, characters with oversized round eyes, big rounded noses, large ears and smooth sculpted skin. "  # close-ups drift into photographs without this
LOOK = ", matte sculpted skin, real fabric textures, appealing natural proportions, subtle realistic expressions, warm cinematic light, rich colours, shallow depth of field, vertical frame"
SHOTS = {
 'shout': f"Close-up of {PAPA}, roaring with rage at the camera, eyebrows slammed down, mouth wide open, one finger pointing at the camera, blurred shocked guests behind{HALL}" + LOOK,
 'party': f"Wide view of {SON}, standing alone in the middle of a room, head lowered in humiliation, while a dozen adult guests in sarees and kurtas stand around him frozen and staring in shock, mouths open{HALL}" + LOOK,
 'ask': TOON + f"Medium close-up of {SON}, asking a quiet serious question, mouth slightly open, steady hurt eyes, blurred guests behind{HALL}" + LOOK,
 'hush': f"Medium close-up of {MAA}, gripping the wrist of a man in a navy blue sleeve beside her, looking up at him with frightened pleading eyes, eyebrows raised in the middle, lips pressed tight{HALL}" + LOOK,
 'out': f"Medium shot of {PAPA}, furious, shouting, arm stretched out pointing to an open front door, dark street outside{HALL}" + LOOK,
 'photo': TOON + "Close-up from above of a cartoon man's hand in a navy blue sleeve placing one small blank white card on a wooden table between plates of Indian sweets and marigold petals, warm light" + LOOK,
 'degree': f"A photograph of two men side by side in a sunny college garden: an adult man of 22 in a black graduation gown and cap holding a rolled certificate, and next to him {PAPA}, his arm around the younger man's shoulders, smiling with great pride" + LOOK,
 'other': TOON + f"Close-up of {SON}, eyes wet and red, jaw tight, calm and heartbroken, looking straight at the camera, dark blurred room behind{HALL}" + LOOK,
 'turn': f"A group of adult Indian engagement guests in sarees and kurtas all turning their heads to look at the same person off to the right, stunned, hands on mouths, and {PAPA} among them, pale and afraid{HALL}" + LOOK,
 'knew': f"Medium close-up of {MAA}, deep lines around her eyes and mouth, silver grey hair pulled back, standing very still and dignified, looking straight at the camera with a cold steady gaze, eyebrows level, lips firmly closed, a single tear track on one cheek, dark blurred guests behind{HALL}" + LOOK,
}
