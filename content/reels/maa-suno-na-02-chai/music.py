"""This episode uses the series soundtrack: ../maa-suno-na-kit/music.py (heartbeat, pad, water, effects, one silence)."""
import os
import runpy

runpy.run_path(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "maa-suno-na-kit", "music.py"), run_name="__main__")
