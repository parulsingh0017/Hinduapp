"""
Narration in a cloned human voice, with F5-Hindi (SPRINGLab/F5-Hindi-24KHz, CC-BY-4.0: credit
"Voice model: F5-Hindi by SPRINGLab"). A drop-in for narrate.py, used by
`npm run social:reel -- <dir> --clone <voice dir>`.

    python3 narrate_clone.py synth <voice_dir> <lines.json> <out_dir>
    python3 narrate_clone.py assemble <timeline.json> <out_dir> <narration.wav>

<voice_dir> holds the speakers' samples, which stay out of git because they are real people's voices:
    rishi.wav + rishi.txt      about 10 s of the narrator speaking Hindi, and exactly what he says
    girl.wav  + girl.txt       a sample of the girl's voice, and what she says
    lines/*.wav                optional real recordings of whole lines, used as they are; the file
                               lines/index.json maps each line's text to its file

Each narrator sentence is generated in one take, transcribed with Whisper, and regenerated (up to
three tries) if words are missing; the best take is kept. Sentences are then cut back into their
caption beats at the quietest points, as in narrate.py.
Needs torch, f5-tts and transformers (a separate environment from Kokoro's), and ffmpeg.
"""
import difflib
import hashlib
import json
import os
import re
import sys
import wave

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from narrate import LEAD, assemble, polish, split_at_pauses, trim, write_wav  # noqa: E402

# A trailing "…" carries on into the next sentence: this model can't say one word on its own.
SENTENCE_END = ("।", "!", "?")

SR = 24000


def spoken(text):
    # "!" and "?" read as cues to perform: the voice gets plain stops (the screen keeps them).
    return re.sub(r"\s+", " ", text.replace("|", " ").replace("—", ",").replace("…", ",").replace("!", "।").replace("?", "।")).strip(" ,")


def norm(text):
    """Compare words, not spelling details Whisper itself gets wrong (nasal marks, nukta, vowel length)."""
    t = re.sub(r"[^\u0900-\u0963\u0966-\u097F ]", " ", text)  # Devanagari letters only: drop । and ॥
    for a, b in [("ँ", "ं"), ("़", ""), ("ी", "ि"), ("ू", "ु"), ("ं", ""), ("ॉ", "ा")]:
        t = t.replace(a, b)
    return re.sub(r"\s+", " ", t).strip()


def load(path):
    import soundfile as sf
    x, sr = sf.read(path, dtype="float32")
    if x.ndim > 1:
        x = x.mean(axis=1)
    if sr != SR:
        import librosa
        x = librosa.resample(x, orig_sr=sr, target_sr=SR)
    return x


def pitch_spread(x, sr):
    """How much the pitch moves (5th to 95th percentile, in semitones): higher is livelier."""
    import pyworld
    f0, _ = pyworld.harvest(np.asarray(x, dtype=np.float64), sr, f0_floor=60, f0_ceil=500, frame_period=10)
    v = f0[f0 > 0]
    return float(12 * np.log2(np.percentile(v, 95) / np.percentile(v, 5))) if len(v) > 20 else 0.0


# CLONE_EQ=note: the chain the Nachiketa reel used to brighten a dull phone voice note (applied after the cache)
EQ = {"note": "highpass=f=75,equalizer=f=280:t=q:w=1:g=-2,equalizer=f=2200:t=q:w=0.7:g=6,highshelf=f=4000:g=6,"
              "aexciter=amount=1.6:drive=6:freq=5500,acompressor=threshold=0.09:ratio=2.2:attack=8:release=120"}


