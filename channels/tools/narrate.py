"""
Narrate an episode's script.json in the founder's cloned voice.

    <tts-venv>/bin/python narrate.py <episode dir> [--ref voice/ref_founder.wav]

- Each beat's `text` is spoken with Chatterbox Multilingual (MIT, Hindi). It adds an inaudible watermark
  that marks the audio as AI-made; keep it on.
- Whisper (faster-whisper large-v3-turbo) transcribes every take with word times:
  - the take is cut just after the last expected word, because Chatterbox often babbles a few extra
    syllables at the end;
  - it is regenerated, up to 3 tries, if words are missing.
- Takes are cached by (reference, text, settings), so editing one beat only regenerates that beat.

Output, in <episode>/out/:
- voice.wav: the whole narration, 24 kHz mono;
- timeline.json: start and end of each beat, used by index.html for captions and scene timing;
- check.json: what Whisper heard for each beat and the match score. Listen to anything under 0.85.
"""
import difflib, hashlib, json, os, re, sys

import numpy as np
import soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
SR = 24000
GAP_PHRASE = 0.2     # between beats inside one thought
GAP_SENTENCE = 0.42   # after a beat that ends a sentence
LEAD_IN = 0.6


def norm(t):
    t = re.sub(r"[^\u0900-\u0963\u0966-\u097Fa-zA-Z0-9 ]", " ", t.lower())
    for a, b in [("ँ", "ं"), ("़", ""), ("ी", "ि"), ("ू", "ु"), ("ं", ""), ("ॉ", "ा"), ("ै", "े"), ("ौ", "ो")]:
        t = t.replace(a, b)
    return re.sub(r"\s+", " ", t).strip()


def spoken(t):
    """What is sent to the TTS: drop quote marks and dashes that make it stumble."""
    t = t.replace("—", ", ").replace("…", ", ").replace("'", "").replace('"', "").replace("‘", "").replace("’", "")
    return re.sub(r"\s+", " ", t).strip()


def stretch(x, tempo, semitones=0.0):
    """Speed up without changing pitch (atempo); optionally lift the pitch by a few semitones."""
    import subprocess, tempfile
    p = 2 ** (semitones / 12)
    af = f"atempo={tempo}" if not semitones else f"asetrate={int(SR * p)},aresample={SR},atempo={tempo / p:.5f}"
    with tempfile.TemporaryDirectory() as d:
        a, b = os.path.join(d, "a.wav"), os.path.join(d, "b.wav")
        sf.write(a, x, SR)
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", a, "-af", af, b], check=True)
        y, _ = sf.read(b, dtype="float32")
    return y


def to16k(x):
    """Whisper expects 16 kHz audio when given an array."""
    n = int(len(x) * 16000 / SR)
    return np.interp(np.linspace(0, len(x) - 1, n), np.arange(len(x)), x).astype(np.float32)


def childlike(x, c):
    """Make the voice sound like a young child: raise the pitch and shorten the vocal tract (formants),
    with Praat's Change Gender. c = {"pitch": median Hz, "formant": ratio, "range": pitch-range factor}."""
    import parselmouth
    from parselmouth.praat import call
    snd = parselmouth.Sound(x.astype(np.float64), sampling_frequency=SR)
    out = call(snd, "Change gender", 75, 600, float(c.get("formant", 1.17)), float(c.get("pitch", 320)),
               float(c.get("range", 1.3)), 1.0)
    y = out.values[0].astype(np.float32)
    return y / (np.abs(y).max() or 1) * 0.9


