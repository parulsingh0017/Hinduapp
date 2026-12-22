"""This episode uses the series soundtrack: ../mandir-kit/music.py (heartbeat, pad, water, effects, one silence)."""
import os
import runpy

runpy.run_path(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "mandir-kit", "music.py"), run_name="__main__")
