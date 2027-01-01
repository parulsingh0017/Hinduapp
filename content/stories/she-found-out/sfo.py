"""She Found Out: the English page. Pictures for ../likhawat/make_pictures.py (LIST=sfo PYTHONPATH=<this folder>). Everyone is an invented adult. Same world as The Handwriting, with truer faces."""
LOOK = ", cinematic video game cutscene, lifelike CGI character, realistic adult face and anatomy, small natural eyes, small natural nose, detailed skin with pores and fine lines, individual hair strands, subtle realistic expression, real fabric, warm cinematic film lighting, rich colours, shallow depth of field, 50mm lens, vertical frame, no text"  # the word animated brings back big eyes and round noses
SHE = "an adult American bride of 29, oval face, hazel eyes, freckles, chestnut brown hair in a loose low bun, small pearl earrings, simple ivory satin wedding dress with long sleeves and a sheer veil"
HE = "an adult American groom of 31, handsome, lean face, clean shaven, short sandy blond hair, black tuxedo with a white rose"
DAD = "her father, an adult American man of 60, kind tired face, short white beard, grey hair, navy blue suit, wedding ring"
STEP = "an elegant American woman of 48, sharp cheekbones, sleek black bob, emerald green satin wrap dress with sleeves to the elbow"
FIL = "a silver haired American man of 62, tanned, burgundy bow tie, black dinner jacket"
PRIEST = "a gentle adult Black American minister of 55, bald, round glasses, cream robe"
CHURCH = "a white wooden church filled with cream roses and candles"
HER = "an adult Black American woman of 34, short natural curly hair, warm brown skin, small gold hoops, mustard yellow blouse"  # The New Guy
SUIT = "the same woman, an adult Black American woman of 35, short natural curly hair, warm brown skin, small gold hoops, sharp cream blazer"
BOSS = "an American man of 55, thinning grey hair, soft chin, light blue shirt and loosened red tie"
NEW = "an American man of 26, neat brown hair, white shirt, friendly clueless smile"
OFFICE = "a modern glass office"
GIRL = "an adult American woman of 27, light brown hair in a messy braid, blue eyes, freckles, oversized grey knitted sweater"  # Mom's Number
POP = "her father, an adult American man of 62, thin, grey stubble, tired eyes, reading glasses, brown cardigan"
HOUSE = "a dim cosy suburban house at night"
SHOTS = {
 'caught': f"Over the shoulder of {SHE}, seen from behind and out of focus at the edge of the frame, peeking through a half open door; inside a small church side room, in sharp focus, {STEP}, and {FIL}, sharing a brief secret kiss, his hand on her cheek" + LOOK,
 'shock': f"Close-up of {SHE}, lean face with a natural nose, hiding beside a half open wooden door, fingers pressed to her lips, brow furrowed, wet narrowed eyes, heartbroken disbelief" + LOOK,
 'suspect': f"Medium close-up of {STEP}, in a small church side room, straightening the bow tie of {FIL}, a cold confident smile, lips parted as she whispers" + LOOK,
 'tie': f"Medium close-up of {DAD}, straightening his tie, turned towards the camera with a warm happy hopeful smile, eyes shining, lips slightly parted, in a sunlit church side room" + LOOK,
 'cant': f"Close-up of {SHE}, in a sunlit church side room, lean face with a natural nose, wrinkled brow, wet narrowed eyes, a weak trembling smile that does not reach her eyes, holding back tears" + LOOK,
 'tell': f"{SHE}, desperate, eyebrows raised together, mouth open mid sentence, holding both arms of {HE}, in a church corridor, both faces clearly visible in profile" + LOOK,
 'groom': f"Close-up of {HE}, in a church corridor, looking away from the camera, not surprised, guilty and calm, jaw tight, lips slightly parted" + LOOK,
 'veil': f"Close-up of {SHE}, facing the camera as if it were a mirror, both hands lowering the veil over her face, a tear on her cheek, eyebrows low, hard determined stare, lips pressed together" + LOOK,
 'aisle': f"{SHE}, walking down the aisle of {CHURCH}, towards the camera, holding a bouquet, chin up, unreadable face, guests in rows on both sides turning to look at her" + LOOK,
 'priest': f"Medium close-up of {PRIEST}, at the altar of {CHURCH}, holding an open book, looking up kindly, mouth open as he speaks" + LOOK,
 'object': f"Medium shot of {SHE}, at the altar of {CHURCH}, her right hand raised high, looking straight into the camera, calm and fearless, mouth slightly open; behind her {HE}, turning to her in horror" + LOOK,
 'guests': f"Wedding guests in the front row of {CHURCH}, gasping, hands over mouths, in the middle {STEP}, frozen in fear, and next to her {FIL}, covering his face with one hand" + LOOK,
 'dad': f"Close-up of {DAD}, in {CHURCH}, hurt but gentle, eyes wet, looking at someone he loves with a small proud smile, lips slightly parted" + LOOK,
 'arm': f"{DAD}, offering his bent arm to {SHE}, at the altar of {CHURCH}, she laughs through her tears and takes it, both faces clearly visible" + LOOK,
 'leave': f"{SHE}, and {DAD}, arm in arm, walking out of the open doors of {CHURCH}, towards the camera into bright golden sunlight, both laughing, her veil flying, guests staring behind them" + LOOK,
 # The New Guy
 'trained': f"Medium close-up of {HER}, standing beside an office printer in {OFFICE}, holding one sheet of blank paper, staring at it in disbelief, lips parted; far behind her, out of focus, {NEW}, at a desk" + LOOK,
 'more': f"{HER}, and {NEW}, side by side at one desk in {OFFICE}, he grins happily at his screen, she looks sideways at him, hurt and stunned" + LOOK,
 'family': f"Medium close-up of {BOSS}, leaning back in a leather chair behind his desk in {OFFICE}, shrugging, a patronising half smile, mouth open as he speaks" + LOOK,
 'so': f"Close-up of {HER}, in {OFFICE}, jaw tight, eyes wet but steady, lips slightly parted" + LOOK,
 'quit': f"{HER}, walking out of {OFFICE} at night, carrying a cardboard box with a small plant in it, head high, empty desks behind her" + LOOK,
 'year': f"{BOSS}, entering a bright meeting room with a big nervous smile, holding a folder, one hand stretched out for a handshake" + LOOK,
 'chair': f"{SUIT}, sitting at the head of a long table in a bright skyscraper meeting room, hands folded, calm knowing smile, looking straight into the camera" + LOOK,
 'you': f"Close-up of {BOSS}, in a bright meeting room, smile collapsing, eyebrows high, mouth open in shock" + LOOK,
 'sign': f"Close-up of {SUIT}, in a bright meeting room, holding a pen up beside her face, one eyebrow raised, confident, lips parted as she speaks" + LOOK,
 'women': f"Four adult women of different ages and backgrounds in office clothes, in {OFFICE}, looking up from their desks at something wonderful, laughing and hugging" + LOOK,
 # Mom's Number
 'bill': f"Medium close-up of {GIRL}, at a kitchen table in {HOUSE}, one lamp on, holding a blank letter, confused, eyebrows drawn together" + LOOK,
 'nine': f"Close-up of {GIRL}, lit by the screen of a phone she holds, in {HOUSE}, eyes wide, holding her breath" + LOOK,
 'ask': f"{POP}, washing a cup at a kitchen sink in {HOUSE}, looking down and away, guilty and sad; behind him {GIRL}, watching him" + LOOK,
 'stairs': f"{GIRL}, sitting on dark wooden stairs in {HOUSE}, peeking between the banister rails, worried" + LOOK,
 'dial': f"{POP}, alone on the edge of an armchair in {HOUSE}, one warm lamp, holding one phone to his ear, his other hand pressed flat on his chest, eyes closed, a small trembling smile" + LOOK,
 'mom': f"Close-up of an adult American woman of 58, lean oval face with laugh lines and wrinkles, light brown hair going grey, faded freckles, blue eyes, soft yellow linen shirt, in a garden in golden evening sun, holding a phone to her ear, a gentle loving smile, lips slightly parted" + LOOK,
 'hear': f"Close-up of {POP}, in {HOUSE}, phone at his ear, a tear running down his cheek, smiling" + LOOK,
 'cry': f"Close-up of {GIRL}, on dark stairs in {HOUSE}, one hand over her mouth, tears in her eyes, understanding" + LOOK,
 'sit': f"{GIRL}, and {POP}, sitting close together on a sofa in {HOUSE}, her head on his shoulder, a phone in his hands between them, both faces clearly visible, he looks at her softly" + LOOK,
 'both': f"{GIRL}, and {POP}, sitting close under one blanket on a sofa in {HOUSE}, her head on his shoulder, both looking down at one phone in his hand, eyes closed or lowered, small peaceful smiles, wet cheeks, warm lamp light" + LOOK,
}
# These opening words hold the style for every face. Without them the same description gives a photo one time and a cartoon the next.
START = "In-game cutscene from a story driven adventure game, a computer generated 3D character: "
SHOTS = {k: START + v for k, v in SHOTS.items()}
# Some shots still drift to a cartoon with those words; these keep everyone the same person from shot to shot.
CLOSE = "Realistic Unreal Engine 5 cinematic, MetaHuman character: "
for k in ('shock', 'cant', 'veil', 'object', 'aisle', 'guests', 'leave', 'tie', 'tell', 'suspect'): SHOTS[k] = CLOSE + SHOTS[k].replace(START, '')
# How each picture acts, for ../likhawat/move.py
STILL = " Natural, realistic human movement. The camera moves very slowly. Faces, hair, clothes and colours stay the same."
MOVES = {
 'caught': "The bride in the doorway takes half a step back and her shoulders rise with a sharp breath. The woman in green kisses the older man and slides her hand up his jacket.",
 'shock': "The bride presses her hand over her mouth, her eyes widen and fill with tears, she breathes fast, blinks and looks down.",
 'suspect': "The woman in the green dress straightens the older man's bow tie and speaks to him quietly with a sly smile, her lips and jaw moving clearly with every word. He smiles and nods.",
 'tie': "The father straightens his tie and speaks warmly with a smile, his lips and jaw moving clearly with every word. Then his smile slowly fades, he looks away and swallows, hiding something.",  # he knows: Part 2 tells why
 'cant': "The bride tries to keep smiling while her lips tremble, she opens her mouth to speak, stops, swallows, and a tear runs down her cheek.",
 'tell': "The bride speaks desperately to the groom, her lips and jaw moving clearly, shaking her head, gripping his arm. He listens without moving, his face cold.",
 'groom': "The groom looks straight ahead and speaks slowly and calmly, his lips and jaw moving clearly with every word, his eyes cold. He does not smile.",
 'veil': "The bride lifts the veil with both hands, takes a deep breath, and her face turns from tears to determination.",
 'aisle': "The bride walks slowly towards the camera holding the bouquet, staring straight ahead, her veil swaying. The guests turn their heads to watch her.",
 'priest': "The priest speaks, his lips and jaw moving clearly with every word, then looks up from the book at the people.",
 'object': "The bride raises her hand higher and speaks firmly, her lips and jaw moving clearly. Behind her the groom stares in horror.",
 'guests': "The woman in the green dress gasps and covers her mouth, looking around in panic. The guests behind her gasp and whisper.",
 'dad': "The father lowers his hand from his beard, breathes in, and speaks, his lips and jaw moving clearly, his eyes wet.",
 'arm': "The father holds his daughter's arm and nods to her, she laughs through her tears.",
 'leave': "The bride and her father walk arm in arm towards the camera, she laughs, he looks proud, her veil blowing in the wind.",
}
