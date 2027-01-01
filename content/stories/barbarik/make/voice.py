"""The reel's narration, cloned with F5-Hindi straight from a real voice note (never from another clone).
    python voice_reel.py <voice note, 16 kHz or better> <script.json> <out folder> [line numbers ...]
The note is a real person's voice: keep it out of git. Three takes a line; of the clearest, the one
whose pitch moves most is kept. Needs f5-tts, librosa, "transformers<5", ffmpeg. SEED gives fresh takes."""
import sys, os, re, json, difflib, subprocess, time, numpy as np, torch, librosa
from f5_tts.api import F5TTS
from huggingface_hub import hf_hub_download as dl
from transformers import pipeline
note, script, O = sys.argv[1:4]; only = [int(x) for x in sys.argv[4:]]; os.makedirs(O, exist_ok=True); torch.set_num_threads(int(os.environ.get('THREADS', '4')))
# (start, end, exact words): the storyteller, and the same man excited, used for the father's shout
REF = {'story': (42.68, 51.2, 'बहुत पुरानी बात है, गंगा के किनारे एक छोटा सा गाँव था, जहाँ सुबह-सुबह घंटियों की आवाज़ गूँजती थी, और ढोल की थाप।'),
       'loud': (15.8, 25.75, 'आज सुबह एक ज़बरदस्त मैसेज आया है! आठ सौ साल पुराने एक मंदिर के खंभे से सा रे गा मा निकलता है! जल्दी से सबको आगे भेजो!')}
if os.environ.get('REF'): a, b, w = os.environ['REF'].split('|'); REF = {'story': (float(a), float(b), w), 'loud': (float(a), float(b), w)}  # another speaker: start|end|exact words
if os.environ.get('REFLOUD'): a, b, w = os.environ['REFLOUD'].split('|'); REF['loud'] = (float(a), float(b), w)  # the same speaker, at full voice
# REFS: {name: [recording, start, end, exact words]}; a line picks the acting it needs with "ref". A clone keeps the mood of what it copies, so match the mood, not just the person
FROM = {}
if os.environ.get('REFS'): R = json.load(open(os.environ['REFS'])); FROM = {k: v[0] for k, v in R.items()}; REF = {k: tuple(v[1:]) for k, v in R.items()}
for k, (a, b, _) in REF.items(): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(a), '-to', str(b), '-i', FROM.get(k, note), '-ar', '24000', '-ac', '1', f'{O}/ref_{k}_{os.getpid()}.wav'], check=True)
F = lambda f: dl('SPRINGLab/F5-Hindi-24KHz', f)
dl('charactr/vocos-mel-24khz', 'pytorch_model.bin')
tts = F5TTS(model='F5TTS_Small', ckpt_file=F('model_2500000.safetensors'), vocab_file=F('vocab.txt'), vocoder_local_path=os.path.dirname(dl('charactr/vocos-mel-24khz', 'config.yaml')), device='cpu')
asr = pipeline('automatic-speech-recognition', model='openai/whisper-large-v3-turbo', dtype=torch.float32, device='cpu')
def norm(t):
    t = re.sub(r'[^\u0900-\u0963\u0966-\u097F ]', ' ', t)
    for a, b in [('ँ', ''), ('ं', ''), ('़', ''), ('ी', 'ि'), ('ू', 'ु'), ('ॉ', 'ा'), ('ये', 'ए')]: t = t.replace(a, b)
    return re.sub(r'\s+', ' ', t).strip()
def spread(w, sr):
    f, v, _ = librosa.pyin(librosa.resample(w, orig_sr=sr, target_sr=16000), fmin=65, fmax=450, sr=16000); q = f[v]; return float(12 * np.log2(np.percentile(q, 95) / np.percentile(q, 5))) if len(q) > 20 else 0
near = lambda w, ws: any(difflib.SequenceMatcher(None, w, g).ratio() >= .6 for g in ws)
for i, l in enumerate(json.load(open(script))['parts'][0]['lines']):
    if only and i not in only: continue
    t = re.sub(r'\s+', ' ', l['t'].replace('|', ' ')); n = len(t.split()); sp = .75 if n <= 6 else .85 if n <= 9 else .95; takes = []; k = l.get('ref') or ('loud' if l.get('loud') else 'story')
    for a in range(int(os.environ.get('TAKES', '3'))):
        t0 = time.time(); w, sr, _ = tts.infer(ref_file=f'{O}/ref_{k}_{os.getpid()}.wav', ref_text=REF[k][2], gen_text=' ' + t, nfe_step=24, speed=sp, seed=int(os.environ.get('SEED', '100')) + a, remove_silence=False, show_info=lambda *x: None)
        w = np.asarray(w, np.float32); h = asr({'raw': w.copy(), 'sampling_rate': sr}, generate_kwargs={'language': 'hindi', 'task': 'transcribe'})['text']
        A, B = norm(t).split(), norm(h).split(); s = difflib.SequenceMatcher(None, norm(t), norm(h)).ratio()
        if not B or not near(A[0], B[:2]) or not near(A[-1], B[-2:]): s = min(s, .55)
        p = spread(w, sr); takes.append((s, p, w, h)); np.save(f'{O}/1-{i:02d}.{a}.npy', w); print(i, a, round(s, 2), 'spread', round(p, 1), f'{len(w) / sr:.1f}s {time.time() - t0:.0f}', h, flush=True)
        if a and max(x[0] for x in takes) >= .97: break  # two takes are enough when one is clean
    top = max(x[0] for x in takes); s, p, w, h = max((x for x in takes if x[0] >= top - .015), key=lambda x: x[1]); np.save(f'{O}/1-{i:02d}.npy', w); print('KEPT', i, round(s, 2), round(p, 1), flush=True)
print('DONE')
