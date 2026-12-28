"""Kiski Report, Part 1. Drawn by ../likhawat/make_pictures.py:  LIST=kiski PYTHONPATH=<this folder>     Everyone is an invented adult. The elder brother looks at the floor in 'all': that is the clue."""
import importlib.util, os
_s = importlib.util.spec_from_file_location('puppets', os.path.join(os.path.dirname(os.path.abspath(__file__)), '../likhawat/puppets.py')); _p = importlib.util.module_from_spec(_s); _s.loader.exec_module(_p); LOOK = _p.LOOK
FILM = " as a high-end animated film character"
WIFE = "a beautiful adult Indian woman of 26" + FILM + ", long oval face, black hair in a side bun with a red rose, dark brown eyes, small red bindi, sindoor in her parting, wearing a coral pink silk saree with a thin gold border and a black and gold mangalsutra"
MAN = "a tall handsome adult Indian man of 29" + FILM + ", long face, short curly black hair, light beard, thin rimmed glasses, wearing a sky blue shirt with rolled up sleeves"
SAAS = "a plump 58 year old Indian mother" + FILM + ", round face, black and grey hair in a bun, big red bindi, purple silk saree"
BUA = "a thin sharp-faced 60 year old Indian aunt" + FILM + ", long nose, silver hair pulled back tightly, dark-rimmed spectacles, mustard brown saree"
BHAIYA = "a heavy adult Indian man of 36" + FILM + ", round face, thick black moustache, receding hair, grey kurta"
HALL = "a warm miniature Indian family living room decorated with a few balloons and marigolds"
SHOTS = {
 'report': f"Medium close-up of {WIFE}, in {HALL}, holding a plain white medical paper in both hands, stunned, eyes wide, mouth open, the colour gone from her face" + LOOK,
 'sweets': f"Medium shot of {SAAS}, in {HALL}, frozen in shock, eyes wide, mouth open, both hands empty in the air as a red box of round yellow laddoos falls and the sweets fly in the air" + LOOK,
 'bua': f"Close-up of {BUA}, in {HALL}, counting on the raised fingers of one hand, suspicious narrow eyes, one eyebrow up, mouth open as she speaks" + LOOK,
 'all': f"{HALL.capitalize()}: a family standing in a half circle and staring accusingly at the camera, in the middle {BUA} and {SAAS}, at the back {BHAIYA}, who alone looks down at the floor in guilt" + LOOK,
 'stand': f"Medium close-up of {MAN}, in {HALL}, standing up straight, angry and protective, one hand raised to stop everyone, eyebrows drawn down, mouth open as he speaks firmly" + LOOK,
 'lucky': f"Close-up of {WIFE}, in {HALL}, looking up at someone with deep love and relief, tears of happiness in her eyes, a soft trembling smile" + LOOK,
 'door': f"{MAN}, seen from behind and slightly from the side, in a dark miniature bedroom at night, one hand flat on a shut wooden door, head lowered, shoulders heavy, cold blue moonlight and one weak lamp" + LOOK,
 'ask': f"Close-up of {MAN}, in a dark miniature bedroom at night, looking straight into the camera, cold and broken, eyes red and wet behind his glasses, jaw tight, lips slightly parted, half of his face in shadow" + LOOK,
}
