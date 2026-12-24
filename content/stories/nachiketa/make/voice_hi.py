"""Hindi narration: the app's own rishi, cloned with F5-Hindi (SPRINGLab, CC-BY-4.0) from a meditation line and
checked with Whisper. Run in an empty work folder; writes out/NN-NN.npy.  python voice_hi.py [NN-NN ...]
Needs f5-tts, "transformers<5". SEED=2000 gives fresh takes for the lines named."""
import os
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); REPO = os.path.join(HERE, '../../..')
import json,sys,os,re,difflib,hashlib,time,numpy as np,torch
from f5_tts.api import F5TTS
from huggingface_hub import hf_hub_download as dl
from transformers import pipeline
R=HERE+'/'; O='out/'; os.makedirs(O,exist_ok=True)
torch.set_num_threads(4)
REFT='उन्होंने समुद्र लाँघा था, पर्वत उठाया था, जब किसी को उम्मीद नहीं थी। आपका यह बोझ भी वे उठा सकते हैं।'
os.system(f'ffmpeg -v error -y -i {REPO}/content/meditation/5aec31ff8e.mp3 -ar 24000 -ac 1 ref.wav')
tts=F5TTS(model="F5TTS_Small",ckpt_file=dl("SPRINGLab/F5-Hindi-24KHz","model_2500000.safetensors"),vocab_file=dl("SPRINGLab/F5-Hindi-24KHz","vocab.txt"),vocoder_local_path=os.path.dirname(dl("charactr/vocos-mel-24khz","config.yaml")) if dl("charactr/vocos-mel-24khz","pytorch_model.bin") else None,device="cpu")
asr=pipeline("automatic-speech-recognition",model="openai/whisper-large-v3-turbo",dtype=torch.float32,device="cpu")
def norm(t):
    t=re.sub(r"[^\u0900-\u0963\u0966-\u097F ]"," ",t)
    for a,b in [("ँ","ं"),("़",""),("ी","ि"),("ू","ु"),("ं",""),("ॉ","ा")]: t=t.replace(a,b)
    return re.sub(r"\s+"," ",t).strip()
near=lambda w,ws:any(difflib.SequenceMatcher(None,w,g).ratio()>=.6 for g in ws)
S=json.load(open(R+'script.json')); only=sys.argv[1:]; seed0=int(os.environ.get('SEED','1000'))
rep=json.load(open(O+'report.json')) if os.path.exists(O+'report.json') else {}
for p in S['parts']:
  for i,l in enumerate(p['lines']):
    id=f"{p['id']}-{i:02d}"
    if only and id not in only: continue
    t=re.sub(r'([^।!?,])\|',r'\1, ',l['t']).replace('|',' '); t=re.sub(r'\s+',' ',t)
    if not only and rep.get(id,{}).get('t')==t: continue
    n=len(t.split()); sp=.7 if n<=6 else .8 if n<=9 else .9
    best=(-1,None,'')
    for a in range(3):
      t0=time.time(); w,sr,_=tts.infer(ref_file='ref.wav',ref_text=REFT,gen_text=' '+t,nfe_step=20,speed=sp-.06*a,seed=seed0+a,remove_silence=False,show_info=lambda *x:None)
      w=np.asarray(w,np.float32); t1=time.time()
      h=asr({"raw":w.copy(),"sampling_rate":sr},generate_kwargs={"language":"hindi","task":"transcribe"})["text"]
      A,B=norm(t).split(),norm(h).split(); sc=difflib.SequenceMatcher(None,norm(t),norm(h)).ratio()
      if not B or not near(A[0],B[:2]) or not near(A[-1],B[-2:]): sc=min(sc,.55)
      print(id,a,round(sc,2),f'{len(w)/sr:.1f}s tts{t1-t0:.0f} asr{time.time()-t1:.0f}',h,flush=True)
      if sc>best[0]: best=(sc,w,h)
      if sc>=.88: break
    np.save(O+id+'.npy',best[1]); rep[id]=dict(t=t,score=round(best[0],2),heard=best[2],dur=len(best[1])/sr)
    json.dump(rep,open(O+'report.json','w'),ensure_ascii=False,indent=1)
print('DONE')
