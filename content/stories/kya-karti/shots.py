"""Ek Raat Pehle and Raat ke 3 Baje in the look of Likhawat (the one people watched). Drawn by ../likhawat/make_pictures.py:  LIST=shots PYTHONPATH=<this folder>
New faces on purpose, so nobody takes them for the Likhawat couple. Everyone is invented; the child only smiles in a photograph. Say the feeling that should be there, never what must not happen."""
import importlib.util, os
_s = importlib.util.spec_from_file_location('puppets', os.path.join(os.path.dirname(os.path.abspath(__file__)), '../likhawat/puppets.py')); _p = importlib.util.module_from_spec(_s); _s.loader.exec_module(_p); LOOK = _p.LOOK
FILM = " as a high-end animated film character"
HUSBAND = "a gentle adult Indian man of 29" + FILM + ", oval face, light stubble, side-parted short black hair, dark brown eyes, wearing a navy blue cotton kurta"
WIFE = "a beautiful adult Indian woman of 26" + FILM + ", heart-shaped face, long black hair in a loose braid over one shoulder, large dark brown eyes, small red bindi"
NIGHT, JODA = WIFE + ", wearing a plain pale pink cotton salwar kameez", WIFE + ", wearing a red bridal lehenga with a gold border, a red dupatta over her head, gold maang tikka and jhumka earrings"
FRIEND = "a lively adult Indian woman of 25" + FILM + ", round face, shoulder-length wavy dark brown hair, brown eyes, wearing a teal silk kurta with a thin gold border and small silver earrings"
BRIDE = "a beautiful adult Indian woman of 25" + FILM + ", soft oval face, black hair in a low bun with white jasmine flowers, large brown eyes, wearing a yellow haldi kurta with gold border and floral jewellery"
GROOM = "a smooth, handsome adult Indian man of 30" + FILM + ", square clean-shaven jaw with a thin moustache, slicked back black hair, wearing a maroon silk kurta with gold buttons"
DAD = "a proud 60 year old Indian father" + FILM + ", heavy face, thick white moustache, white hair combed back, dark eyes, wearing a white kurta and a black Nehru jacket"
ROOM = "a miniature Indian wedding night bedroom with strings of white and pink flowers hanging behind the bed, dim blue moonlight and one warm lamp"
SHOTS = {
 # Raat ke 3 Baje
 'there': f"Seen through the round fisheye peephole of a door, dark circular edge around the picture: {JODA}, standing alone very close outside the door in a dark corridor at night, crying, eyes red and wet, eyebrows raised together in the middle, mouth open and turned down as she begs, one weak bulb above her" + LOOK,
 'warn': f"Close-up of {NIGHT}, sitting on the bed in {ROOM}, staring straight into the camera, deadly serious, eyes wide and unblinking, lips slightly parted as she gives a warning in a low voice" + LOOK,
 'laugh': f"Medium close-up of {HUSBAND}, sitting on the bed in {ROOM}, amused, half a smile, one eyebrow raised as he asks a question" + LOOK,
 'knock': "Close-up of a heavy old dark wooden bedroom door, shut tight, brass latch and a small brass peephole in the middle, seen from inside a dark miniature Indian bedroom at night, blue moonlight on the wood, dust in the air, a thin line of cold light along the floor, no people, no shadows of people, frightening and silent" + LOOK,
 'hears': f"Medium close-up of {HUSBAND}, sitting up in bed at night in {ROOM}, frozen in fear, eyes wide, looking to the side towards a sound, mouth slightly open, cold blue light on his face" + LOOK,
 'beside': f"Two people in one bed seen from the front, both under a red blanket up to the chest: on the left {HUSBAND}, awake and terrified, eyes wide, on the right {NIGHT}, fast asleep on her pillow, eyes closed, face calm, in {ROOM}" + LOOK,
 'peep': f"Side view close-up of {HUSBAND}, standing in the dark with one palm against a heavy wooden door, one eye close to a small brass peephole, a thin ray of light falling on his eye, afraid" + LOOK,
 'empty': f"An empty bed in {ROOM}, red blanket thrown back, a deep dent in the empty pillow, scattered rose petals, curtains moving, no people, eerie and silent" + LOOK,
 # Ek Raat Pehle
 'msg': f"Close-up of {FRIEND}, standing at a house decorated for a wedding at night with string lights and marigolds, holding a mobile phone in front of her chest, the back of the phone towards us, screen light on her face, horrified, eyes wide, mouth open, hand rising to her mouth" + LOOK,
 'room': f"Medium close-up of {BRIDE}, sitting alone on her bed in a warm miniature bedroom at night, looking down at her own two open palms covered in dark red mehndi, very still, sad, lips closed, a red bridal lehenga hanging on the wall behind her" + LOOK,
 'photo': f"A family photograph taken in a sunny park: on the left {GROOM.replace('maroon silk kurta with gold buttons', 'light blue shirt')}, on the right an adult Indian woman of 28{FILM} in a green saree with a red bindi and long open hair, between them their five year old son in a yellow t-shirt, all smiling proudly at the camera, bright daylight" + LOOK,
 'groom': f"Close-up of {GROOM}, caught in a lie, in a corridor with marigolds and string lights at night, sweat on his forehead, eyes looking away to the side, mouth open as he speaks in a low voice, guilty and nervous" + LOOK,
 'dad': f"Close-up of {DAD}, standing in front of a closed wooden door in a dim study at night, leaning forward, stern and desperate, heavy eyebrows drawn down, mouth open as he speaks in a hard low voice, lamp light from the side" + LOOK,
 'shut': f"{DAD}, seen from inside a dim study at night, both hands pushing a tall wooden double door closed, looking back over his shoulder with a worried hard face, wedding lights shining through the narrowing gap" + LOOK,
 'hand': f"Two women sitting face to face on a bed in a warm miniature bedroom at night: on the left {FRIEND}, frightened, mouth open, on the right {BRIDE}, looking at her calmly with wet eyes and holding her friend's wrist tightly with a hand covered in mehndi" + LOOK,
 'knew': f"Close-up of {BRIDE}, looking straight at the camera with wet red eyes and a broken look, eyebrows raised together in the middle, mouth slightly open as she asks a quiet question, warm lamp on one side of her face, dark behind" + LOOK,
 'why': f"Over the shoulder of {BRIDE}, looking at herself in a large wooden mirror in a dim bedroom at night, her reflection cold and determined, holding a red bridal dupatta in both hands, warm lamp" + LOOK,
}
# What happens in each shot; ../likhawat/move.py acts it out. Say the feeling, or the faces drift into a smile.
T = "his lips and jaw moving clearly with every word"; U = T.replace('his', 'her')
MOVES = {
 'there': f"Seen through a door peephole, the clay bride outside cries and begs in fear, {U}, eyebrows raised in pain, one hand trembling. The bulb above her flickers.",
 'warn': f"The clay woman stares into the camera without blinking and gives a warning, {U}, deadly serious.",
 'laugh': f"The clay man looks amused and asks a question, {T}. Then his amusement slowly fades and he looks uneasy.",
 'knock': "The closed wooden door shakes three times from hard knocks, the brass latch rattles, dust falls. The shadow under the door stays still.",
 'hears': "The clay man sits frozen with fear, slowly turns his eyes towards the sound, breathing hard.",
 'beside': "The clay man in bed slowly turns his head and looks at the sleeping woman beside him in terror. She sleeps, her eyes closed, her chest rising gently.",
 'peep': "The clay man slowly leans in and presses his eye to the peephole of the door. He flinches in fear.",
 'empty': "The empty bed is still. The curtains blow in the wind, a few rose petals roll across the sheet, the lamp flickers.",
 'msg': f"The clay woman stares at the phone in horror and speaks in a shocked whisper, {U}, her hand rising towards her mouth.",
 'room': "The clay bride sits very still, looking at the mehndi on her palms, sad. She slowly closes her fingers.",
 'photo': "A still photograph. The light glides slowly across it. The family holds perfectly still.",
 'groom': f"The clay man speaks nervously in a low voice, {T}, looking away to the side, sweating with guilt.",
 'dad': f"The clay father speaks in a hard low voice, {T}, his heavy eyebrows drawn down, stern and desperate.",
 'shut': "The clay father pushes the tall wooden doors closed with both hands. The strip of light gets thinner.",
 'hand': "The clay bride on the right takes hold of her friend's wrist and holds it tightly. The friend on the left stops, frightened. Both look into each other's eyes.",
 'knew': f"The clay bride looks into the camera with wet eyes and asks a quiet broken question, {U}.",
 'why': "The clay bride looks at her own reflection, cold and determined, and slowly lifts the red dupatta over her head.",
}
