"""English narration with Kokoro (Apache-2.0), voice bm_george. Run in a work folder with an en/ folder.
Needs kokoro, "torch==2.6.0", "transformers<5"."""
import os
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); REPO = os.path.join(HERE, '../../..')
import json,numpy as np,soundfile as sf
from kokoro import KPipeline
import torch; torch.set_num_threads(2)
P=KPipeline(lang_code='b',repo_id='hexgrad/Kokoro-82M'); S=json.load(open(HERE+'/script.west.json'))
for p in S['parts']:
  for i,l in enumerate(p['lines']):
    t=l['en'].replace('|',' ').replace('Nachiketa','[Nachiketa](/nˌʌʧɪkˈAtə/)')
    a=np.concatenate([r.audio.numpy() for r in P(t,voice='bm_george',speed=.88)]); np.save(f"en/{p['id']}-{i:02d}.npy",a)
print('DONE')
