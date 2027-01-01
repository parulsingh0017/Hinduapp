"""
Narration in a cloned human voice, with F5-Hindi (SPRINGLab/F5-Hindi-24KHz, CC-BY-4.0: credit
"Voice model: F5-Hindi by SPRINGLab"). A drop-in for narrate.py, used by
`npm run social:reel -- <dir> --clone <voice dir>`.

    python3 narrate_clone.py synth <voice_dir> <lines.json> <out_dir>
    python3 narrate_clone.py assemble <timeline.json> <out_dir> <narration.wav>

<voice_dir> holds the speakers' samples, which stay out of git because they are real people's voices:
    rishi.wav + rishi.txt      about 10 s of the narrator speaking Hindi, and exactly what he says
    girl.wav  + girl.txt       a sample of the girl's voice, and what she says
    boy.wav   + boy.txt        a sample of the boy's voice (may be the same child as the girl: he is lowered)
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
from narrate import LEAD, assemble, child, polish, split_at_pauses, trim, write_wav  # noqa: E402

# A trailing "…" carries on into the next sentence: this model can't say one word on its own.
SENTENCE_END = ("।", "!", "?")

SR = 24000
# Takes per sentence; the one whose words and sounds both match best is kept.
TAKES = int(os.environ.get("CLONE_TAKES", "4"))  # CLONE_TAKES=3 for the lean daily format
# Set CLONE_SEED to draw a fresh set of takes for lines that are still wrong (the cache keeps each set).
SEED = int(os.environ.get("CLONE_SEED", "0"))
# Children's lines, recorded by an adult or cloned (the model pulls a child's voice down toward an adult's), are
# moved to a 6-7 year old's pitch, pitch and formants together. The boy sits a little lower than the girl.
CHILD_PITCH = {"girl": 310, "boy": 265}


def to_child(x, who, tempo=1.0):
    import librosa
    f0, _, _ = librosa.pyin(x, fmin=120, fmax=700, sr=SR)
    now = float(np.nanmedian(f0)) if np.isfinite(f0).any() else CHILD_PITCH[who]
    st = 12 * np.log2(CHILD_PITCH[who] / now)
    if st < 0:  # already a child's pitch (a real child): leave the voice alone
        st = 0.0
    return child(x, SR, st, tempo=tempo) if abs(st) > 0.3 or tempo != 1.0 else x


def spoken(text):
    # Quotation marks have no sound in this model's training: left in, it invents one ("गए, "बस" → "gaye ta bas").
    text = re.sub(r"[\"“”‘’']", "", text)
    return re.sub(r"\s+", " ", text.replace("—", ",").replace("…", ",")).strip(" ,")


def norm(text):
    """Compare words, not spelling details Whisper itself gets wrong (nasal marks, nukta, vowel length)."""
    t = re.sub(r"[^\u0900-\u0963\u0966-\u097F ]", " ", text)  # Devanagari letters only: drop । and ॥
    for a, b in [("ऋ", "रि"), ("ृ", "्रि"), ("ँ", "ं"), ("़", ""), ("ी", "ि"), ("ू", "ु"), ("ं", ""), ("ॉ", "ा")]:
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
    # A phoneme recogniser checks the sounds (accent, stray syllables), which Whisper forgives.
    import librosa
    from pronounce_check import MODEL as PHONES, ipa, simplify, units
    from transformers import AutoProcessor, Wav2Vec2ForCTC
    pproc, pmodel = AutoProcessor.from_pretrained(PHONES), Wav2Vec2ForCTC.from_pretrained(PHONES).eval()
    pvocab = set(pproc.tokenizer.get_vocab())

    def sounds(text, wav, sr):
        a16 = librosa.resample(np.asarray(wav, dtype=np.float32), orig_sr=sr, target_sr=16000)
        with torch.no_grad():
            heard = pproc.batch_decode(torch.argmax(pmodel(**pproc(a16, sampling_rate=16000, return_tensors="pt")).logits, -1))[0].split()
        want = [u for w in re.sub(r"[^\u0900-\u097F\s]", " ", text).split() for u in units(ipa(w), pvocab)]
        return difflib.SequenceMatcher(None, [simplify(p) for p in want], [simplify(p) for p in heard], autojunk=False).ratio(), "".join(heard)
    ref = {who: (os.path.join(voice_dir, f"{who}.wav"), open(os.path.join(voice_dir, f"{who}.txt")).read().strip())
           for who in ("rishi", "girl", "boy") if os.path.exists(os.path.join(voice_dir, f"{who}.wav"))}
    recorded = {}
    idx = os.path.join(voice_dir, "lines", "index.json")
    if os.path.exists(idx):
        recorded = {norm(k): os.path.join(voice_dir, "lines", v) for k, v in json.load(open(idx)).items()}

    # Takes are cached by voice sample, text and speed, so a re-render only regenerates the lines that changed.
    cache_dir = os.path.join(voice_dir, "cache")
    os.makedirs(cache_dir, exist_ok=True)

    def take(who, text, speed):
        """Generate, check with Whisper, retry on missing words; keep the best take."""
        key = hashlib.sha1(json.dumps(["v3", SEED, open(ref[who][0], "rb").read().hex()[:4096], ref[who][1], text, speed]).encode()).hexdigest()[:16]
        hit = os.path.join(cache_dir, f"{key}.npz")
        if os.path.exists(hit):
            c = np.load(hit)
            print(f"   cached: {float(c['score']):.2f}")
            return c["wav"], float(c["score"])
        best, best_score, best_total = None, -1, -1
        for attempt in range(TAKES):
            wav, sr, _ = tts.infer(ref_file=ref[who][0], ref_text=ref[who][1], gen_text=" " + spoken(text),
                                   nfe_step=32, speed=speed, remove_silence=False, seed=1000 + SEED + attempt)
            heard = asr({"raw": np.asarray(wav, dtype=np.float32), "sampling_rate": sr},
                        generate_kwargs={"language": "hindi", "task": "transcribe"})["text"]
            score = difflib.SequenceMatcher(None, norm(text), norm(heard)).ratio()
            # The model sometimes swallows the first word ("तभी"): the first and last words must be heard.
            want, got = norm(text).split(), norm(heard).split()
            near = lambda w, ws: any(difflib.SequenceMatcher(None, w, g).ratio() >= 0.6 for g in ws)  # Whisper misspells (सूरच, और for ओर)
            if want and got and (not near(want[0], got[:2]) or not near(want[-1], got[-2:])):
                score = min(score, 0.8)
            snd, phones = sounds(text, wav, sr)
            total = score + snd  # the words must be there, and they must sound like Hindi
            print(f"   try {attempt + 1}: words {score:.2f}, sounds {snd:.2f}  «{heard.strip()}»  /{phones}/")
            if total > best_total:
                best, best_score, best_total = np.asarray(wav, dtype=np.float32), score, total
            if score >= 0.95 and snd >= 0.78:
                break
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
                # An adult reading the child's line: raise pitch and formants together, and quicken it a little.
                if who in CHILD_PITCH:
                    x = to_child(x, who, tempo=1.06)
                print(f"line {grp[0]}: {who}, real recording" + (", moved to a child's pitch" if who in CHILD_PITCH else ""))
            else:
                print(f"line {grp[0]}: {who}, cloned: {text0}")
                x, score = take(who if who in ref else "rishi", text0, 1.0)
                if who in CHILD_PITCH:
                    x = to_child(x, who)
                x = trim(x, SR); report.append((text0, score))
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
