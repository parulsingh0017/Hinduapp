"""English narration for a reel, with Chatterbox, dropped in where reel.ts expects it.

    python narrate_en.py <reel.html> <voice.wav or -> <out narration dir>

Reads the reel's BEATS from reel.html (each narrator line's text, "|" marking caption beats), voices each line one
sentence at a time (read together, sentences rush), and writes line-NN.wav plus durations.json in the format
scripts/social/narrate.py uses, so the reel renders with:  npm run social:reel -- <dir> --narrate <kokoro> --reuse-narration

"<voice.wav>" clones that speaker (a real person's voice: keep it out of git); "-" is Chatterbox's own stock voice.
Two takes a sentence; of those Whisper hears correctly, the one whose pitch moves most is kept (the Nachiketa method).
A line with mood 'loud' is read with more exaggeration. TAKES, EXAG, CFG and THREADS tune it. Runs in a venv with
chatterbox-tts (it brings torch, transformers and librosa); never pushes anything anywhere.
"""
import json, os, re, sys, wave, difflib, numpy as np, torch, librosa
torch.set_num_threads(int(os.environ.get("THREADS", "4")))
_load = torch.load
torch.load = lambda *a, **k: _load(*a, **{**k, "map_location": "cpu"})
from chatterbox.tts import ChatterboxTTS
from transformers import pipeline

html, ref, out = sys.argv[1:4]
os.makedirs(out, exist_ok=True)
E = os.environ.get
SR, LEAD, GAP = 24000, 0.1, 0.18  # sample rate; breath before a line (as narrate.py); air between sentences

src = open(html, encoding="utf-8").read()
beats = src[src.index("const BEATS = ["): src.index("];", src.index("const BEATS = ["))]
lines = []
for m in re.finditer(r"N\('((?:[^'\\]|\\.)*)'(.*?)\) \}", beats):
    lines.append({"text": m.group(1).replace("\\'", "'"), "loud": "mood: 'loud'" in m.group(2)})
print(len(lines), "lines")

tts = ChatterboxTTS.from_pretrained("cpu")
asr = pipeline("automatic-speech-recognition", model="openai/whisper-large-v3-turbo", dtype=torch.float32, device="cpu")
norm = lambda t: re.sub(r"\s+", " ", re.sub(r"[^a-z' ]", " ", t.lower())).strip()


def spread(w):
    f, v, _ = librosa.pyin(librosa.resample(w, orig_sr=SR, target_sr=16000), fmin=65, fmax=450, sr=16000)
    q = f[v]
    return float(12 * np.log2(np.percentile(q, 95) / np.percentile(q, 5))) if len(q) > 20 else 0.0


def trim(w, thr=0.01):
    idx = np.where(np.abs(w) > thr)[0]
    return w[max(0, idx[0] - 1200): idx[-1] + 2400] if len(idx) else w


durations, leads = [], []
for i, l in enumerate(lines):
    done = f"{out}/line-{i:02d}.wav"
    if os.path.exists(done) and os.path.exists(done + ".ok"):  # finished on an earlier run (a run can be killed for memory)
        with wave.open(done) as f: n = f.getnframes()
        durations.append(round(LEAD + n / SR, 3)); leads.append(LEAD); print(f"line {i}: kept"); continue
    text = re.sub(r"\s+", " ", l["text"].replace("|", " ")).strip()
    parts = []
    for k, sent in enumerate(re.split(r"(?<=[.?!:])\s+", text)):
        takes = []
        for s in range(int(E("TAKES", "2"))):
            torch.manual_seed(100 + s)
            w = tts.generate(sent, audio_prompt_path=None if ref == "-" else ref,
                             exaggeration=float(E("EXAG", ".5")) + (.3 if l["loud"] else 0),
                             cfg_weight=float(E("CFG", ".3")), temperature=.7).squeeze().cpu().numpy().astype(np.float32)
            w = trim(w)
            heard = asr({"raw": w.copy(), "sampling_rate": SR}, generate_kwargs={"language": "english", "task": "transcribe"})["text"]
            score = difflib.SequenceMatcher(None, norm(sent), norm(heard)).ratio()
            p = spread(w)
            takes.append((score, p, w))
            print(f"{i}.{k} take {s}: {score:.2f} spread {p:.1f} | {sent} | heard: {heard.strip()}", flush=True)
        top = max(t[0] for t in takes)
        score, p, w = max((t for t in takes if t[0] >= top - .03), key=lambda t: t[1])
        parts += [w, np.zeros(int(GAP * SR), np.float32)]
    x = np.concatenate(parts[:-1])
    x = x / max(1e-6, np.abs(x).max()) * 0.9
    with wave.open(f"{out}/line-{i:02d}.wav", "wb") as f:
        f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR)
        f.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())
    open(f"{out}/line-{i:02d}.wav.ok", "w").close()
    durations.append(round(LEAD + len(x) / SR, 3)); leads.append(LEAD)
    print(f"line {i}: {durations[-1]:.2f} s", flush=True)
json.dump({"durations": durations, "leads": leads, "sample_rate": SR, "voice": 0}, open(f"{out}/durations.json", "w"))
print("DONE")
