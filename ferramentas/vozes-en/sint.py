# Voz americana do app: Kokoro-82M (Apache 2.0) com os fonemas do misaki (Apache 2.0). Devolve o som e o tempo de cada palavra.
import sys, json, re, warnings
warnings.filterwarnings('ignore')
sys.path.insert(0,'/home/user/baixados/misaki/lib')
import numpy as np, spacy, onnxruntime as ort
K='/home/user/baixados/kokoro/'; SPACY='/home/user/baixados/spacy/modelo'
_carrega=spacy.load; NLP=_carrega(SPACY,enable=['tok2vec','tagger','attribute_ruler'])
spacy.util.is_package=lambda n: n.startswith('en_core'); spacy.load=lambda n,**k: NLP
from misaki import en as men
# palavras que o dicionário do misaki não tem (nomes da história e gíria), já em fonemas dele
EXTRA={'gota':'ɡˈOɾə','myamuh':'mIˈæmə','enio':'ˈɛniO','shh':'ʃ',
# cidades da Rota 66
'afton':'ˈæftən','carlinville':'kˈɑɹlənvˌɪl','catoosa':'kətˈusə','chenoa':'ʃənˈOə','claremore':'klˈɛɹmˌɔɹ','cucamonga':'kˌukəmˈʌŋɡə','edwardsville':'ˈɛdwəɹdzvˌɪl','glenrio':'ɡlɛnɹˈiO','halltown':'hˈɔltˌWn','riverton':'ɹˈɪvəɹtən','sapulpa':'səpˈʌlpə','texola':'tɛksˈOlə','tucumcari':'tˈukəmkˌɛɹi',
# fala emendada e palavras que o dicionário não traz
"d'you":'ʤə','whaddaya':'wˌʌɾəjə','whatcha':'wˌʌʧə','getcha':'ɡˈɛʧə','coulda':'kˈʊdə','shoulda':'ʃˈʊdə','woulda':'wˈʊdə','musta':'mˈʌstə','shouldna':'ʃˈʊdnə','meeeooow':'miˈW','goosebump':'ɡˈusbˌʌmp','seatmate':'sˈitmˌAt','seatmates':'sˈitmˌAts','tidied':'tˈIdid','shyer':'ʃˈIəɹ','shyest':'ʃˈIəst','straightest':'stɹˈAtəst','rawer':'ɹˈɔəɹ','rawest':'ɹˈɔəst',
# opções erradas dos exercícios: a pessoa toca e ouve a palavra que não existe
'arriveed':'əɹˈIvid','arrivement':'əɹˈIvmənt','baddest':'bˈædəst','dangerouser':'dˈAnʤəɹəsəɹ','dispossible':'dɪspˈɑsəbəl','easyer':'ˈiziəɹ','expensiver':'ɪkspˈɛnsɪvəɹ','goed':'ɡˈOd','goodship':'ɡˈʊdʃˌɪp','heavyer':'hˈɛviəɹ','honestness':'ˈɑnəstnəs','kindful':'kˈIndfəl','openned':'ˈOpənd','refusement':'ɹɪfjˈuzmənt','unpossible':'ʌnpˈɑsəbəl','unsatisfaction':'ʌnsˌæɾəsfˈækʃən','unuse':'ʌnjˈus'}
# onde o dicionário do misaki erra ou escolhe um jeito menos comum
CERTO={'Anna':'ˈænə','anna':'ˈænə','catch':'kˈæʧ',"how're":'hˌWəɹ',"there're":'ðɛɹəɹ',"what're":'wˌʌɾəɹ',"where're":'wˌɛɹəɹ',"why're":'wˌIəɹ',"who're":'hˌuəɹ','hmm':'hˈʌm'}
ARPA={'AA':'ɑ','AE':'æ','AH':'ʌ','AO':'ɔ','AW':'W','AY':'I','B':'b','CH':'ʧ','D':'d','DH':'ð','EH':'ɛ','ER':'ɜɹ','EY':'A','F':'f','G':'ɡ','HH':'h','IH':'ɪ','IY':'i','JH':'ʤ','K':'k','L':'l','M':'m','N':'n','NG':'ŋ','OW':'O','OY':'Y','P':'p','R':'ɹ','S':'s','SH':'ʃ','T':'t','TH':'θ','UH':'ʊ','UW':'u','V':'v','W':'w','Y':'j','Z':'z','ZH':'ʒ'}
import cmudict
CMU=cmudict.dict()
def de_arpa(f):
    r=''
    for x in f:
        b=x.rstrip('012'); t=x[len(b):]
        if b=='AH' and t=='0': r+='ə'; continue
        if b=='ER' and t=='0': r+='əɹ'; continue
        r+=('ˈ' if t=='1' else 'ˌ' if t=='2' else '')+ARPA[b]
    return r
