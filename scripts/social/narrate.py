"""
Narration for story reels with Kokoro (Apache-2.0), offline. Used by `npm run social:reel -- <dir> --narrate`.

    python3 narrate.py synth <model_dir> <lines.json> <out_dir> [voice] [speed]
        Speaks the narrator a whole sentence at a time (natural intonation), cuts each sentence back
        into its caption beats at the quietest points, and writes out_dir/line-NN.wav per line and
        out_dir/durations.json. Children's lines use a child's voice. Needs ffmpeg.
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
CAST = {"girl": {"sid": 31, "speed": 1.0}, "boy": {"sid": 32, "speed": 1.05},
        # "Forward Chacha" in the temple-secrets series: the second male voice, quick and excited, at its own pitch.
        "chacha": {"sid": 34, "speed": 1.12, "semitones": 1},
        # Bunty, Chacha's 16-year-old nephew: the deeper male voice raised to sound young, quick and dry.
        "bunty": {"sid": 33, "speed": 1.12, "semitones": 3},
        # Pinky, Chacha's 17-year-old niece (temple series): cloned from a real voice; this is only the stand-in.
        "pinky": {"sid": 32, "speed": 1.1, "semitones": 2},
        # A storyteller (कथा series): cloned from a real voice; this is only the stand-in.
        "narrator": {"sid": 34, "speed": 1.0, "semitones": 0}}


def polish(samples, sr):
    """A little warmth and room for the narrator. No pitch shifting: it adds a metallic edge."""
    with tempfile.TemporaryDirectory() as tmp:
        raw, done = os.path.join(tmp, "raw.wav"), os.path.join(tmp, "done.wav")
        write_wav(raw, samples, sr)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af",
                        "highpass=f=60,equalizer=f=150:t=q:w=1:g=2.5,equalizer=f=3500:t=q:w=1.5:g=-1.5,aecho=0.8:0.3:24:0.05", done], check=True)
        with wave.open(done) as w:
            return np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768


def trim(x, sr):
    nz = np.flatnonzero(np.abs(x) > 0.01)
    return x[max(0, nz[0] - int(0.025 * sr)): nz[-1] + int(0.1 * sr)] if len(nz) else x


def split_at_pauses(x, sr, weights):
    """Cut one sentence's audio into len(weights) pieces, each near its share of the length,
    moved to the quietest moment within 0.4 s so no cut falls inside a word."""
    frame = int(0.02 * sr)
    energy = np.array([np.mean(x[i:i + frame] ** 2) for i in range(0, max(1, len(x) - frame), frame)])
    total, cuts, acc = sum(weights), [0], 0
    for w in weights[:-1]:
        acc += w
        target = int(len(energy) * acc / total)
        lo, hi = max(cuts[-1] // frame + 1, target - 20), min(len(energy) - 1, target + 20)
        best = lo + int(np.argmin(energy[lo:hi])) if hi > lo else target
        cuts.append(best * frame)
    cuts.append(len(x))
    return [x[cuts[i]:cuts[i + 1]] for i in range(len(weights))]


# Who can speak a line. A line in lines.json is either plain text (the narrator) or
# {"text": ..., "voice": "girl"} for one of the children.
CAST = {"girl": {"sid": 31, "speed": 1.0}, "boy": {"sid": 32, "speed": 1.05},
        # "Forward Chacha" in the temple-secrets series: the second male voice, quick and excited, at its own pitch.
        "chacha": {"sid": 34, "speed": 1.12, "semitones": 1},
        # Bunty, Chacha's 16-year-old nephew: the deeper male voice raised to sound young, quick and dry.
        "bunty": {"sid": 33, "speed": 1.12, "semitones": 3},
        # Pinky, Chacha's 17-year-old niece (temple series): cloned from a real voice; this is only the stand-in.
        "pinky": {"sid": 32, "speed": 1.1, "semitones": 2},
        # A storyteller (कथा series): cloned from a real voice; this is only the stand-in.
        "narrator": {"sid": 34, "speed": 1.0, "semitones": 0}}
SENTENCE_END = ("।", "!", "?", "…")
# SOCIAL_NARRATOR=baby: the narrator is a small child (Kokoro's hf_alpha, raised about 4 semitones), meant to
# sound neither boy nor girl. Used by the baby-narrated pregnancy series.
# SOCIAL_BABY_SPEED: faster for the comic episodes (e.g. 1.02), which need a quicker, cheekier delivery.
BABY = {"sid": 31, "speed": float(os.environ.get("SOCIAL_BABY_SPEED", "0.9")), "semitones": 4} if os.environ.get("SOCIAL_NARRATOR") == "baby" else None


def synth(model_dir, lines_path, out_dir, voice="33", speed="0.95"):
    """Speak the narrator's lines a sentence at a time, then cut each sentence back into its caption
    beats. Spoken phrase by phrase, every fragment ended like a sentence, which is what sounded robotic."""
    import sherpa_onnx as so

    d = model_dir
    tts = so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(kokoro=so.OfflineTtsKokoroModelConfig(
        model=f"{d}/model.onnx", voices=f"{d}/voices.bin", tokens=f"{d}/tokens.txt", data_dir=f"{d}/espeak-ng-data",
        dict_dir=f"{d}/dict", lexicon=f"{d}/lexicon-us-en.txt,{d}/lexicon-zh.txt", lang="hi"), num_threads=4)))
    os.makedirs(out_dir, exist_ok=True)
    lines = json.load(open(lines_path))
    sr = 24000
    pieces, leads = [None] * len(lines), [0.0] * len(lines)

    # Group the narrator's lines into sentences; a child's line or a silent beat stands alone.
    groups, cur = [], []
    for i, line in enumerate(lines):
        text = line["text"] if isinstance(line, dict) else line
        if isinstance(line, dict) or not text.strip():
            if cur: groups.append(cur); cur = []
            groups.append([i])
            continue
        cur.append(i)
        if text.strip().rstrip('"”\'').endswith(SENTENCE_END):  # a closing quote still ends the sentence
            groups.append(cur); cur = []
    if cur: groups.append(cur)

    for grp in groups:
        first = lines[grp[0]]
        text0 = first["text"] if isinstance(first, dict) else first
        if not text0.strip():
            pieces[grp[0]] = np.zeros(1, dtype=np.float32)
            continue
        if isinstance(first, dict):
            cast = CAST[first["voice"]]
            a = tts.generate(speakable(text0), sid=cast["sid"], speed=cast["speed"])
            sr = a.sample_rate
            x = trim(child(np.asarray(a.samples, dtype=np.float32), sr, cast.get("semitones", 5)), sr)
            pieces[grp[0]] = x / (np.abs(x).max() or 1) * 0.89
            leads[grp[0]] = LEAD
            continue
        texts = [lines[i] for i in grp]
        if BABY:
            # A reel narrated by an unborn baby (docs/reels/maa-suno-na): every line in a small child's voice.
            a = tts.generate(speakable(" ".join(texts)), sid=BABY["sid"], speed=BABY["speed"])
            sr = a.sample_rate
            x = trim(child(np.asarray(a.samples, dtype=np.float32), sr, BABY["semitones"]), sr)
        else:
            a = tts.generate(speakable(" ".join(texts)), sid=int(voice), speed=float(speed))
            sr = a.sample_rate
            x = trim(polish(np.asarray(a.samples, dtype=np.float32), sr), sr)
        x = x / (np.abs(x).max() or 1) * 0.89
        weights = [max(1, len(speakable(t).replace(" ", ""))) for t in texts]
        for k, (i, part) in enumerate(zip(grp, split_at_pauses(x, sr, weights))):
            pieces[i] = part
            leads[i] = LEAD if k == 0 else 0.0

    # SOCIAL_CLONE_FOR=chacha: those characters' lines are spoken in the cloned Rishi voice (narrate_clone.py, F5-Hindi,
    # run in SOCIAL_CLONE_PYTHON with the samples in SOCIAL_CLONE_VOICES), while the narrator stays Kokoro's voice, so the
    # two never sound alike. Used by the temple-secrets series for Forward Chacha.
    clone_for = {w for w in os.environ.get("SOCIAL_CLONE_FOR", "").split(",") if w}
    picks = [i for i, l in enumerate(lines) if isinstance(l, dict) and l.get("voice") in clone_for]
    if picks:
        voices, py = os.environ["SOCIAL_CLONE_VOICES"], os.environ.get("SOCIAL_CLONE_PYTHON", "python3")
        sub_lines, sub_out = os.path.join(out_dir, "clone-lines.json"), os.path.join(out_dir, "clone")
        json.dump([lines[i] for i in picks], open(sub_lines, "w"), ensure_ascii=False)
        here = os.path.dirname(os.path.abspath(__file__))
        subprocess.run([py, "-I", os.path.join(here, "narrate_clone.py"), "synth", voices, sub_lines, sub_out], check=True)
        for k, i in enumerate(picks):
            with wave.open(f"{sub_out}/line-{k:02d}.wav") as w:
                x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
                if w.getframerate() != sr:
                    x = np.interp(np.arange(int(len(x) * sr / w.getframerate())) * w.getframerate() / sr, np.arange(len(x)), x).astype(np.float32)
            pieces[i], leads[i] = x, LEAD

    durations = []
    for i, x in enumerate(pieces):
        write_wav(f"{out_dir}/line-{i:02d}.wav", x, sr)
        durations.append(round(leads[i] + len(x) / sr, 3) if len(x) > 1 else 0)
        print(f"line {i}: {durations[-1]:.2f} s")
    json.dump({"durations": durations, "leads": leads, "sample_rate": sr, "voice": int(voice)}, open(f"{out_dir}/durations.json", "w"))


def assemble(timeline_path, out_dir, out_path):
    tl = json.load(open(timeline_path))
    meta = json.load(open(f"{out_dir}/durations.json"))
    sr, leads = meta["sample_rate"], meta.get("leads")
    track = np.zeros(int(tl["duration"] * sr) + sr)
    for i, line in enumerate(tl["lines"]):
        with wave.open(f"{out_dir}/line-{i:02d}.wav") as w:
            x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
        at = int((line["start"] + (leads[i] if leads else LEAD)) * sr)
        track[at: at + len(x)] += x[: len(track) - at]
    write_wav(out_path, track, sr)
    print(f"{out_path}: {tl['duration']:.1f} s")


if __name__ == "__main__":
    cmd, *rest = sys.argv[1:]
    {"synth": synth, "assemble": assemble}[cmd](*rest)
