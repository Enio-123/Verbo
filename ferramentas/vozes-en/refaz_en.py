# Segunda chance pras frases que o reconhecedor entendeu mal: outras velocidades, fica a mais bem entendida. python3 -P refaz_en.py <arquivo com a lista de hashes> parte total
import sys,json,os,time,shutil
sys.path.insert(0,'/home/user/vozes/en'); sys.path.insert(0,'/home/user/nuvem')
import numpy as np
from vozes_en import grava,opus,S
from sint import Voz
from confere_voz import nota
from faster_whisper import WhisperModel
Q=json.load(open(sys.argv[1])); p,t=int(sys.argv[2]),int(sys.argv[3]); L={x['h']:x for x in json.load(open('/home/user/vozes/en/lista.json'))}
v=Voz(1); m=WhisperModel('/tmp/ptts/w',compute_type='int8',cpu_threads=1); G='/home/user/fora/clips_antes/'; os.makedirs(G,exist_ok=True); melhor=0; t0=time.time()
def ouve(au,sr):
    n=round(len(au)*16000/sr); s=np.interp(np.arange(n)*sr/16000,np.arange(len(au)),au).astype(np.float32)
    r,_=m.transcribe(np.pad(s,(3200,8000)),language='en',beam_size=2,without_timestamps=True,condition_on_previous_text=False); return ' '.join(y.text.strip() for y in r)
for h in Q[p::t]:
    x=L[h]; d=json.load(open(S+h+'.json')); base=nota(x['t'],d.get('ouviu','')); bom=(base+.04,None)
    for k in (.9,1.1,.82,.95,1.05,1.18):
        au,alt,w,seq=grava(v,{**x,'vel':x['vel']*k}); sr=round(24000*alt); o=ouve(au,sr); q=nota(x['t'],o)
        if q>bom[0]: bom=(q,(au,sr,w,seq,o,k))
        if q>=.97: break
    if bom[1]:
        au,sr,w,seq,o,k=bom[1]
        for e in ('.opus','.json'): shutil.copy(S+h+e,G+h+e)
        opus(au,S+h+'.opus',sr); dur=round(len(au)/sr*1000); w=w if len(w)==len(x['t'].split()) else []
        json.dump({'k':x['k'],'v':x['v'],'d':dur,'w':[[min(a,dur),min(b,dur)] for a,b in w],'s':seq,'ouviu':o,'vel':round(x['vel']*k,3)},open(S+h+'.json','w'),ensure_ascii=False); melhor+=1
    print(round(base,2),'->',round(bom[0],2) if bom[1] else 'ficou',x['v'],x['t'],'|',(bom[1][4] if bom[1] else d.get('ouviu')),flush=True)
print('fim',len(Q[p::t]),'melhoraram',melhor,round(time.time()-t0),'s')
