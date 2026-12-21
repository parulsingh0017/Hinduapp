"""
Narration for story reels with Kokoro (Apache-2.0), offline. Used by `npm run social:reel -- <dir> --narrate`.

    python3 narrate.py synth <model_dir> <lines.json> <out_dir> [voice] [speed] [semitones]
        Writes out_dir/line-NN.wav per line and out_dir/durations.json. The voice is lowered by
        `semitones` (default 2) without changing its pace, warmed and given a little room, so it
        sounds like an old storyteller rather than an announcer. Needs ffmpeg.
    python3 narrate.py assemble <timeline.json> <out_dir> <narration.wav>
        Places each line's audio at its start time in one track.

Setup (once): pip install "sherpa-onnx==1.13.8" numpy   (2.x dropped the eSpeak step Hindi needs)
and unpack kokoro-multi-lang-v1_0 from the sherpa-onnx "tts-models" GitHub release.
Hindi voices: 33 hm_omega (male, default), 34 hm_psi (male), 31 hf_alpha, 32 hf_beta (female).
Kokoro and its weights are Apache-2.0, so output can be used commercially.
"""
import json
import os
import subprocess
import sys
import tempfile
import wave

import numpy as np

LEAD = 0.1  # seconds of breath before each line starts

# Words eSpeak's Hindi rules get wrong, respelled for the voice only (captions keep the real
# spelling). Each was checked with `espeak-ng -v hi --ipa`: e.g. बहती came out "ba-ha-tī",
# जटाएँ as "jaṭāj", संक्रांति lost its n. Add to this as new words turn up.
RESPELL = {
    "बहती": "बह्ती", "पहले": "पह्ले", "मेहनत": "मेह्नत", "डगमगा": "डग्मगा",
    "जटाएँ": "जटाएं", "जटाओं": "जटाओ", "काँप": "कांप", "गाँव": "गांव", "गाँवों": "गांवों",
    "गईं": "गयीं", "फैलाईं": "फैलायीं", "संक्रांति": "संक्रान्ति",
    "छलाँग": "छलांग", "ऊँचे": "ऊंचे",
    # eSpeak doubles the k in क्य ("kkyon"); कियों comes out as "ki-yõ", close to how it's said.
    "क्यों": "कियों", "क्योंकि": "कियोंकि",
}


def speakable(text):
    """The text as the voice should read it: respelled words, and dashes or ellipses as pauses."""
    import re
    words = re.split(r"(\s+|[,।!?…—])", text)
    out = "".join(RESPELL.get(w, w) for w in words)
    return out.replace("—", ",").replace("…", ",").strip(" ,")


def write_wav(path, samples, sr):
    pcm = (np.clip(samples, -1, 1) * 32767).astype(np.int16)
    with wave.open(path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(pcm.tobytes())


def storyteller(samples, sr, semitones):
    """Lower the pitch, keep the pace, add warmth and a small room."""
    ratio = 2 ** (-float(semitones) / 12)
    with tempfile.TemporaryDirectory() as tmp:
        raw, done = os.path.join(tmp, "raw.wav"), os.path.join(tmp, "done.wav")
        write_wav(raw, samples, sr)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af",
                        f"asetrate={sr * ratio:.0f},aresample={sr},atempo={1 / ratio:.5f},"
                        "equalizer=f=160:t=q:w=1:g=3,equalizer=f=3500:t=q:w=1.5:g=-2,aecho=0.8:0.5:32|57:0.10|0.06", done], check=True)
        with wave.open(done) as w:
            return np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768


def child(samples, sr, semitones=5):
    """A child's voice from Kokoro's female Hindi voice: higher pitch and formants, same pace, a little room."""
    ratio = 2 ** (float(semitones) / 12)
    with tempfile.TemporaryDirectory() as tmp:
        raw, done = os.path.join(tmp, "raw.wav"), os.path.join(tmp, "done.wav")
        write_wav(raw, samples, sr)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af",
                        f"asetrate={sr * ratio:.0f},aresample={sr},atempo={1 / ratio:.5f},"
                        "highpass=f=180,aecho=0.8:0.4:28:0.08", done], check=True)
        with wave.open(done) as w:
            return np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768


# Who can speak a line. A line in lines.json is either plain text (the narrator) or
# {"text": ..., "voice": "girl"} for one of the children.
CAST = {"girl": {"sid": 31, "speed": 1.0}, "boy": {"sid": 32, "speed": 1.05}}


def synth(model_dir, lines_path, out_dir, voice="33", speed="0.95", semitones="2"):
    import sherpa_onnx as so

    d = model_dir
    tts = so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(kokoro=so.OfflineTtsKokoroModelConfig(
        model=f"{d}/model.onnx", voices=f"{d}/voices.bin", tokens=f"{d}/tokens.txt", data_dir=f"{d}/espeak-ng-data",
        dict_dir=f"{d}/dict", lexicon=f"{d}/lexicon-us-en.txt,{d}/lexicon-zh.txt", lang="hi"), num_threads=4)))
    os.makedirs(out_dir, exist_ok=True)
    durations = []
    sr = 24000
    for i, line in enumerate(json.load(open(lines_path))):
        who = line.get("voice") if isinstance(line, dict) else None
        text = line["text"] if isinstance(line, dict) else line
        if not text.strip():  # a silent beat, such as a child's speech bubble
            write_wav(f"{out_dir}/line-{i:02d}.wav", np.zeros(1, dtype=np.float32), sr)
            durations.append(0)
            print(f"line {i}: silent")
            continue
        cast = CAST.get(who)
        a = tts.generate(speakable(text), sid=cast["sid"] if cast else int(voice), speed=cast["speed"] if cast else float(speed))
        sr = a.sample_rate
        x = np.asarray(a.samples, dtype=np.float32)
        if cast:
            x = child(x, a.sample_rate)
        elif float(semitones):
            x = storyteller(x, a.sample_rate, semitones)
        nz = np.flatnonzero(np.abs(x) > 0.01)
        if len(nz):
            x = x[max(0, nz[0] - 600): nz[-1] + 2400]  # trim silence, keep a short tail
        peak = np.abs(x).max() or 1
        x = x / peak * 0.89
        write_wav(f"{out_dir}/line-{i:02d}.wav", x, a.sample_rate)
        durations.append(round(LEAD + len(x) / a.sample_rate, 3))
        print(f"line {i}: {durations[-1]:.2f} s")
    json.dump({"durations": durations, "sample_rate": sr, "voice": int(voice)}, open(f"{out_dir}/durations.json", "w"))


def assemble(timeline_path, out_dir, out_path):
    tl = json.load(open(timeline_path))
    sr = json.load(open(f"{out_dir}/durations.json"))["sample_rate"]
    track = np.zeros(int(tl["duration"] * sr) + sr)
    for i, line in enumerate(tl["lines"]):
        with wave.open(f"{out_dir}/line-{i:02d}.wav") as w:
            x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
        at = int((line["start"] + LEAD) * sr)
        track[at: at + len(x)] += x[: len(track) - at]
    write_wav(out_path, track, sr)
    print(f"{out_path}: {tl['duration']:.1f} s")


if __name__ == "__main__":
    cmd, *rest = sys.argv[1:]
    {"synth": synth, "assemble": assemble}[cmd](*rest)
