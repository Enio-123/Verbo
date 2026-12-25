# Pares parecidos em que o reconhecedor quase não separa os dois lados: grava de novo em outras velocidades e fica o que separa mais.
# python3 -P refaz_pares.py parte total [minimo]
import sys,json,os,shutil,warnings,time; warnings.filterwarnings('ignore')
sys.path.insert(0,'/home/user/vozes/en')
import numpy as np
from vozes_en import grava,opus,S
from sint import Voz
from faster_whisper import WhisperModel
from faster_whisper.tokenizer import Tokenizer
p,t=int(sys.argv[1]),int(sys.argv[2]); MIN=float(sys.argv[3]) if len(sys.argv)>3 else 1.5
L={(x['k'],x['v']):x for x in json.load(open('/home/user/vozes/en/lista.json'))}
T=[x for x in json.load(open('/tmp/pares/dif.json')) if x[4]<MIN]; feitos=set(); T=T[p::t]
m=WhisperModel('/tmp/ptts/w',compute_type='int8',cpu_threads=1); tk=Tokenizer(m.hf_tokenizer,m.model.is_multilingual,task='transcribe',language='en'); V=Voz(1)
G='/home/user/fora/clips_pares/'; os.makedirs(G,exist_ok=True)
def chance(enc,n,w):
    best=-1e9
    for f in (w,w.capitalize(),w+'.',w.capitalize()+'.'):
        ids=tk.encode(' '+f)+[tk.eot]; r=m.model.align(enc,tk.sot_sequence,[ids],n,median_filter_width=7)[0]; best=max(best,float(np.sum(np.log(np.maximum(r.text_token_probs,1e-9)))))
    return best
def separa(au,sr,w,o):
    n=round(len(au)*16000/sr); s=np.pad(np.interp(np.arange(n)*sr/16000,np.arange(len(au)),au).astype(np.float32),(3200,6000))
    f=m.feature_extractor(s); n=f.shape[-1]; f=np.pad(f[:,:3000],((0,0),(0,max(0,3000-n)))) if n<3000 else f[:,:3000]; enc=m.encode(f); k=min(n,3000)//2*2; return chance(enc,k,w)-chance(enc,k,o)
t0=time.time()
for g,a,b,v,d,sa,sb in T:
    novo=[]
    for w,o,antes in ((a,b,sa),(b,a,sb)):
        x=L.get((w.lower(),v)) or L.get((w,v)); bom=(antes,None)
        for vel in (.88,1.1,.78,.95):
            au,alt,tw,seq=grava(V,{**x,'vel':vel}); sr=round(24000*alt); s=separa(au,sr,w,o)
            if s>bom[0]+.05: bom=(s,(au,sr,tw,seq,vel))
        novo.append((x,bom,antes))
    dn=sum(n[1][0] for n in novo)
    for x,bom,_ in novo:
        if not bom[1]: continue
        au,sr,tw,seq,vel=bom[1]
        for e in ('.opus','.json'):
            if not os.path.exists(G+x['h']+e): shutil.copy(S+x['h']+e,G+x['h']+e)
        opus(au,S+x['h']+'.opus',sr); dur=round(len(au)/sr*1000); json.dump({'k':x['k'],'v':x['v'],'d':dur,'w':[],'s':seq,'vel':vel},open(S+x['h']+'.json','w'),ensure_ascii=False)
    print(g,a,b,v,round(d,2),'->',round(dn,2),[n[1][1][4] if n[1][1] else '=' for n in novo],flush=True)
print('fim',round(time.time()-t0),'s')