def reserva(tk):
    w=tk.text.lower()
    if w in EXTRA: return EXTRA[w],4
    if w in CMU: return de_arpa(CMU[w][0]),3
    if w.endswith("'s"):
        b=EXTRA.get(w[:-2]) or (de_arpa(CMU[w[:-2]][0]) if w[:-2] in CMU else None)
        if b: return b+('ᵻz' if b[-1] in 'szʃʒʧʤ' else 's' if b[-1] in 'ptkfθ' else 'z'),3
    print('SEM FONEMA',tk.text,file=sys.stderr); return None,None
class Voz:
    def __init__(s,fios=1):
        o=ort.SessionOptions(); o.intra_op_num_threads=fios; o.inter_op_num_threads=1; o.graph_optimization_level=ort.GraphOptimizationLevel.ORT_ENABLE_ALL
        s.m=ort.InferenceSession(K+'model.onnx',o,providers=['CPUExecutionProvider']); s.v={}
        s.vocab=json.load(open(K+'tokenizer.json'))['model']['vocab']; s.g=men.G2P(trf=False,british=False,fallback=reserva); s.g.lexicon.golds.update(CERTO)
    def estilo(s,nome):
        """'af_heart' ou mistura: 'af_heart*0.6+af_sky*0.4'"""
        if nome not in s.v:
            t=0
            for p in nome.split('+'):
                n,_,q=p.partition('*'); t=t+np.fromfile(f'{K}voices/{n}.bin',np.float32).reshape(-1,1,256)*float(q or 1)
            s.v[nome]=t
        return s.v[nome]
    def fonemas(s,t): return s.g(t)
    def fala(s,t,voz,vel=1.0,fon=None):
        """fon: fonemas já prontos, com espaço ou "|" (grudado) entre as palavras. Devolve som em 24 kHz e [ini,fim] em ms por palavra separada por espaço."""
        seq='';dono=[]; pal=0
        if fon is None:
            ps,tks=s.g(t)
            for k in tks:
                for c in k.phonemes or '':
                    if c in s.vocab: seq+=c; dono.append(pal)
                if k.whitespace: seq+=' '; dono.append(-1); pal+=1
        else:
            for c in fon:
                if c=='|': pal+=1
                elif c==' ': seq+=c; dono.append(-1); pal+=1
                else: assert c in s.vocab,c; seq+=c; dono.append(pal)
        if len(seq)>508: raise ValueError('longa demais: '+t)
        ids=[0]+[s.vocab[c] for c in seq]+[0]
        au,dur=s.m.run(None,{'input_ids':np.array([ids],np.int64),'style':s.estilo(voz)[len(seq)],'speed':np.array([vel],np.float32)})
        au=au[0]; d=np.maximum(1,np.round(dur[0])); pos=np.concatenate([[0],np.cumsum(d)])*25.0
        tempos=[]
        for w in range(pal+1):
            q=[i for i,x in enumerate(dono) if x==w and seq[i] not in '.,!?;:—…"“”()']
            if q: tempos.append([float(pos[q[0]+1]),float(pos[q[-1]+2])])
        return au,tempos,seq
if __name__=='__main__':
    import soundfile
