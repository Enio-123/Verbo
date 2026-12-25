# Junta os clipes em inglês em poucos arquivos (assets/vozes/eN.bin) e escreve o índice do app (src/dados/vozesEn.ts).
# Mesma linha do índice russo: hash do texto | voz | arquivo | começo | tamanho | duração em ms | tempos das palavras
# python3 -P pacote_en.py [--falta] [--remenda]   (--falta: monta com o que já estiver gravado, pra testar; --remenda: só o que mudou, num arquivo a mais)
import json,os,sys,glob,re,shutil
sys.path.insert(0,'/home/user/ferramentas-ru/scripts')
from exporta_app import hsh,b36
V='/home/user/vozes/en/'; A='/home/user/verbo/assets/vozes/'; LIM=44_000_000; falta=0
itens=[]; formas=[]
for x in json.load(open(V+'lista.json')):
    a=V+f"clips/{x['h']}"
    if not os.path.exists(a+'.json'): falta+=1; continue
    m=json.load(open(a+'.json')); (formas if x.get('x') else itens).append((hsh(x['k']),x['v'],a+'.opus',m['d'],m['w'] if len(m['w'])>1 else []))
assert not falta or '--falta' in sys.argv, f'faltam {falta} clipes'
# português da aula no fone, no arquivo do inglês; o que o russo já tinha gravado continua lá
p=V+'pt/lista.json'
if os.path.exists(p):
    for x in json.load(open(p)): itens.append((hsh('pt '+x['t']),'p',V+f"pt/clips/{x['h']}.opus",x['d'],[]))
p=V+'cancoes/lista.json'
if os.path.exists(p):
    for x in json.load(open(p)): itens.append((hsh(x['t']),x['v'],V+'cancoes/'+x['arq'],x['d'],x.get('w',[])))
B36=lambda x:int(x,36)
velhos={}; nv=0
if '--remenda' in sys.argv:
    ts=open('/home/user/verbo/src/dados/vozesEn.ts',encoding='utf8').read(); tam=json.loads(re.search(r'TAMANHO_EN = (\[.*?\])',ts)[1]); nv=len(tam); arqs=[open(A+f'e{i}.bin','rb').read() for i in range(nv)]
    for nome in ('VOZES_EN','FORMAS_EN'):
        for l in json.loads(re.search(nome+r' = (".*?");\n',ts)[1]).strip().split('\n'):
            c=l.split(' '); velhos[(c[0],c[1])]=(int(c[2]),c[3],B36(c[4]))
os.makedirs('/home/user/fora/pacotes',exist_ok=True)
if not nv:
    for a in glob.glob(A+'e*.bin'): shutil.move(a,'/home/user/fora/pacotes/'+os.path.basename(a))
    tam=[]
f=None; n=nv-1; pos=0; mudou=0
def poe(lista):
    global f,n,pos,mudou
    idx=[]; vistos=set()
    for h,v,arq,d,w in lista:
        if (h,v) in vistos: continue
        vistos.add((h,v)); b=open(arq,'rb').read(); t=len(b)
        o=velhos.get((h,v))
        if o and o[2]==t and arqs[o[0]][B36(o[1]):B36(o[1])+t]==b: idx.append(f"{h} {v} {o[0]} {o[1]} {b36(t)} {b36(d)}"+(' '+','.join(b36(a)+'.'+b36(b) for a,b in w) if w else '')); continue
        mudou+=1
        if f is None or pos+t>LIM:
            if f: f.close(); tam.append(pos)
            n+=1; pos=0; f=open(A+f'e{n}.bin','wb')
        f.write(b); idx.append(f"{h} {v} {n} {b36(pos)} {b36(t)} {b36(d)}"+(' '+','.join(b36(a)+'.'+b36(b) for a,b in w) if w else '')); pos+=t
    return idx
I=poe(itens); F=poe(formas)
if f: f.close(); tam.append(pos)
ver=b36(sum(tam)*31+len(I)+len(F))
mods=', '.join(f"require('../../assets/vozes/e{i}.bin')" for i in range(n+1))
open('/home/user/verbo/src/dados/vozesEn.ts','w',encoding='utf8').write('// Gerado por vozes/en/pacote_en.py. Onde está cada fala em inglês dentro dos arquivos de voz, no mesmo formato de vozes.ts.\n'
 f'export const VERSAO_EN = "{ver}";\nexport const TAMANHO_EN = {json.dumps(tam)};\nexport const ARQUIVOS_EN: number[] = [{mods}];\n'
 f'export const VOZES_EN = {json.dumps(chr(10)+chr(10).join(I)+chr(10))};\nexport const FORMAS_EN = {json.dumps(chr(10)+chr(10).join(F)+chr(10))};\n')
print('mudaram',mudou,'|',len(I),'falas',len(F),'formas',n+1,'arquivos',[round(t/1e6,1) for t in tam],'MB; índice',round(os.path.getsize('/home/user/verbo/src/dados/vozesEn.ts')/1e6,2),'MB; faltam',falta)
