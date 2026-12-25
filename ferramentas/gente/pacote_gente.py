# Palavras do treino de ouvido ditas por gente de verdade (Wikimedia Commons): apara, nivela, confere com o reconhecedor russo e guarda num arquivo à parte.
# As gravações vêm numeradas (NNN.opus, na ordem de livres/escolhidos.json + 1), baixadas por ferramentas/gente/baixa.mjs.
# /tmp/tts/v/bin/python pacote_gente.py confere <pasta>          -> livres/conferidas.json: o que o reconhecedor entendeu e o ruído de cada gravação
# /tmp/tts/v/bin/python pacote_gente.py monta <pasta> [fora ...]  -> assets/vozes/g0.bin e src/dados/vozesGente.ts, sem as palavras de "fora"
import json,os,sys,subprocess,difflib,re,collections
import numpy as np
sys.path.insert(0,'/home/user/vozes'); sys.path.insert(0,'/home/user/ferramentas-ru/scripts')
A='/home/user/vozes/livres/'; APP=os.environ.get('APP','/home/user/verbo/')
F=json.load(open(A+'fontes.json')); P=json.load(open(A+'pares_reais.json')); N={t:i+1 for i,t in enumerate(json.load(open(A+'escolhidos.json')))}
PASTA=sys.argv[2]; arq=lambda t: os.path.join(PASTA,f'{N[t]:03d}.opus')
# o robô que enviou as do projeto Shtooka não é quem gravou, e uma pessoa assina de dois jeitos (conferido nas páginas das gravações, com autores.mjs)
NOME={'Tsca.bot':'Projeto Shtooka','Pogrebnoj-Alexandroff':'Aleksey Pogrebnoj-Alexandroff'}
def pessoa(t):
    """quem gravou, como a página da gravação pede; "Speaker: Fulano Recorder: Fulano" vira só Fulano"""
    s=F[t]['quem']; m=re.search(r'Speaker:\s*(.+?)\s*(?:Recorder:|\n|$)',s); q=re.sub(r'\s+',' ',m[1] if m else s).strip(); return NOME.get(q,q)
def le(a,sr): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',a,'-ar',str(sr),'-ac','1','-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).copy()
def limpa(au,sr=48000):
    """tira o silêncio das pontas e nivela; devolve também a distância em dB entre a fala e o fundo"""
    au=au-au.mean(); j=480; n=len(au)//j; e=np.sqrt((au[:n*j].reshape(n,j)**2).mean(1)+1e-12); pico=np.sort(e)[-8:].mean(); fundo=np.sort(e)[:max(3,n//10)].mean(); db=20*np.log10(pico/max(fundo,1e-6))
    lim=max(pico*0.03,fundo*3); on=np.where(e>lim)[0]
    if not len(on): return au,db
    a=max(0,on[0]-5)*j; b=min(n,on[-1]+12)*j; au=au[a:b]; at=au[np.abs(au)>0.02*np.abs(au).max()]; au=au*(0.095/max(np.sqrt((at**2).mean()),1e-4)); p=np.abs(au).max()
    if p>0.95: au=au*(0.95/p)
    f=240; au[:f]*=np.linspace(0,1,f); au[-f*5:]*=np.linspace(1,0,f*5); return au,db
