"""
Listen for mispronounced words in a narration, without a person listening: a phoneme recogniser
(facebook/wav2vec2-xlsr-53-espeak-cv-ft, Apache-2.0) writes down the sounds actually spoken, and
each word is compared with how eSpeak NG says it in Hindi. Words whose sounds differ are listed
with what was heard, e.g. "तब: want t̪əb, heard t̪əbʱə" (an extra vowel at the end).

    python3 pronounce_check.py <narration dir> [<lines.json>]

The narration dir is the one narrate_clone.py writes (line-NN.wav, durations.json); lines.json is
the text of each line (defaults to ../lines.json). Prints the words to fix, worst first, and writes
pronounce.json beside the audio. Needs torch, transformers, librosa and espeak-ng.
"""
import difflib
import json
import os
import re
import subprocess
import sys

import numpy as np

MODEL = "facebook/wav2vec2-xlsr-53-espeak-cv-ft"


def ipa(word):
    out = subprocess.run(["espeak-ng", "-v", "hi", "-q", "--ipa", word], capture_output=True, text=True).stdout
    return re.sub(r"[ˈˌ\s‿]", "", out)


def units(s, vocab):
    """Split an IPA string into the recogniser's phoneme symbols, longest match first."""
    out, i = [], 0
    longest = max(len(v) for v in vocab)
    while i < len(s):
        for n in range(longest, 0, -1):
            if s[i:i + n] in vocab:
                out.append(s[i:i + n]); i += n; break
        else:
            i += 1  # a mark the recogniser never writes (tie bars and the like)
    return out


def simplify(p):
    """Treat as the same what the recogniser can't reliably tell apart."""
    p = p.replace("ː", "").replace("̃", "").replace("̪", "")
    return {"ɛ": "e", "ɔ": "o", "ɪ": "i", "ʊ": "u", "ɐ": "ə", "ʌ": "ə", "a": "aa" if False else "a", "ɾ": "r", "ɽ": "r", "ʋ": "v", "w": "v"}.get(p, p)


def main(nar_dir, lines_path=None):
    import librosa
    import torch
    from transformers import AutoProcessor, Wav2Vec2ForCTC

    lines = json.load(open(lines_path or os.path.join(nar_dir, "..", "lines.json")))
    proc = AutoProcessor.from_pretrained(MODEL)
    model = Wav2Vec2ForCTC.from_pretrained(MODEL).eval()
    vocab = set(proc.tokenizer.get_vocab())
    report = []
    # Lines that belong to one spoken sentence are checked together (that's how they were generated).
    i = 0
    while i < len(lines):
        line = lines[i]
        if isinstance(line, dict) or not line.strip():
            i += 1
            continue
        grp = [i]
        while not lines[grp[-1]].strip().rstrip('"”\'').endswith(("।", "!", "?")) and grp[-1] + 1 < len(lines) and isinstance(lines[grp[-1] + 1], str) and lines[grp[-1] + 1].strip():
            grp.append(grp[-1] + 1)
        i = grp[-1] + 1
        audio = np.concatenate([librosa.load(os.path.join(nar_dir, f"line-{k:02d}.wav"), sr=16000)[0] for k in grp])
        with torch.no_grad():
            logits = model(**proc(audio, sampling_rate=16000, return_tensors="pt")).logits
        heard = proc.batch_decode(torch.argmax(logits, dim=-1))[0].split()
        text = " ".join(lines[k] for k in grp)
        words = [w for w in re.sub(r"[^\u0900-\u097F\s-]", " ", text).replace("-", " ").split() if w not in ("।",)]
        want, owner = [], []
        for w in words:
            u = units(ipa(w), vocab)
            want += u; owner += [w] * len(u)
        a, b = [simplify(p) for p in want], [simplify(p) for p in heard]
        sm = difflib.SequenceMatcher(None, a, b, autojunk=False)
        bad = {}
        for op, i1, i2, j1, j2 in sm.get_opcodes():
            if op == "equal":
                continue
            # Charge the difference to the word it falls in (an insertion: to the word before it).
            w = owner[min(i1, len(owner) - 1)] if i2 > i1 else owner[max(0, i1 - 1)]
            bad.setdefault(w, []).append((op, "".join(want[i1:i2]), "".join(heard[j1:j2])))
        for w, diffs in bad.items():
            n = sum(max(len(x), len(y)) for _, x, y in diffs)
            report.append({"line": grp[0], "word": w, "want": ipa(w), "diffs": diffs, "size": n})
        print(f"line {grp[0]}-{grp[-1]}: {text}\n   heard: {''.join(heard)}")
    report.sort(key=lambda r: -r["size"])
    json.dump(report, open(os.path.join(nar_dir, "pronounce.json"), "w"), ensure_ascii=False, indent=1)
    print("\nWords whose sounds differ most (want → heard):")
    for r in report[:40]:
        print(f"  line {r['line']:2d}  {r['word']:12s} {r['want']:14s} " + "; ".join(f"{op} «{x}»→«{y}»" for op, x, y in r["diffs"]))


if __name__ == "__main__":
    main(*sys.argv[1:])
