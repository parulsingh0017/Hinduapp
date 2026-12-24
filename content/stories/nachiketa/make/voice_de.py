"""German narration: the same rishi through Chatterbox Multilingual (MIT; leaves its AI watermark in). Run in a work
folder with a de/ folder and ref.wav (made by voice_hi.py).  python voice_de.py [NN-NN ...]"""
import os
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); REPO = os.path.join(HERE, '../../..')
import json,os,sys,numpy as np,torch,time
torch.set_num_threads(4)
_l=torch.load; torch.load=lambda *a,**k:_l(*a,**{**k,'map_location':'cpu'})
from chatterbox.mtl_tts import ChatterboxMultilingualTTS as M
m=M.from_pretrained(torch.device('cpu')); S=json.load(open(HERE+'/script.west.json'))
only=sys.argv[1:]; seed=int(os.environ.get('SEED','7'))
for p in S['parts']:
  for i,l in enumerate(p['lines']):
    id=f"{p['id']}-{i:02d}"
    if (only and id not in only) or (not only and os.path.exists(f'de/{id}.npy')): continue
    t0=time.time(); torch.manual_seed(seed)
    w=m.generate(l['de'].replace('|',' '),language_id='de',audio_prompt_path='ref.wav',exaggeration=.5,cfg_weight=.35,temperature=.6)
    np.save(f'de/{id}.npy',w.squeeze().cpu().numpy()); print(id,round(w.shape[-1]/24000,1),round(time.time()-t0),flush=True)
print('DONE')
