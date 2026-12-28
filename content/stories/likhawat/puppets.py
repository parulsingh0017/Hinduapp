"""The same story as handmade puppets that really move. For each shot: what the picture shows (make_pictures.py draws it) and what happens in it (move.py acts it out).
Everyone is an adult and nobody is real. Pictures never ask for writing."""
HIM = "a handsome, charming adult Indian man of 28 as a high-end animated film character, slim, strong jaw, neat short black beard, thick eyebrows, wavy black hair, warm brown eyes with soft eyelids"
GROOM = HIM + ", dressed as a groom in a cream sherwani of real embroidered fabric, a maroon stole and a wrapped pink safa turban with a fan crest that covers his hair, plain chest with buttons only"
HER = "a beautiful adult Indian woman of 25 as a high-end animated film character, with long dark wavy hair, large expressive brown eyes and a tiny nose pin"
MA = "a stern, elegant 58 year old Indian mother as a high-end animated film character, with an older lined face, wrinkles around the eyes and mouth, tired cheeks, silver grey hair in a bun, sharp eyebrows, red bindi, gold jhumka earrings and a bottle green silk saree with a gold border"
DAD = "a gentle 58 year old Indian father as a high-end animated film character, with thin grey hair, grey moustache, round glasses, beige kurta and brown Nehru jacket"
LOOK = ", handcrafted look, matte sculpted skin, layered paper and real fabric textures, appealing natural proportions, subtle realistic expressions, detailed miniature Indian set, warm cinematic light, rich colours, shallow depth of field, vertical frame"
SHOTS = {
 'left': f"Medium close-up of {GROOM}, sitting alone in a miniature wedding mandap at night with marigold garlands, looking up in shock, mouth slightly open. The seat beside him holds only a fallen red bridal dupatta. Clay guests out of focus behind" + LOOK,
 'stir': "Four adult Indian wedding guests of different ages as high-end animated film characters, in sarees, kurtas and turbans, standing close together facing the camera in shock, eyes wide, mouths open, eyebrows raised, one hand on a cheek, nobody smiling, marigolds and dim string lights at night" + LOOK,
 'paper': "Close-up of a wooden dressing table in a dim miniature bedroom at night, one folded plain cream paper lying on it beside a red lipstick and red glass bangles, a man's hand with a cream embroidered sleeve reaching towards the paper, warm lamp" + LOOK,
 'calm': f"Close-up of {MA}, standing perfectly calm among blurred shocked clay wedding guests, eyes lowered, lips pressed together, hiding something, marigold garlands behind" + LOOK,
 'call': f"Medium close-up of {HER}, in a yellow kurta with red mehndi on her hands, lying on her bed at night, talking on a phone and smiling shyly, bedside lamp and string lights" + LOOK,
 'hisphone': f"Medium close-up of {HIM}, in a grey t-shirt, leaning on a terrace railing at night, talking on a phone and laughing, a miniature Indian town with tiny lit windows behind him" + LOOK,
 'gossip': "Close-up of two worried 55 year old Indian aunties as high-end animated film characters, older lined faces, grey streaked hair in buns, dark silk sarees and gold jewellery, at a wedding that has gone wrong. One leans in and speaks urgently to the other, her mouth open and fully visible, eyebrows drawn together. The other stares at her with shocked wide eyes, hand on her own chest, mouth turned down. Tense, scandalised, distressed, nobody smiling, dim string lights behind" + LOOK,
 'doubt': f"Close-up of {GROOM}, heartbroken, looking down, eyebrows pinched up in the middle, eyes wet and red, the corners of his mouth pulled down, trembling lower lip, not smiling, dark background with blurred orange lights" + LOOK,
 'enter': f"{GROOM}, pushing open a wooden door and looking into a bride's empty miniature bedroom at night, bed with a red lehenga and rose petals, window open with white curtains in moonlight" + LOOK,
 'mirror': f"Over the shoulder of {GROOM}, facing a large plain wooden mirror in a dim miniature bedroom, his stunned face reflected in it, a red lipstick lying on the table, warm lamp" + LOOK,
 'open': f"Medium close-up of {GROOM}, sitting on the edge of a bed at night, holding a plain cream letter in both hands and reading it with horror, face frozen, eyebrows raised together in pain, eyes wide and wet, mouth open and turned down, not smiling, lamp beside him" + LOOK,
 'mother': f"Medium close-up from the waist up of {MA}, standing in the doorway of a dark miniature bedroom at night, looking straight at the camera with cold guilty eyes, warm light behind her" + LOOK,
 # Part 2
 'shout': f"Medium close-up of {GROOM}, shouting in anger and pain, eyebrows drawn down hard, eyes wet, mouth wide open, one fist raised holding a crumpled cream paper, wedding mandap with marigolds and blurred guests behind, low firelight" + LOOK,
 'answer': f"Close-up of {MA}, chin raised proudly, cold stubborn eyes, mouth slightly open as she speaks, arms folded, wedding mandap with marigolds and firelight behind" + LOOK,
 'father': f"Medium close-up of {DAD}, hands folded in front of his chest begging forgiveness, head slightly bowed, eyes full of tears, eyebrows raised in the middle, mouth turned down, not smiling, blurred wedding guests and marigolds behind" + LOOK,
 'shop': f"{DAD}, standing alone at night outside his small old neighbourhood cloth shop, one hand on its half closed metal shutter, head lowered in grief, shelves of folded cloth glowing inside, empty lane, no signboard" + LOOK,
 'sold': f"Medium close-up of {GROOM}, both hands on his turban about to take it off, crying, eyes red and wet, eyebrows raised together in pain, mouth open and turned down, not smiling, dark mandap behind, firelight on his face" + LOOK,
 'station': f"Medium close-up of {HER}, sitting on a bench of an Indian railway platform at night in a red bridal lehenga under a plain brown shawl, no sindoor, phone at her ear, mehndi on her hands, deeply sad, eyebrows raised together in the middle, eyes wet and red, the corners of her mouth pulled down, not smiling, a blue train with lit windows behind her" + LOOK,
 'train': f"{HER}, standing at the open door of a blue Indian train at night in a red bridal lehenga under a plain brown shawl, holding the handrail, framed from the waist up, looking back heartbroken, eyebrows raised together in the middle, eyes wet, the corners of her mouth pulled down, not smiling, no sindoor, lit platform, steam" + LOOK,
 # Part 3. A month later he comes in plain clothes, so nobody needs telling that this is not a baraat
 'chase': f"Medium close-up of {GROOM}, running along an Indian railway platform at night beside a blue train, one arm stretched out in front of him, desperate, eyebrows raised together, eyes wet, mouth wide open as he shouts, steam and lit train windows behind" + LOOK,
 'alone': f"Medium close-up of {GROOM}, standing alone on an empty Indian railway platform at night, heartbroken, eyebrows raised together in the middle, eyes wet and red, the corners of his mouth pulled down, watching a train that has gone, empty rails and one red signal lamp in the mist behind him" + LOOK,
 'door': f"Medium shot of {HIM}, wearing a plain white cotton kurta, standing outside a small Indian house in soft morning light, facing a tall closed wooden door on the right side of the picture, knuckles of one raised fist touching the shut door, anxious, eyebrows raised together, lips closed, an empty lane behind him" + LOOK,
 'where': f"Medium close-up of {DAD}, standing in his open wooden doorway in morning light, surprised, eyebrows raised, looking past the camera into the lane, mouth open as he asks a question" + LOOK,
 'iam': f"Close-up of {HIM}, wearing a plain white cotton kurta, in soft morning light, looking straight at the camera with wet honest eyes, eyebrows raised together, mouth slightly open as he speaks, an empty lane blurred behind him" + LOOK,
 'papers': f"Medium close-up of {MA}, standing in a quiet lane in morning light, holding a bundle of old folded papers tied with red thread against her chest, ashamed, eyes lowered and wet, lips closed" + LOOK,
 'too': f"Close-up of {MA}, in morning light, eyes full of tears, looking straight at the camera, forehead creased with an old pain, mouth open as she speaks quietly" + LOOK,
 'pen': f"Medium close-up of {HER}, wearing a simple mustard yellow cotton kurta, sitting at a wooden table by a window in morning light, writing on a plain cream paper with a pen, calm and firm, eyes on the paper" + LOOK,
 'deal': f"Close-up of {HER}, wearing a simple mustard yellow cotton kurta, in warm morning light, looking up at the camera, strong and proud, wet shining eyes, chin raised, mouth slightly open as she speaks" + LOOK,
 # Part 3, rewritten: the goodbye, the month apart, and a bridegroom who is his own band
 'slip': f"Two people being pulled apart at the open door of a blue Indian train at night, both faces clearly visible in profile, framed from the waist up: on the left {HER}, in a red bridal lehenga under a plain brown shawl, leaning out of the train door crying, one arm stretched out towards him, on the right {GROOM}, on the platform, crying, one arm stretched out towards her, only their fingertips still touching in the middle of the picture, eyebrows raised together in pain, steam and platform lights" + LOOK,
 'bare': f"Medium close-up of {GROOM}, on an Indian railway platform at night, his own empty hand still stretched out in front of him, staring at it, heartbroken, eyebrows raised together, eyes wet and red, mouth turned down, the blue train leaving blurred behind him" + LOOK,
 'joy': f"Close-up of {MA}, in the evening at a wedding procession, laughing out loud with happy tears in her eyes, eyebrows raised, mouth open, both hands up beside her face dancing, marigold petals in the air, string lights blurred behind" + LOOK,
 'reads': f"Medium close-up of {HER}, wearing a simple mustard yellow cotton kurta, sitting by a rainy window at night, reading her phone, its light on her face, missing someone, eyes full of tears, eyebrows raised together in the middle, lips pressed together" + LOOK,
 'types': f"Medium close-up of {HIM}, wearing a grey t-shirt, lying awake alone on his bed in the dark, holding a phone above his face, its light on him, lonely, tired wet eyes, lips closed" + LOOK,
 'dhol': f"{HIM}, wearing a plain white cotton kurta with a big wooden dhol drum hanging from a strap around his neck, walking alone down a quiet narrow lane of small Indian houses in golden morning light, drumsticks in both hands, nervous and brave, neighbours peeping from windows behind him, framed from the knees up" + LOOK,
 'plays': f"Medium close-up of {HIM}, wearing a plain white cotton kurta with a big wooden dhol drum hanging from a strap around his neck, beating it with drumsticks in both hands in golden morning light, looking at the camera with a shy hopeful grin and wet eyes, a quiet lane behind him" + LOOK,
 'smile': f"Close-up of {HER}, wearing a simple mustard yellow cotton kurta, standing in a doorway in golden morning light, bursting into laughter while tears run down her cheeks, one hand near her mouth, eyes shining with joy" + LOOK,
 'sorry': f"Two women in golden morning light at the door of a small Indian house: on the left {MA}, crying, both hands folded in front of her chest asking forgiveness, on the right {HER}, in a mustard yellow cotton kurta, gently holding the older woman's folded hands, moved to tears" + LOOK,
 'cond': f"Close-up of {HER}, wearing a simple mustard yellow cotton kurta, in golden morning light, one finger raised, a playful bossy look, one eyebrow up, a small mischievous smile, wet shining eyes" + LOOK,
 'barat': f"{HER}, as a joyful bride in a red lehenga with a gold border, a pink safa turban and black sunglasses, riding a white wedding horse decorated with red velvet and marigolds, laughing, one arm raised in triumph, and beside the horse {HIM}, in a plain white cotton kurta with a big wooden dhol drum hanging from his neck, beating it and laughing up at her, flower petals in the air, evening string lights, framed from the knees up" + LOOK,
 # Part 2, second version
 'run': f"{HER}, running away from her own wedding at night straight towards the camera, framed from the knees up, wearing a red bridal lehenga with gold border and a red dupatta flying behind her, both hands lifting her skirt, deeply heartbroken, eyebrows raised together in the middle, eyes wet with tears, mouth open for breath, no sindoor, an empty lane, a glowing marigold wedding gate with string lights far behind her" + LOOK,
 'wrong': f"Medium close-up of {MA}, turned slightly to the left, honestly puzzled, both eyebrows raised, forehead creased, mouth open as she asks a question, one open palm held out in front of her, wedding mandap pillar with marigolds and worried blurred guests behind" + LOOK,
}
# Never write what must not happen: "nobody smiles" makes them smile. Say the feeling that should be there.
STILL = " Stop-motion clay animation. The camera moves very slowly. Clothes, colours and faces stay the same."
MOVES = {
 'left': "The clay groom looks into the camera and talks, his lips and jaw moving clearly with every word, his eyebrows drawn together in hurt. He speaks the whole time. His body stays still.",
 'stir': "The clay wedding guests are horrified. They gasp, eyes wide, mouths hanging open in shock, and slowly shake their heads. One woman covers her mouth with her hand.",
 'calm': "The clay mother stands almost still with a cold blank face and closed lips. She slowly lifts her eyes to the camera and holds the stare. The guests behind her look shocked.",
 'call': "The clay woman talks on the phone, her lips and jaw moving clearly with every word, speaking softly and lovingly the whole time. She blinks. Her hands stay still.",
 'hisphone': "The clay man talks on the phone and laughs, nodding his head, shoulders moving. The town lights twinkle behind him.",
 'gossip': "The clay auntie on the left scolds in an angry hushed voice, her jaw moving quickly with every word, eyebrows pulled down in a frown. The auntie on the right presses her lips tightly shut, frowns with worry and slowly shakes her head.",
 'doubt': "The clay groom looks into the camera and talks quietly, his lips and jaw moving clearly with every word, his face full of hurt. He speaks the whole time, then lowers his eyes.",
 'enter': "The clay groom pushes the wooden door open, takes one step in and looks around the empty room. White curtains blow in the wind.",
 'mirror': "The clay groom steps closer to the mirror and leans in, his reflection moving with him, his face falling.",
 'open': "The clay groom reads the letter, his hands trembling, the paper shaking. He slowly raises his face in disbelief.",
 'paper': "The man's hand slowly reaches in, takes the folded paper from the table and lifts it. The lamp flickers.",
 'mother': "The clay mother stands in the doorway, slowly steps forward out of the shadow and stares into the camera. Her earrings swing.",
 # Part 2
 'shout': "The clay groom shouts in anger and pain, thrusts the paper forward and shakes it. His eyebrows are drawn down in rage.",
 'answer': "The clay mother lifts her chin proudly and speaks coldly, then looks away.",
 'father': "The clay father folds his hands, bows his head and speaks softly, his folded hands trembling. His face is full of shame.",
 'shop': "The clay father slowly pulls down the metal shutter of his small shop at night, then rests his hand on it and lowers his head.",
 'sold': "The clay groom takes off his pink turban with both hands, lowers it to his chest and speaks, heartbroken, his voice breaking. His hair is short and black.",
 'station': "The clay bride grieves. She talks on the phone in a broken voice, her lips trembling and moving with every word, eyebrows raised in pain, then lowers her eyes in sorrow. The train stands still behind her.",
 'train': "The clay bride holds the handrail of the open train door and grieves, her lips pressed together, eyebrows raised in pain. She looks to the side, searching for someone. Her shawl moves in the wind.",
 'run': "The clay bride runs towards the camera in grief, holding up her red skirt, breathing hard, tears in her eyes, eyebrows raised in pain. Her dupatta and hair fly behind her.",
 'wrong': "The clay mother asks a question, her lips and jaw moving clearly with every word, eyebrows raised, puzzled, her open palm moving as she speaks, then she waits for an answer with a worried frown.",
 # Part 3
 'chase': "The clay groom runs along the platform beside the train, arm stretched out, shouting with his mouth wide open, desperate. Steam blows past him.",
 'alone': "The clay groom stands alone on the empty platform. The red tail lamp of the train moves away into the mist. His shoulders slowly sink.",
 'door': "The clay man raises his hand, knocks three times on the wooden door, lowers his hand and waits nervously.",
 'where': "The clay father stands in the doorway, looks past the camera into the lane, then speaks, asking a question, his lips and jaw moving clearly, eyebrows raised.",
 'iam': "The clay man looks into the camera and speaks quietly, his lips and jaw moving clearly with every word, his eyes wet and honest. He speaks the whole time.",
 'papers': "The clay mother holds the old papers against her chest, slowly raises her wet eyes, then holds the papers out in front of her.",
 'too': "The clay mother speaks quietly into the camera, her lips and jaw moving clearly with every word, her eyes full of old pain. She speaks the whole time.",
 'pen': "The clay woman writes on the paper with a pen, her hand moving across the page, then she stops and slowly raises her head.",
 'deal': "The clay woman looks into the camera and speaks firmly, her lips and jaw moving clearly with every word, chin raised, proud, eyes shining.",
 # Part 3, rewritten
 'slip': "The train slowly pulls the clay bride away. Their stretched hands slide apart, the fingertips part, both cry and keep reaching for each other.",
 'bare': "The clay groom stares at his empty hand, his fingers slowly close, he lifts his wet eyes after the leaving train, his face breaking.",
 'joy': "The clay mother laughs out loud and dances, both hands moving in the air, happy tears in her eyes, petals falling around her.",
 'reads': "The clay woman reads her phone, a tear rolls down her cheek, she lowers the phone to her chest and closes her eyes. Rain runs down the window.",
 'types': "The clay man types on his phone with his thumbs, waits, his face slowly falling, the light of the screen on him.",
 'dhol': "The clay man walks towards the camera down the lane beating the dhol drum with both sticks. Neighbours lean out of windows to look.",
 'plays': "The clay man beats the dhol drum with both sticks, bouncing on his feet, then speaks to the camera, his lips and jaw moving clearly, hopeful.",
 'smile': "The clay woman bursts out laughing with tears on her cheeks, her shoulders shaking, and wipes her eyes.",
 'sorry': "The clay mother cries and speaks, her lips and jaw moving clearly, her folded hands trembling. The younger woman holds her hands and nods.",
 'cond': "The clay woman raises one finger and speaks playfully, her lips and jaw moving clearly with every word, one eyebrow going up.",
 'barat': "The white horse steps forward proudly, the clay bride on it pumps one arm in the air and laughs, the clay man beside her beats the dhol drum, petals fall.",
}