def main():
    ep = os.path.abspath(sys.argv[1])
    ref = os.path.join(HERE, "..", "voice", "ref_founder.wav")
    if "--ref" in sys.argv:
        ref = sys.argv[sys.argv.index("--ref") + 1]
    script = json.load(open(os.path.join(ep, "script.json")))
    out = os.path.join(ep, "out")
    cache = os.path.join(HERE, "..", "voice", "cache")
    os.makedirs(out, exist_ok=True)
    os.makedirs(cache, exist_ok=True)
    s = script.get("voice", {})
    ex, cfg, temp = s.get("exaggeration", 0.5), s.get("cfg_weight", 0.4), s.get("temperature", 0.7)
    tempo = float(s.get("tempo", 1.0))  # faster delivery without changing pitch (ffmpeg atempo)
    lift = float(s.get("pitch", 0.0))   # a small lift in semitones: the same voice, a little brighter
    child = s.get("child")              # e.g. {"pitch": 320, "formant": 1.17}: the narrator is a small child
    # engine "f5": clone a real recording with F5-Hindi instead of Chatterbox. "ref": "pinky" means
    # channels/voice/pinky.wav (10–15 s of the person speaking Hindi) and pinky.txt (exactly what they say).
    engine = s.get("engine", "chatterbox")
    if engine == "f5":
        name = s.get("ref", "pinky")
        ref = os.path.join(HERE, "..", "voice", name + ".wav")
        ref_text = open(os.path.join(HERE, "..", "voice", name + ".txt")).read().strip()
    ref_sig = hashlib.sha1(open(ref, "rb").read()).hexdigest()[:12] + ("" if engine == "chatterbox" else ":" + engine)
    # Several speakers (F5 only): script["voices"] = {"baby": {"ref": "bachcha_tight"}, "maa": {"ref": "maa"}} and
    # each beat says "who". A beat without "who" uses the first voice.
    voices = {}
    for who, v in (script.get("voices") or {}).items():
        w = os.path.join(HERE, "..", "voice", v["ref"] + ".wav")
        voices[who] = {"ref": w, "text": open(os.path.join(HERE, "..", "voice", v["ref"] + ".txt")).read().strip(),
                       "speed": float(v.get("speed", s.get("speed", 1.0))),
                       "sig": hashlib.sha1(open(w, "rb").read()).hexdigest()[:12] + ":f5:" + str(v.get("speed", ""))}
    if voices:
        engine = "f5"
    cur = {"who": None}

    import torch
    from chatterbox.mtl_tts import ChatterboxMultilingualTTS
    from faster_whisper import WhisperModel
    torch.set_num_threads(os.cpu_count() or 4)
    tts = None
    asr = WhisperModel("large-v3-turbo", device="cpu", compute_type="int8")

    f5 = None

    def take(text, seed):
        nonlocal tts, f5
        if engine == "f5":
            import subprocess, tempfile, librosa
            if f5 is None:
                py = os.environ.get("F5_PYTHON", "/home/user/f5-venv/bin/python")
                f5 = subprocess.Popen([py, os.path.join(HERE, "f5_server.py")], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True)
                while f5.stdout.readline().strip() != "ready":
                    pass
            out = tempfile.mktemp(suffix=".wav")
            vo = voices.get(cur["who"]) if voices else None
            f5.stdin.write(json.dumps({"ref_wav": vo["ref"] if vo else ref, "ref_text": vo["text"] if vo else ref_text, "text": spoken(text),
                                       "seed": seed, "speed": vo["speed"] if vo else float(s.get("speed", 1.0)),
                                       "nfe": int(s.get("nfe", 32)), "out": out}) + "\n")
            f5.stdin.flush()
            ans = ""
            while not (ans == "ok" or ans.startswith("error:")):   # F5 prints its own progress lines too
                line = f5.stdout.readline()
                if not line:
                    raise RuntimeError("F5 helper stopped")
                ans = line.strip()
            if ans != "ok":
                raise RuntimeError("F5: " + ans)
            y, sr = sf.read(out, dtype="float32"); os.remove(out)
            if sr != SR:
                y = librosa.resample(y, orig_sr=sr, target_sr=SR)
            return y.astype(np.float32)
        if tts is None:
            tts = ChatterboxMultilingualTTS.from_pretrained(device="cpu")
        torch.manual_seed(seed)
        w = tts.generate(spoken(text), language_id="hi", audio_prompt_path=ref,
                         exaggeration=ex, cfg_weight=cfg, temperature=temp)
        return w.squeeze().numpy().astype(np.float32)

    def check(x, text):
        segs, _ = asr.transcribe(to16k(x), language="hi", word_timestamps=True, beam_size=5)
        words = [w for sg in segs for w in (sg.words or [])]
        heard = " ".join(w.word.strip() for w in words)
        want = norm(text).split()
        score = difflib.SequenceMatcher(None, norm(text), norm(heard)).ratio()
        # Cut after the word that best matches the expected last word, searching from the end of the
        # expected length (Whisper's word count roughly tracks ours).
        end = None
        if words and want:
            last = want[-1]
            best = (0.0, None)
            for i, w in enumerate(words):
                r = difflib.SequenceMatcher(None, last, norm(w.word)).ratio()
                pos_ok = i >= max(0, len(want) - 4)
                if pos_ok and r >= best[0] and r >= 0.5:
                    best = (r, w.end)
                    if i >= len(want) - 1 and r >= 0.8:
                        break
            end = best[1]
        # A cloned take can start with words that aren't ours (F5 sometimes repeats the end of its reference
        # clip): start the take at the first heard word that matches our first word.
        start = None
        sim = lambda a, b: difflib.SequenceMatcher(None, a, norm(b)).ratio() >= 0.6
        if words and want:
            # Anchor on our first word; if the model swallowed it (short words like "और", "तो" often go), on the second.
            hit = next((i for i, w in enumerate(words[:6]) if sim(want[0], w.word)), None)
            if hit is None and len(want) > 1:
                hit = next((i for i, w in enumerate(words[:7]) if sim(want[1], w.word)), None)
            if hit:
                start = max(0.0, words[hit].start - 0.06)
        return score, heard, end, start

    timeline, report, pieces, t = [], [], [], LEAD_IN
    for i, beat in enumerate(script["beats"]):
        text = beat.get("say", beat["text"]).strip()
        if not text:
            dur = beat.get("hold", 1.2)
            timeline.append({"i": i, "start": round(t, 3), "end": round(t + dur, 3)})
            pieces.append((t, np.zeros(1, np.float32)))
            t += dur
            continue
        retake = int(beat.get("retake", 0))  # bump to force a fresh take of just this beat
        cur["who"] = beat.get("who") or (next(iter(voices)) if voices else None)
        sig = voices[cur["who"]]["sig"] if voices else ref_sig
        key = hashlib.sha1(json.dumps([sig, text, ex, cfg, temp, 2] + ([retake] if retake else [])).encode()).hexdigest()[:16]
        hit = os.path.join(cache, key + ".npz")
        if os.path.exists(hit):
            c = np.load(hit)
            x, score, heard = c["wav"], float(c["score"]), str(c["heard"])
            print(f"[{i:02d}] cached {score:.2f}  {text}", flush=True)
        else:
            best = None
            for attempt in range(3):
                raw = take(text, 101 + attempt * 17 + i + 1000 * retake)
                score, heard, end, start = check(raw, text)
                cut = raw
                if start:
                    k0 = int(start * SR)
                    raw = raw[k0:]
                    end = end - start if end is not None and end > start else end
                    cut = raw
                    score, heard, end, _ = check(raw, text)
                if end is not None:
                    cut = raw[: min(len(raw), int((end + 0.14) * SR))]
                    # Fade the cut so it never clicks.
                    n = min(len(cut), int(0.06 * SR))
                    cut = cut.copy(); cut[-n:] *= np.linspace(1, 0, n, dtype=np.float32)
                print(f"[{i:02d}] try {attempt + 1}: {score:.2f} «{heard}»", flush=True)
                if best is None or score > best[1]:
                    best = (cut, score, heard)
                if score >= 0.85:
                    break
            x, score, heard = best
            np.savez(hit, wav=x, score=score, heard=heard)
        # Trim leading silence and normalise each beat.
        a = np.abs(x)
        on = np.argmax(a > 0.02 * a.max()) if a.max() > 0 else 0
        x = x[max(0, on - int(0.03 * SR)):]
        x = x / (np.abs(x).max() or 1) * 0.9
        if child:
            x = childlike(x, child)
        if tempo != 1.0 or lift:
            x = stretch(x, tempo, lift)
        start = t
        # Word start times (for one-word-at-a-time captions), from the final audio.
        segs, _ = asr.transcribe(to16k(x), language="hi", word_timestamps=True, beam_size=1)
        heardw = [w for sg in segs for w in (sg.words or [])]
        wt = [round(start + w.start, 3) for w in heardw]
        # Captions show what was actually said: walk the line's own (correctly spelled) words in order and keep
        # each one only if the take really has it, timed to when it is said. Words the voice dropped are left out.
        cap = beat.get("text", text).split()
        spoken, j = [], 0
        for wd in cap:
            nw = norm(wd)
            if not nw:
                continue
            best = None
            for k in range(j, min(j + 4, len(heardw))):
                r = difflib.SequenceMatcher(None, nw, norm(heardw[k].word)).ratio()
                if r >= 0.5 and (best is None or r > best[1]):
                    best = (k, r)
            if best:
                spoken.append([wd, round(start + heardw[best[0]].start, 3)])
                j = best[0] + 1
        t += len(x) / SR
        timeline.append({"i": i, "start": round(start, 3), "end": round(t, 3), "words": wt, "spoken": spoken})
        pieces.append((start, x))
        report.append({"i": i, "text": text, "heard": heard, "match": round(score, 2)})
        ends_sentence = text.rstrip("\"'”").endswith(("।", "?", "!", "."))
        t += beat.get("pause", GAP_SENTENCE if ends_sentence else GAP_PHRASE)

    total = t + script.get("tail", 2.5)
    y = np.zeros(int(total * SR) + 1, np.float32)
    for start, x in pieces:
        k = int(start * SR)
        y[k:k + len(x)] += x
    sf.write(os.path.join(out, "voice.wav"), y, SR)
    json.dump({"duration": round(total, 3), "beats": timeline}, open(os.path.join(out, "timeline.json"), "w"), indent=1)
    json.dump(report, open(os.path.join(out, "check.json"), "w"), ensure_ascii=False, indent=1)
    weak = [r["i"] for r in report if r["match"] < 0.85]
    print(f"done: {total:.1f}s, {len(report) - len(weak)}/{len(report)} beats heard as written" + (f"; listen to beats {weak}" if weak else ""))


if __name__ == "__main__":
    main()