def synth(voice_dir, lines_path, out_dir):
    import torch
    from f5_tts.api import F5TTS
    from huggingface_hub import hf_hub_download
    from transformers import pipeline

    torch.set_num_threads(os.cpu_count() or 4)
    tts = F5TTS(model="F5TTS_Small", ckpt_file=hf_hub_download("SPRINGLab/F5-Hindi-24KHz", "model_2500000.safetensors"),
                vocab_file=hf_hub_download("SPRINGLab/F5-Hindi-24KHz", "vocab.txt"),
                vocoder_local_path=os.path.dirname(hf_hub_download("charactr/vocos-mel-24khz", "config.yaml")), device="cpu")
    asr = pipeline("automatic-speech-recognition", model="openai/whisper-large-v3-turbo", dtype=torch.float32, device="cpu")
    # Every <name>.wav with its <name>.txt in the folder is a speaker: rishi, girl, and the temple series' chacha and
    # pinky. A line whose voice has no sample of its own is spoken by the rishi.
    ref = {f[:-4]: (os.path.join(voice_dir, f), open(os.path.join(voice_dir, f[:-4] + ".txt")).read().strip())
           for f in sorted(os.listdir(voice_dir)) if f.endswith(".wav") and os.path.exists(os.path.join(voice_dir, f[:-4] + ".txt"))}
    recorded = {}
    idx = os.path.join(voice_dir, "lines", "index.json")
    if os.path.exists(idx):
        recorded = {norm(k): os.path.join(voice_dir, "lines", v) for k, v in json.load(open(idx)).items()}

    # Takes are cached by voice sample, text and speed, so a re-render only regenerates the lines that changed.
    cache_dir = os.path.join(voice_dir, "cache")
    os.makedirs(cache_dir, exist_ok=True)

    def take(who, text, speed):
        """Generate, check with Whisper, retry on missing words; keep the best take."""
        key = hashlib.sha1(json.dumps([open(ref[who][0], "rb").read().hex()[:4096], ref[who][1], text, speed, "v4-faithful" if os.environ.get("CLONE_FAITHFUL") == "1" else "v3-calm", os.environ.get("CLONE_EXPRESSIVE", ""), os.environ.get("CLONE_NFE", "32")]).encode()).hexdigest()[:16]
        hit = os.path.join(cache_dir, f"{key}.npz")
        # A cached take that scored below CLONE_RETAKE (default 0.6) is done again, with fresh seeds.
        retake = False
        if os.path.exists(hit):
            c = np.load(hit)
            if float(c["score"]) >= float(os.environ.get("CLONE_RETAKE", "0.6")):
                print(f"   cached: {float(c['score']):.2f}")
                return c["wav"], float(c["score"])
            print(f"   cached take scored {float(c['score']):.2f}: retaking")
            retake = True
        best, best_score, takes = None, -1, []
        expressive = os.environ.get("CLONE_EXPRESSIVE") == "1"
        faithful = os.environ.get("CLONE_FAITHFUL") == "1"
        # CLONE_NFE (default 32) and CLONE_TRIES (default 3) trade quality for speed on a CPU; CLONE_GOOD is the
        # Whisper match that ends the retries early (default 0.88).
        for attempt in range(int(os.environ.get("CLONE_TRIES", "3"))):
            # CLONE_FAITHFUL=1 feeds the model exactly what the Nachiketa reel did: the line with its own
            # punctuation ("!", "?", "…" and commas are the cues for rise and fall), a single-space lead-in,
            # and the same pace on every take. The calm mode (stops for "!" and "?", slower retries) flattens
            # a storyteller; it exists only for the banter characters, who sounded over-acted.
            gen = (" " + re.sub(r"\s+", " ", text.replace("|", " ")).strip()) if faithful else (" , , " + spoken(text))
            wav, sr, _ = tts.infer(ref_file=ref[who][0], ref_text=ref[who][1], gen_text=gen,  # a lead-in pause: the model swallows the first half-second, so it swallows silence, not "पिंकी!"
                                  
                                   nfe_step=int(os.environ.get("CLONE_NFE", "32")), speed=speed if faithful else max(0.6, speed - 0.08 * attempt), remove_silence=False,
                                   seed=(2000 if retake else (100 if faithful else 1000)) + attempt)
            heard = asr({"raw": np.asarray(wav, dtype=np.float32), "sampling_rate": sr},
                        generate_kwargs={"language": "hindi", "task": "transcribe"})["text"]
            score = difflib.SequenceMatcher(None, norm(text), norm(heard)).ratio()
            # The model sometimes swallows the first word ("तभी"): the first and last words must be heard.
            want, got = norm(text).split(), norm(heard).split()
            near = lambda w, ws: any(difflib.SequenceMatcher(None, w, g).ratio() >= 0.6 for g in ws)  # Whisper misspells (सूरच, और for ओर)
            # Count repeats too: "बिना तेल, बिना बाती" heard as "तेल बिना बाती" is a missing word.
            pool, missing = list(got), []
            # Whisper writes numbers as digits ("बारह हज़ार" → "12,000") and splits or joins words ("किलो मीटर",
            # "बाप्रे"): a number word counts as heard if the transcript has digits, any word if it appears inside
            # the transcript with the spaces taken out.
            # Hindi number words 1-100 and the big units, in norm() spelling (no nasal marks or nukta, short i and u)
            NUM = set(norm(" ".join("""एक दो तीन चार पांच छह सात आठ नौ दस ग्यारह बारह तेरह चौदह पंद्रह सोलह सत्रह अठारह उन्नीस बीस
                इक्कीस बाईस तेईस चौबीस पच्चीस छब्बीस सत्ताईस अट्ठाईस उनतीस तीस इकतीस बत्तीस तैंतीस चौंतीस पैंतीस छत्तीस
                सैंतीस अड़तीस उनतालीस चालीस इकतालीस बयालीस तैंतालीस चवालीस पैंतालीस छियालीस सैंतालीस अड़तालीस उनचास पचास
                इक्यावन बावन तिरपन चौवन पचपन छप्पन सत्तावन अट्ठावन उनसठ साठ इकसठ बासठ तिरसठ चौंसठ पैंसठ छियासठ सड़सठ
                अड़सठ उनहत्तर सत्तर इकहत्तर बहत्तर तिहत्तर चौहत्तर पचहत्तर छिहत्तर सतहत्तर अठहत्तर उन्यासी अस्सी इक्यासी
                बयासी तिरासी चौरासी पचासी छियासी सत्तासी अट्ठासी नवासी नब्बे इक्यानवे बानवे तिरानवे चौरानवे पंचानवे छियानवे
                सत्तानवे अट्ठानवे निन्यानवे सौ हज़ार लाख करोड़ प्रतिशत""".split())).split())
            # words Whisper writes in English letters ("duplicate", "WhatsApp") count against the missing ones
            latin = len(re.findall(r"[A-Za-z]+", heard))
            has_digits = bool(re.search(r"[0-9०-९]", heard))
            joined = "".join(got)
            for w in want:
                if (has_digits and w in NUM) or (len(w) >= 2 and w in joined):
                    continue
                match = next((g for g in pool if difflib.SequenceMatcher(None, w, g).ratio() >= 0.6), None)
                if match is not None:
                    pool.remove(match)
                elif len(w) >= 2:
                    missing.append(w)
            missing = missing[latin:] if latin else missing
            if missing:
                print(f"   missing words: {missing}")
            if want and got and (missing or not near(want[0], got[:2]) or not near(want[-1], got[-2:])):
                score = min(score, 0.55)
            print(f"   try {attempt + 1}: {score:.2f} heard «{heard.strip()}»")
            takes.append((score, np.asarray(wav, dtype=np.float32)))
            if score > best_score:
                best, best_score = np.asarray(wav, dtype=np.float32), score
            if expressive:
                # CLONE_EXPRESSIVE=1: always at least two takes; stop early only on a near-perfect one
                if attempt >= 1 and best_score >= 0.97:
                    break
            elif score >= float(os.environ.get("CLONE_GOOD", "0.88")):
                break
        if expressive and len(takes) > 1:
            # among the clearest takes, the one whose pitch moves most: lively, not flat ("nobody forgives a flat voice")
            clear = [w for sc, w in takes if sc >= best_score - 0.015]
            best = max(clear, key=lambda w: pitch_spread(w, SR))
            print(f"   kept the liveliest of {len(clear)} clear takes: spread {pitch_spread(best, SR):.1f} semitones")
        np.savez(hit, wav=best, score=best_score)
        return best, best_score

    os.makedirs(out_dir, exist_ok=True)
    lines = json.load(open(lines_path))
    pieces, leads, report = [None] * len(lines), [0.0] * len(lines), []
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
            who = first["voice"]
            if norm(text0) in recorded:  # a real recording of this exact line: use it as it is
                x = trim(load(recorded[norm(text0)]), SR)
                print(f"line {grp[0]}: {who}, real recording")
            else:
                print(f"line {grp[0]}: {who}, cloned: {text0}")
                # A line with a mood uses that character's sample for the mood (chacha-excited.wav), when there is one.
                speaker = f"{who}-{first['mood']}" if first.get("mood") and f"{who}-{first['mood']}" in ref else who
                # The model guesses each line's length from the sample's pace and comes up short on brief,
                # exclamatory lines, swallowing the first words ("चल पिंकी" → "की"). Short lines get a slower pace.
                nw = len(text0.split())
                pace = 0.75 if nw <= 6 else 0.85 if nw <= 9 else (0.95 if os.environ.get("CLONE_FAITHFUL") == "1" else 0.9)  # Nachiketa: .95
                x, score = take(speaker if speaker in ref else "rishi", text0, pace)
                # A mood sample that fails (words dropped) falls back to the character's main sample.
                if speaker != who and score < 0.6 and who in ref:
                    x2, score2 = take(who, text0, pace)
                    if score2 > score:
                        x, score = x2, score2
                x = trim(x, SR); report.append((text0, score))
                # CLONE_SPEEDUP=1 speeds slowed lines back up. Off by default: it made words sound rushed.
                if pace < 1.0 and os.environ.get("CLONE_SPEEDUP") == "1":
                    import subprocess, tempfile
                    from animate_voice import read, write
                    with tempfile.TemporaryDirectory() as tmp:
                        a, b = os.path.join(tmp, "a.wav"), os.path.join(tmp, "b.wav")
                        write(a, x, SR)
                        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", a, "-af", f"atempo={1 + (1 - pace) * 0.6:.3f}", b], check=True)
                        x = trim(read(b)[0], SR)
                if os.environ.get("CLONE_EQ") in EQ:
                    import subprocess, tempfile
                    from animate_voice import read, write
                    with tempfile.TemporaryDirectory() as tmp:
                        a, b = os.path.join(tmp, "a.wav"), os.path.join(tmp, "b.wav")
                        write(a, x / (np.abs(x).max() or 1) * 0.7, SR)
                        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", a, "-af", EQ[os.environ["CLONE_EQ"]], b], check=True)
                        x = trim(read(b)[0], SR)
                # CLONE_ROOM=0.12 puts every cloned voice in the same small room (a short early-reflection tail), so
                # two voices cloned from different phone recordings sound like people in one place.
                wet = float(os.environ.get("CLONE_ROOM", "0"))
                if wet > 0:
                    rr = np.random.default_rng(5)
                    ir = rr.standard_normal(int(0.22 * SR)) * np.exp(-np.arange(int(0.22 * SR)) / (0.05 * SR))
                    ir[: int(0.008 * SR)] = 0
                    tail = np.convolve(x, ir / np.abs(ir).sum() * 6)[: len(x) + int(0.12 * SR)]
                    x = np.concatenate([x, np.zeros(len(tail) - len(x))]) + wet * tail
                    x = trim(x, SR)
                # CLONE_ANIMATE=chacha=1.8:1.5:1.07 livens a character cloned from a calm sample: wider pitch swings,
                # a little higher and quicker (animate_voice.py). Applied after the cache, so no re-cloning is needed.
                for spec in filter(None, os.environ.get("CLONE_ANIMATE", "").split(",")):
                    name, _, params = spec.partition("=")
                    if name == who:
                        from animate_voice import animate, finish
                        k, st, tempo = (list(map(float, params.split(":"))) + [1.7, 1.5, 1.06])[:3] if params else (1.7, 1.5, 1.06)
                        x = trim(finish(animate(x, SR, k, st), SR, tempo), SR)
            pieces[grp[0]] = x / (np.abs(x).max() or 1) * 0.89
            leads[grp[0]] = LEAD
            continue
        texts = [lines[i] for i in grp]
        print(f"line {grp[0]}-{grp[-1]}: {' '.join(texts)}")
        x, score = take("rishi", " ".join(texts), 0.9)
        report.append((" ".join(texts), score))
        x = trim(polish(x, SR), SR)
        x = x / (np.abs(x).max() or 1) * 0.89
        weights = [max(1, len(spoken(t).replace(" ", ""))) for t in texts]
        for k, (i, part) in enumerate(zip(grp, split_at_pauses(x, SR, weights))):
            pieces[i] = part
            leads[i] = LEAD if k == 0 else 0.0

    durations = []
    for i, x in enumerate(pieces):
        write_wav(f"{out_dir}/line-{i:02d}.wav", x, SR)
        durations.append(round(leads[i] + len(x) / SR, 3) if len(x) > 1 else 0)
    json.dump({"durations": durations, "leads": leads, "sample_rate": SR, "voice": "clone"}, open(f"{out_dir}/durations.json", "w"))
    json.dump([{"text": t, "match": round(s, 2)} for t, s in report], open(f"{out_dir}/check.json", "w"), ensure_ascii=False, indent=1)
    weak = [t for t, s in report if s < 0.88]
    print(f"Whisper check: {len(report) - len(weak)}/{len(report)} sentences heard as written" + (f"; listen to: {weak}" if weak else ""))


if __name__ == "__main__":
    cmd, *rest = sys.argv[1:]
    {"synth": synth, "assemble": assemble}[cmd](*rest)
