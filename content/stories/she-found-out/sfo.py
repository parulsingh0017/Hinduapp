"""She Found Out: the English page. Pictures for ../likhawat/make_pictures.py (LIST=sfo PYTHONPATH=<this folder>). Everyone is an invented adult."""
import importlib.util, os
_s = importlib.util.spec_from_file_location('puppets', os.path.join(os.path.dirname(os.path.abspath(__file__)), '../likhawat/puppets.py')); _p = importlib.util.module_from_spec(_s); _s.loader.exec_module(_p); LOOK = _p.LOOK
SHOTS = {
 'face': "Tight portrait, head and shoulders in the centre of the picture, of a striking adult woman of 30 as a high-end animated film character, warm light brown skin, short wavy dark brown bob, large hazel eyes looking sideways at something only she has seen, one eyebrow raised, lips pressed together in a knowing half smile, one finger held up in front of her lips, small gold hoop earrings, black turtleneck, plain deep crimson background, strong soft light from one side" + LOOK.replace('detailed miniature Indian set, ', '').replace('vertical frame', 'simple clean background'),
}
