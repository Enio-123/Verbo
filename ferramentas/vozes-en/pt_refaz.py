# Segunda chance pras falas em português que o reconhecedor entendeu mal: dez jeitos diferentes, fica o melhor. python3 -P pt_refaz.py parte total
import sys,json,glob,difflib,os,subprocess,time
sys.path.insert(0,'/home/user/vozes/en')
import numpy as np
from pt_en import falado,apara,nivel,reamostra,lim,S
from piper import PiperVoice, SynthesisConfig
from faster_whisper import WhisperModel
p,t=int(sys.argv[1]),int(sys.argv[2]); R=[json.load(open(a)) for a in sorted(glob.glob(S+'*.json'))]; R=[x for x in R if x['q']<.82 and ' ' in x['t']][p::t]
v=PiperVoice.load('/tmp/ptts/faber/m.onnx'); m=WhisperModel('/tmp/ptts/w',compute_type='int8',cpu_threads=1); t0=time.time(); ok=0
for x in R:
    f=falado(x['t']); bom=None
    for k in range(10):
        a=np.concatenate([c.audio_float_array for c in v.synthesize(f,SynthesisConfig(length_scale=[1.22,1.15,1.3,1.1,1.25][k%5],noise_scale=[.2,.5,.35,.6,.1][k%5],noise_w_scale=[.1,.3,.5][k%3]))]); a=nivel(apara(reamostra(a,v.config.sample_rate,48000)))
        s,_=m.transcribe(np.pad(reamostra(a,48000,16000),(6000,9000)),language='pt',beam_size=4,without_timestamps=True,condition_on_previous_text=False); r=' '.join(y.text for y in s); q=difflib.SequenceMatcher(None,lim(f),lim(r)).ratio()
        if bom is None or q>bom[0]: bom=(q,r,a)
        if q>=.9: break
    q,r,a=bom
    if q>x['q']:
        subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar','48000','-ac','1','-i','-','-c:a','libopus','-b:a','28k','-frame_duration','40','-map_metadata','-1','-fflags','+bitexact',S+x['h']+'.opus'],input=a.astype(np.float32).tobytes(),check=True)
        json.dump({**x,'d':round(len(a)/48),'q':round(q,2),'ouviu':r},open(S+x['h']+'.json','w'),ensure_ascii=False); ok+=q>=.82
    print(round(x['q'],2),'->',round(q,2),x['t'],'|',r,flush=True)
print('fim',len(R),'melhoraram de verdade',ok,round(time.time()-t0),'s')
