"""कथा series soundtrack: the shared synth effects (../mandir-kit/music.py) with no drone or pad under the voice, and real
CC0 recordings (../sounds) only where something happens, the way the Nachiketa reel was mixed."""
import os
import runpy

runpy.run_path(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "mandir-kit", "music.py"),
               init_globals={"NO_BED": True}, run_name="__main__")
