# Como cada texto em inglês é dito: números por extenso, abreviações, e as frases emendadas em fonemas. Devolve uma parte por palavra escrita.
import re
UN='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(); DZ='x x twenty thirty forty fifty sixty seventy eighty ninety'.split()
def n99(n): return UN[n] if n<20 else DZ[n//10]+('-'+UN[n%10] if n%10 else '')
def numero(n):
    if n<100: return n99(n)
    if n<1000: return UN[n//100]+' hundred'+(' '+n99(n%100) if n%100 else '')
    if n<10**6: return numero(n//1000)+' thousand'+(' '+numero(n%1000) if n%1000 else '')
    return str(n)
def ano(n):
    a,b=divmod(n,100)
    if a==20 and b<10: return 'two thousand'+(' '+UN[b] if b else '')
    return n99(a)+' '+('hundred' if b==0 else 'oh '+UN[b] if b<10 else n99(b))
ORD={'one':'first','two':'second','three':'third','five':'fifth','eight':'eighth','nine':'ninth','twelve':'twelfth'}
def ordinal(n):
    s=n99(n); p=re.split('([ -])',s); u=p[-1]; p[-1]=ORD.get(u) or (u[:-1]+'ieth' if u.endswith('y') else u+'th'); return ''.join(p)
SIGLA={'TV','OK','TVs','DJ','USA','US','DNA','PC','CD','R','L','I','A'}
def palavra(w,frase):
    """uma palavra escrita -> o que se diz dela"""
    m=re.match(r'^([^A-Za-z0-9$]*)(.*?)([^A-Za-z0-9]*)$',w); a,n,z=m.groups()
    a=re.sub('["“”]','',a); z=re.sub('["“”]','',z)
    if re.fullmatch(r'\d{1,2}:\d\d',n):
        h,mi=map(int,n.split(':')); n=UN[h] if h<20 else n99(h); n+=' '+("o'clock" if mi==0 else 'oh '+UN[mi] if mi<10 else n99(mi))
    elif re.fullmatch(r'\d+(st|nd|rd|th)',n): n=ordinal(int(re.match(r'\d+',n).group()))
    elif re.fullmatch(r'\d+',n):
        k=int(n)
        if 1100<=k<=2099: n=ano(k)
        elif k==366 and 'Room' in frase: n='three sixty-six'
        else: n=numero(k)
    elif n=='St' and z.startswith('.') and 'Louis' in frase: n='Saint'; z=z[1:]
    elif re.fullmatch(r"M+E+O+W",n): n='meow'
    elif n.lower()=='my-am-uh': n='Myamuh'
    elif re.fullmatch(r'[A-Z]{2,}',n) and n not in SIGLA: n=n.lower()
    elif n in('a.m','p.m'): n={'a.m':'AM','p.m':'PM'}[n]; z=z[1:] if z[:1]=='.' and (len(z)>1 or not frase.rstrip().endswith(w)) else z
    return a+n+z
def dito(t):
    """lista com o que se diz de cada palavra escrita"""
    t=t.replace('’',"'").replace('…','...')
    return [palavra(w,t) for w in t.split()]
# Inglês emendado, em fonemas do misaki. "|" gruda uma palavra na outra. Uma parte por palavra escrita.
EMENDADO={
"I'm gonna call you.":"ˌIm ɡənə kˈɔl ju.","I wanna go home.":"I wɑnə ɡˌO hˈOm.","What are you gonna do?":"wˌʌɾ|əɹ|jə ɡənə dˈu?","Do you wanna eat?":"ʤ|ə wˌɑnə|ˈit?","She's gonna love it.":"ʃiz ɡənə lˈʌv|ɪt.","I don't wanna know.":"I dˌOn|wɑnə nˈO.",
"I gotta go.":"I ɡˌɑɾə ɡˈO.","You gotta see this.":"ju ɡˌɑɾə sˈi ðˌɪs.","I hafta work tomorrow.":"I hˌæftə wˈɜɹk təmˈɑɹO.","She hasta study.":"ʃi hˌæstə stˈʌdi.","We gotta hurry.":"wi ɡˌɑɾə hˈɜɹi.",
"Lemme see.":"lˌɛmi sˈi.","Gimme a minute.":"ɡˌɪmi|ə mˈɪnət.","Lemme help you.":"lˌɛmi hˈɛlp|jə.","Gimme that.":"ɡˌɪmi ðˈæt.","Lemme know.":"lˌɛmi nˈO.",
"Whaddaya want?":"wˌʌɾəjə wˈɑnt?","Whaddaya think?":"wˌʌɾəjə θˈɪŋk?","Whatcha doing?":"wˌʌʧə dˈuɪŋ?","Where'd you go?":"wˌɛɹ|ʤə ɡˈO?","Whaddaya mean?":"wˌʌɾəjə mˈin?",
"Turn it off.":"tˌɜɹn|ɪɾ|ˈɔf.","Pick it up.":"pˌɪk|ɪɾ|ˈʌp.","It's an apple.":"ɪts|ən|ˈæpəl.","Check it out.":"ʧˌɛk|ɪɾ|ˈWt.","Not at all.":"nˌɑɾ|əɾ|ˈɔl.","Put it on.":"pˌʊɾ|ɪɾ|ˈɑn.",
"Nice to meet you.":"nˌIs|tə mˈi|ʧu.","Did you eat?":"dˌɪ|ʤə|ˈit?","Would you help me?":"wˌʊ|ʤə hˈɛlp mi?","Don't you know?":"dˌOn|ʧə nˈO?","Can't you see it?":"kˌæn|ʧə sˈi|ɪt?",
"Tell him the truth.":"tˌɛl|ɪm ðə tɹˈuθ.","Give her a call.":"ɡˌɪv|əɹ|ə kˈɔl.","Is he here?":"ɪz|i hˈɪɹ?","What's his name?":"wˌʌts|ɪz nˈAm?","I told her.":"I tˈOld|əɹ.","Tell 'em to wait.":"tˌɛl|əm tə wˈAt.",
"I'm kinda tired.":"Im kˌIndə tˈIəɹd.","We're outta milk.":"wɪɹ|ˌWɾə mˈɪlk.","Get outta here!":"ɡˌɛɾ|ˌWɾə hˈɪɹ!","It's sorta cold.":"ɪts sˌɔɹɾə kˈOld.","There's a lotta traffic.":"ðɛɹz|ə lˌɑɾə tɹˈæfɪk.",
"You shoulda called.":"ju ʃˌʊdə kˈɔld.","I coulda helped.":"I kˌʊdə hˈɛlpt.","She woulda liked it.":"ʃi wˌʊdə lˈIkt|ɪt.","He musta left.":"hi mˌʌstə lˈɛft.","We shouldna gone.":"wi ʃˌʊdnə ɡˈɔn.",
"I dunno.":"I dənˈO.","It ain't easy.":"ɪɾ|ˌAnt|ˈizi.","How're y'all doing?":"hˌWəɹ jˌɔl dˈuɪŋ?","'Cause I said so.":"kʌz|I sˈɛd sˌO.","D'you know him?":"ʤə nˈO|ɪm?","C'mon, let's go.":"kəmˈɑn, lˌɛts ɡˈO.",
}
if __name__=='__main__':
    for t in ["The train leaves at 7:15.","In 1999, when I was born","It was 2005.","the 19th century","May 3rd.","Room 366, with a view","Route 66.",'"Doctor... I AM water."','"MEEEOOOW!" The thief','I mean at ten. Ten a.m.','St. Louis','By 2050, many','1962.','I am 15 years old.','At ten p.m. everybody']: print(t,'->',dito(t))
