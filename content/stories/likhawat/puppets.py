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
 'stir': "A group of adult Indian wedding guests as high-end animated film characters in colourful sarees, kurtas and turbans, gasping with hands near their mouths, under string lights and marigolds at night" + LOOK,
 'calm': f"Close-up of {MA}, standing perfectly calm among blurred shocked clay wedding guests, eyes lowered, lips pressed together, hiding something, marigold garlands behind" + LOOK,
 'call': f"Medium close-up of {HER}, in a yellow kurta with red mehndi on her hands, lying on her bed at night, talking on a phone and smiling shyly, bedside lamp and string lights" + LOOK,
 'hisphone': f"Medium close-up of {HIM}, in a grey t-shirt, leaning on a terrace railing at night, talking on a phone and laughing, a miniature Indian town with tiny lit windows behind him" + LOOK,
 'gossip': "Close-up of two middle-aged Indian aunties as high-end animated film characters in bright silk sarees and gold jewellery, one whispering in the other's ear behind her hand, both looking sideways, string lights behind" + LOOK,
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
 'station': f"Medium close-up of {HER}, sitting on a bench of an Indian railway platform at night in a red bridal lehenga under a plain brown shawl, phone at her ear, mehndi on her hands, eyes wet, not smiling, a blue train with lit windows behind her" + LOOK,
 'train': f"{HER}, standing at the open door of a blue Indian train at night in a red bridal lehenga under a plain brown shawl, holding the handrail, looking back with hope and sadness, lit platform, steam" + LOOK,
}
STILL = " Stop-motion clay animation. The camera moves very slowly. Clothes, colours and faces stay the same."
MOVES = {
 'left': "The clay groom breathes heavily, slowly turns his head to the empty seat beside him, then looks up in shock. He blinks. Marigold petals fall.",
 'stir': "The clay wedding guests gasp and raise their hands to their mouths, turn to each other and whisper, heads shaking.",
 'calm': "The clay mother stands still, slowly lifts her eyes to the camera and then looks away to the side. The guests behind her keep whispering and moving.",
 'call': "The clay woman talks on the phone, smiles shyly, tilts her head and plays with her hair. She blinks.",
 'hisphone': "The clay man talks on the phone and laughs, nodding his head, shoulders moving. The town lights twinkle behind him.",
 'gossip': "One clay auntie whispers in the other's ear, her hand moving. The other widens her eyes, turns her head and looks sideways.",
 'doubt': "The clay groom slowly lowers his head, closes his eyes and shakes his head slightly.",
 'enter': "The clay groom pushes the wooden door open, takes one step in and looks around the empty room. White curtains blow in the wind.",
 'mirror': "The clay groom steps closer to the mirror and leans in, his reflection moving with him, his face falling.",
 'open': "The clay groom reads the letter, his hands trembling, the paper shaking. He slowly raises his face in disbelief.",
 'mother': "The clay mother stands in the doorway, slowly steps forward out of the shadow and stares into the camera. Her earrings swing.",
 # Part 2
 'shout': "The clay groom shouts in anger and pain, thrusts the paper forward and shakes it. His eyebrows are drawn down in rage.",
 'answer': "The clay mother lifts her chin proudly and speaks coldly, then looks away.",
 'father': "The clay father folds his hands, bows his head and speaks softly, his folded hands trembling. His face is full of shame.",
 'shop': "The clay father slowly pulls down the metal shutter of his small shop at night, then rests his hand on it and lowers his head.",
 'sold': "The clay groom takes off his pink turban with both hands, lowers it to his chest and speaks, heartbroken, his voice breaking. His hair is short and black.",
 'station': "The clay bride sits on the platform bench, holds the phone to her ear, listens, lowers her eyes and then looks up. The train stands still behind her.",
 'train': "The clay bride stands at the open train door holding the handrail and looks back. The train slowly starts to move and her shawl blows in the wind.",
}
