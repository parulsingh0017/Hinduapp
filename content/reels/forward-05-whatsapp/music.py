"""This episode uses the series soundtrack (../mandir-kit/music.py), with a home courtyard under the courtyard scenes."""
import os
import runpy

runpy.run_path(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "mandir-kit", "music.py"),
               init_globals={"HOME_AMBIENCE": True}, run_name="__main__")