lados=lambda e: [(e['a'],e['fa']),(e['b'],e['fb'])]
if sys.argv[1]=='confere':
    import onnx_asr,onnxruntime as ort
    o=ort.SessionOptions(); o.intra_op_num_threads=4; m=onnx_asr.load_model('gigaam-v3-rnnt',sess_options=o); r={}
    from ouve import limpa as so
    for e in P:
        for w,t in lados(e):
            if t in r or not os.path.exists(arq(t)): continue
            au,db=limpa(le(arq(t),48000)); s=np.interp(np.arange(0,len(au),3),np.arange(len(au)),au).astype(np.float32); x=so(w)
            ou=[so(m.recognize(np.pad(s,p),sample_rate=16000)) for p in ((1600,3200),(4800,4800),(8000,2400))]
            r[t]={'w':w,'ouviu':ou,'q':round(max(difflib.SequenceMatcher(None,x,l).ratio() for l in ou),2),'db':round(float(db)),'ms':round(len(au)/48),'quem':pessoa(t),'lic':F[t]['licenca']}
    json.dump(r,open(A+'conferidas.json','w'),ensure_ascii=False,indent=0)
    for t,x in sorted(r.items(),key=lambda y: y[1]['q']): print(x['q'],x['w'],'|',' / '.join(sorted(set(x['ouviu'])))[:40],'|',x['db'],'dB',x['ms'],'ms |',x['quem'][:40],'|',x['lic'])
else:
    from exporta_app import hsh,b36
    C=json.load(open(A+'conferidas.json')); fora=set(sys.argv[3:]); idx=[]; pos=0; vistos={}; bom=[]; os.makedirs(APP+'assets/vozes',exist_ok=True); os.makedirs(APP+'src/dados',exist_ok=True)
    out=open(APP+'assets/vozes/g0.bin','wb')
    for e in P:
        ruim=[w for w,t in lados(e) if t not in C or C[t]['db']<16 or not 250<=C[t]['ms']<=2200 or w in fora]
        if ruim: print('fora',e['tipo'],e['a'],e['b'],[(w,C.get(t,{}).get('db'),C.get(t,{}).get('ms')) for w,t in lados(e)]); continue
        bom.append(e)
        for w,t in lados(e):
            if w in vistos: continue
            au,_=limpa(le(arq(t),48000)); b=subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar','48000','-ac','1','-i','-','-c:a','libopus','-b:a','32k','-frame_duration','40','-map_metadata','-1','-fflags','+bitexact','-f','opus','-'],input=au.astype(np.float32).tobytes(),capture_output=True,check=True).stdout
            out.write(b); idx.append(f"{hsh(w)} g 0 {b36(pos)} {b36(len(b))} {b36(round(len(au)/48))}"); pos+=len(b); vistos[w]=t
    out.close(); json.dump(bom,open(A+'usados.json','w'),ensure_ascii=False,indent=0); ver=b36(pos*31+len(idx))
    # um crédito por pessoa e licença, como a CC BY e a CC BY-SA pedem: quem gravou, a licença e o que mudou
    cr=collections.OrderedDict()
    for w,t in vistos.items(): cr.setdefault((pessoa(t),F[t]['licenca'],F[t]['link'] or ''),[]).append(w)
    j=lambda x: json.dumps(x,ensure_ascii=False)
    open(APP+'src/dados/vozesGente.ts','w',encoding='utf8').write('// Gerado por vozes/pacote_gente.py: palavras do treino de ouvido ditas por gente de verdade (Wikimedia Commons), aparadas e niveladas.\n'
      f'export const VERSAO_GENTE = "{ver}";\nexport const TAMANHO_GENTE: number[] = [{pos}];\nexport const ARQUIVOS_GENTE: number[] = [require(\'../../assets/vozes/g0.bin\')];\nexport const VOZES_GENTE = {json.dumps(chr(10)+chr(10).join(idx)+chr(10))};\n'
      '// quem gravou, com que licença, o endereço da licença e as palavras\nexport const CREDITO_GENTE: [string, string, string, string][] = [\n'+''.join(f'  [{j(q)}, {j(l)}, {j(k)}, {j(", ".join(ws))}],\n' for (q,l,k),ws in sorted(cr.items(),key=lambda x: -len(x[1])))+'];\n')
    print(len(bom),'pares',len(idx),'palavras',round(pos/1e6,2),'MB',collections.Counter(e['tipo'] for e in bom)); print(len(cr),'créditos'); print([(q,l,len(ws)) for (q,l,_),ws in cr.items()])
