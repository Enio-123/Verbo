# Grava as falas em inglês com a voz neural, uma por arquivo, com o tempo de cada palavra: python3 -P vozes_en.py lista.json parte total [frases|soltas]
import sys,json,os,time,subprocess
sys.path.insert(0,'/home/user/vozes/en')
import numpy as np
from sint import Voz,EXTRA,de_arpa
from dito import dito,EMENDADO
S='/home/user/vozes/en/clips/'
# x e e são as vozes principais, b a Gota (um pouco mais aguda, voz de bichinho), k a segunda mulher, a o segundo homem
VOZES={'x':('af_heart',1.0),'e':('am_michael',1.0),'b':('af_bella',1.06),'k':('af_sarah',1.0),'a':('am_puck',1.0),'E':('am_michael',1.0)}
# palavra solta que sozinha soaria como o nome da letra
SOLTA={'a':'ˈʌ.','the':'ðˈʌ.','an':'ˈæn.','i':'ˈI.','em':'ˈʌm.',"'em":'ˈʌm.','r':'ˈɑɹ.','l':'ˈɛl.','than':'ðˈæn.','st':'sˈAnt.'}
VOGAL='AIOQWYaeiouæɑɐɔəɛɜɪʊʌᵊᵻ'
def firme(f):
    """palavra solta nunca sai fraca, como sairia no meio da frase"""
    if 'ˈ' in f: return f
    if 'ˌ' in f: return f.replace('ˌ','ˈ',1)
    i=next((i for i,c in enumerate(f) if c in VOGAL),None); return f if i is None else f[:i]+'ˈ'+f[i:]
def apara(au,sr=24000):
    j=sr//100; n=len(au)//j; e=np.sqrt((au[:n*j].reshape(n,j)**2).mean(1)+1e-12); on=np.where(e>max(e.max()*0.012,0.0008))[0]
    if not len(on): return au,0
    a=max(0,on[0]-4)*j; b=min(n,on[-1]+10)*j; return au[a:b],a/sr*1000
def nivel(au,alvo=0.095):
    at=au[np.abs(au)>0.01]; r=np.sqrt((at**2).mean()) if len(at) else 0.05
    au=au*(alvo/max(r,1e-4)); p=np.abs(au).max()
    if p>0.95: au=np.tanh(au/p*1.6)/np.tanh(1.6)*0.95 if p>1.6 else au*(0.95/p)
    f=min(120,len(au)//4); au[:f]*=np.linspace(0,1,f); au[-f*4:]*=np.linspace(1,0,f*4); return au
def opus(au,arq,sr,taxa='26k'):
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(sr),'-ac','1','-i','-','-ar','48000','-c:a','libopus','-b:a',taxa,'-frame_duration','40','-map_metadata','-1','-fflags','+bitexact',arq],input=au.astype(np.float32).tobytes(),check=True)
def grava(v,x):
    """devolve o som em 24 kHz já aparado, o fator de altura e os tempos por palavra escrita"""
    nome,alt=VOZES[x['v']]; t=x['t']
    if x['v']=='E': au,tp,seq=v.fala(t,nome,0.95,fon=EMENDADO[t]); ps=[1]*len(t.split())
    elif not x['f'] and x['k'] in SOLTA: au,tp,seq=v.fala(t,nome,x['vel']/alt,fon=SOLTA[x['k']]); ps=[1]
    else:
        d=dito(t); f=' '.join(d)
        if f and f[-1] not in '.!?…"': f+='.'
        ps=[len(w.split()) for w in d]
        if not x['f'] and len(f.split())==1: au,tp,seq=v.fala(f,nome,x['vel']/alt,fon=firme(v.fonemas(f)[0]))
        else: au,tp,seq=v.fala(f,nome,x['vel']/alt)
    au=np.asarray(au,np.float32); au,c=apara(au); w=[]
    if sum(ps)==len(tp):
        i=0
        for n in ps: w.append([max(0,round((tp[i][0]-c)/alt)),max(0,round((tp[i+n-1][1]-c)/alt))]); i+=n
    return nivel(au.copy()),alt,w,seq
if __name__=='__main__':
    L=json.load(open(sys.argv[1])); parte,total=int(sys.argv[2]),int(sys.argv[3]); so=sys.argv[4] if len(sys.argv)>4 else ''
    L=[x for x in L if not so or bool(x['f'])==(so=='frases')]
    v=Voz(1); t0=time.time(); n=0; seg=0; sem=0
    for i,x in enumerate(L):
        if i%total!=parte: continue
        arq=S+x['h']
        if os.path.exists(arq+'.json'): continue
        try:
            au,alt,w,seq=grava(v,x); sr=round(24000*alt); opus(au,arq+'.opus',sr); d=round(len(au)/sr*1000)
            if len(w)!=len(x['t'].split()): sem+=1; w=[]
            w=[[min(a,d),min(b,d)] for a,b in w]
            json.dump({'k':x['k'],'v':x['v'],'d':d,'w':w,'s':seq},open(arq+'.json','w'),ensure_ascii=False); n+=1; seg+=d/1000
        except Exception as e: print('ERRO',x['k'],repr(e)[:200],flush=True)
        if n%200==0: print(parte,n,round(seg),'s de fala',round(time.time()-t0),'s; sem tempo',sem,flush=True)
    print('fim',parte,n,round(seg),'s de fala em',round(time.time()-t0),'s; sem tempo',sem,flush=True)
