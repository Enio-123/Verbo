"""Usa o Verbo num Android virtual e conta o que funcionou.

Uso: roda.py app.apk parte [antes.apk]   (com um Android virtual já ligado; precisa ser imagem google_apis, por causa do adb root)
Partes: licoes, telas, folhas, fala, som, macaco, atualiza. Cada uma roda sozinha, no seu próprio Android. Só a fala tem internet.
LINGUA=en testa o inglês; sem isso, o russo.
atualiza instala antes.apk, põe progresso nele e instala o app.apk por cima: os dois precisam da mesma chave.
As imagens das telas vão para telas/ e, pequenas, para o registro (linhas "IMG nome parte dados"). Cada linha do
resultado começa com PASSOU ou FALHOU.
"""
import base64, io, json, os, random, re, shutil, sqlite3, subprocess, sys, time, zipfile
import xml.etree.ElementTree as ET
from collections import namedtuple
from PIL import Image

APP, AQUI = 'com.enio.verbo', os.path.dirname(os.path.abspath(__file__))
EN = os.environ.get('LINGUA') == 'en'
TRILHA = r'^Idiomas e níveis\. Você está no ' + ('inglês' if EN else 'russo')  # o botão da bandeira, no alto da trilha
falhas, INICIO, LIMITE = [], time.time(), 34 * 60
vivo = {'pid': '', 'quedas': 0}
No = namedtuple('No', 'texto x y ligado caixa toca escreve')
os.makedirs('telas', exist_ok=True)


def adb(*a, t=60, bruto=False):
    try:
        r = subprocess.run(['adb', *a], capture_output=True, timeout=t)
        return r.stdout if bruto else r.stdout.decode('utf-8', 'replace')
    except subprocess.TimeoutExpired:
        return b'' if bruto else ''


def sh(c, **k):
    return adb('shell', c, **k)


def caiu(onde):
    """O app fechou sozinho? Mostra o motivo que o Android anotou."""
    pid = sh(f'pidof {APP}').strip()
    if not vivo['pid'] or pid == vivo['pid']:
        return False
    vivo['quedas'] += 1; vivo['pid'] = pid
    print(f'FALHOU o app fechou sozinho: {onde}', flush=True); falhas.append(f'o app fechou sozinho ({onde})')
    if vivo['quedas'] <= 3:
        linhas = [re.sub(r'^\S+\s+\(\s*\d+\):\s*', '', l) for l in adb('logcat', '-b', 'crash', '-d', '-v', 'brief', t=60).splitlines()]
        uteis = [l for l in linhas if re.search(r'FATAL|Exception|Error|Caused by|signal|Cause:|Abort|^\s+at |#\d\d pc', l)]
        ultimo = max([i for i, l in enumerate(uteis) if re.search(r'FATAL|signal \d', l)] or [0])
        print('\n'.join('  > ' + l[:230] for l in uteis[ultimo:ultimo + 22]), flush=True)
        adb('logcat', '-b', 'crash', '-c')
    return True


def conta(ok, nome, extra=''):
    print(('PASSOU ' if ok else 'FALHOU ') + nome + (f': {extra}' if extra else ''), flush=True)
    if not ok:
        falhas.append(nome); caiu(nome)
    return ok


def foto(nome):
    b = adb('exec-out', 'screencap', '-p', bruto=True)
    open(f'telas/{nome}.png', 'wb').write(b)
    try:
        i = Image.open(io.BytesIO(b)).convert('RGB')
        i = i.resize((400, round(i.height * 400 / i.width)), Image.LANCZOS)
        o = io.BytesIO(); i.save(o, 'JPEG', quality=62)
        t = base64.b64encode(o.getvalue()).decode()
        for k in range(0, len(t), 6000):
            print('IMG', nome, k // 6000, t[k:k + 6000], flush=True)
    except Exception as e:
        print('sem imagem de', nome, e, flush=True)


def nos(vezes=3):
    """O que o leitor de tela enxerga agora, só do Verbo. Vazio: o app não está na frente. None: a tela não parou quieta."""
    mexendo = False
    for _ in range(vezes):
        x = adb('exec-out', 'uiautomator', 'dump', '/dev/tty', t=40)
        if 'idle state' in x:
            mexendo = True
            if vezes > 1: print('  (a tela não para quieta, não deu pra ler)', flush=True)
        i, f = x.find('<?xml'), x.rfind('</hierarchy>')
        if i >= 0 and f > 0:
            r = []
            for n in ET.fromstring(x[i:f + 12]).iter('node'):
                t, c = n.get('content-desc') or n.get('text') or '', list(map(int, re.findall(r'-?\d+', n.get('bounds'))))
                escreve = n.get('class', '').endswith('EditText')
                if n.get('package') == APP and (t or escreve) and c[2] > c[0] and c[3] > c[1]:
                    r.append(No(t, (c[0] + c[2]) // 2, (c[1] + c[3]) // 2, n.get('enabled') == 'true', c, n.get('clickable') == 'true', escreve))
            return r
        if vezes > 1: time.sleep(0.6)
    return None if mexendo and vezes == 1 else []


def tudo(ns=None):
    return ' | '.join(n.texto for n in (nos() if ns is None else ns)) or '(o app não está na tela)'


def busca(ns, rx):
    r = [n for n in ns if re.search(rx, n.texto)]
    return sorted(r, key=lambda n: not n.toca)[0] if r else None


def acha(rx, espera=0.0):
    fim = time.time() + espera
    while True:
        r = busca(nos(), rx)
        if r or time.time() >= fim:
            return r
        time.sleep(0.4)


LARG, ALT = 1080, 2400


def bate(n, pausa=0.8):
    sh(f'input tap {n.x} {n.y}'); time.sleep(pausa)


def toca(rx, espera=6.0, rola=0, pausa=0.8):
    for k in range(rola + 1):
        n = acha(rx, espera if k == 0 else 0)
        # escondido atrás da barra de baixo ou do topo não conta; e a lista pode ainda estar correndo
        for _ in range(5 if n and rola else 0):
            m = acha(rx)
            if not m or abs(m.y - n.y) < 6: n = m or n; break
            n = m
        if n and (not rola or ALT * 0.12 < n.y < ALT * 0.86):
            bate(n, pausa); return n
        if k < rola:
            sh(f'input swipe 500 {int(ALT * .7)} 500 {int(ALT * .36)} 600'); time.sleep(0.7)
    return None


def volta():
    sh('input keyevent 4'); time.sleep(0.9)


def som():
    """(tocando agora?, quantas vezes o app começou a tocar, o que o Android diz)"""
    if not vivo.get('uid'):
        m = re.search(r'uid:(\d+)', sh(f'pm list packages -U {APP}')); vivo['uid'] = m.group(1) if m else '?'
    u, d = vivo['uid'], sh('dumpsys audio')
    meus = set(re.findall(rf'piid:(\d+)[^\n]*?u(?:id)?/pid:{u}/', d))
    return bool(re.search(rf'u/pid:{u}/\d+[^\n]*state:started', d)), sum(len(re.findall(rf'piid:{k} (?:state|event):started', d)) for k in meus), d


def tocando():
    return som()[0]


def ouviu(antes, espera=3.0):
    """Tocou alguma coisa depois de `antes` (o segundo valor de som())?"""
    fim = time.time() + espera
    while True:
        agora, vezes, d = som()
        if agora or vezes > antes:
            return True
        if time.time() > fim:
            print(f"  uid {vivo['uid']}. O Android diz:", ' // '.join(l.strip()[:170] for l in d.splitlines() if 'piid' in l)[-1200:], flush=True)
            return False
        time.sleep(0.2)


def fecha():
    vivo['pid'] = ''; sh(f'am force-stop {APP}'); time.sleep(1)


def abrir():
    t = time.time(); r = sh(f'am start -W -n {APP}/.MainActivity', t=90); m = re.search(r'TotalTime: (\d+)', r)
    vivo['pid'] = sh(f'pidof {APP}').strip()
    return int(m.group(1)) if m else round((time.time() - t) * 1000)


def na_frente():
    return APP in ''.join(l for l in sh('dumpsys activity activities').splitlines() if 'ResumedActivity' in l)


def raiz():
    if not vivo.get('raiz'):
        adb('root'); time.sleep(3); adb('wait-for-device'); vivo['raiz'] = True


def instala(arquivo):
    """Instala o arquivo do jeito que veio e devolve a resposta do Android.

    O carregador do React Native (SoLoader 0.12) só abre, de dentro do APK, as bibliotecas do primeiro processador que o
    aparelho aceita. No celular é o ARM. No Android virtual é o x86_64, mesmo ele também rodando ARM, e o app de ARM não
    abre. Nesse caso as bibliotecas do próprio APK são copiadas pra pasta de bibliotecas do app, onde ele procura antes.
    """
    r = adb('install', '-r', '-g', arquivo, t=300).strip()
    aceita = sh('getprop ro.product.cpu.abilist').strip().split(',')
    with zipfile.ZipFile(arquivo) as z:
        libs = [n for n in z.namelist() if re.fullmatch(r'lib/[^/]+/[^/]+\.so', n)]
        tem = {n.split('/')[1] for n in libs}
        usa = next((a for a in aceita if a in tem), '')
        print('  processadores no APK:', ', '.join(sorted(tem)), '| este Android usa:', usa, flush=True)
        if 'Success' not in r or not usa or usa == aceita[0]:
            return r
        shutil.rmtree('libs', ignore_errors=True); os.makedirs('libs')
        for n in libs:
            if n.startswith(f'lib/{usa}/'):
                open(os.path.join('libs', os.path.basename(n)), 'wb').write(z.read(n))
    raiz()
    pasta = os.path.dirname(sh(f'pm path {APP}').strip().splitlines()[0].replace('package:', '')) + '/lib'
    destino = pasta + '/' + {'arm64-v8a': 'arm64', 'armeabi-v7a': 'arm'}.get(usa, usa)
    sh('rm -rf /data/local/tmp/libs'); adb('push', 'libs', '/data/local/tmp/libs', t=180)
    sh(f'mkdir -p {destino}; cp /data/local/tmp/libs/*.so {destino}/; chown -R system:system {pasta}; chmod -R 755 {pasta}; restorecon -R {pasta}; rm -rf /data/local/tmp/libs', t=180)
    print('  bibliotecas de ARM copiadas pra pasta do app:', sh(f'ls {destino} | wc -l').strip(), flush=True)
    return r


def grava(**chaves):
    """Troca o que o app guarda no aparelho, mexendo no banco dele com ele fechado."""
    raiz(); fecha()
    db = f'/data/data/{APP}/databases/RKStorage'
    dono = sh(f'stat -c %U:%G {db}').strip()
    if ':' not in dono:
        return False
    adb('pull', db, 'banco.db')
    c = sqlite3.connect('banco.db')
    for k, v in chaves.items():
        c.execute('insert or replace into catalystLocalStorage values(?,?)', (k, json.dumps(v)))
    c.commit(); c.close()
    sh(f'rm -f {db}-journal {db}-wal {db}-shm'); adb('push', 'banco.db', db); sh(f'chown {dono} {db}; restorecon {db}')
    return True


def por_estado(estado, **mais):
    js, dia = sh("date '+%a %b %d %Y|%Y-%m-%d'").strip().split('|')
    estado['ajustes']['ouvidoPulado'] = js; estado['ofensiva']['ultimo'] = dia; estado['diasFeitos'] = [dia]  # sem o minuto de ouvido no começo: o relógio dele não deixa ler a tela
    return grava(**{'verbo.sessao': {'tipo': 'local'}, 'verbo.estado.v1': {'estado': estado, 'versao': 0}, **mais})


def aba(nome):
    n = [x for x in nos() if x.texto.split(',')[0] == nome and x.y > ALT * 0.8]
    if not n:
        return False
    bate(n[0], 1); return True


def na_lista(x):
    """Está na aba Praticar: tem a barra de baixo e um cartão dela. O cartão sozinho não basta, porque a lista de conversas também mostra o Ligar pra Gota."""
    return any(n.texto.split(',')[0] == 'Praticar' and n.y > ALT * 0.8 for n in x) and bool(busca(x, r'^(Conversar com a Gota|Ligar pra Gota|Letra de mão|Provas de nível)\.'))


def praticar():
    """Volta até a lista do Praticar, de onde estiver."""
    for _ in range(4):
        x = nos()
        if na_lista(x):
            return True
        if not x:
            caiu('voltando pra lista'); abrir(); acha(r'^Praticar$', 15)
        if not aba('Praticar'):
            volta()
    fecha(); abrir(); acha(r'^Praticar$', 20)
    return aba('Praticar')


def entrar(rot):
    """Abre um cartão do Praticar e confere que a tela que abriu é a dele.

    O 'input swipe' espera o app responder a cada passo. Se o app demora mais que o gesto, o Android manda só o dedo descendo e
    subindo, e o gesto vira um toque no cartão que estava embaixo. Com dedo de verdade isso não acontece.
    """
    r = '^' + re.escape(rot)
    for _ in range(4):
        praticar()
        if not acha(r + r'\.'):
            for _ in range(4): sh(f'input swipe {LARG // 2} {int(ALT * .35)} {LARG // 2} {int(ALT * .78)} 600')
            time.sleep(0.9)
        n = toca(r + r'\.', rola=6) if na_lista(nos()) else None
        if n:
            for _ in range(8):
                x = nos()
                if x and not na_lista(x): break
                time.sleep(0.5)
            if busca(x, r): return n
        print(f'  (não abriu {rot}, tenta de novo: {tudo()[:110]})', flush=True)
    return None


# ------------------------------------------------------------------ jogar uma lição do começo ao fim, respondendo ao acaso
TIPOS = [('decifrar', 'Descubra antes'), ('inedita', 'Leia sem ouvir|Você nunca viu|Prove de novo'), ('acento', 'puxa a voz'), ('aspecto', 'ainda corre'), ('peca', 'placa|Monte a palavra'),
         ('mapa', 'O que ele fez|O que o carro'), ('falar', 'Fale esta frase'), ('nova', '[Ll]etra nova'), ('montar', '[Mm]onte|[Tt]raduza'), ('ouvir', '[Ee]screva'), ('pares', '[Ll]igue|pares'),
         ('lacuna', '[Cc]omplete'), ('imagem', 'Qual destes'), ('escolha', 'significa|Como se diz|Que som|Qual letra')]
FORA = re.compile(r'^(Sair|Voltar|Verificar|Continuar|Fechar|Ouvir.*|Ver o caminho.*|Pular.*)$')
SEGUE = r'^(Continuar|Provar em outra frase|Não posso falar agora|Pular hoje|Ir pra lição)$'


def jogar(nome, minutos=11):
    fim, vistos, passos, rodada, antes = time.time() + minutos * 60, set(), 0, 0, ''
    while time.time() < fim:
        ns = nos(); t = tudo(ns)
        if not ns:
            return f'saiu do app depois de {passos} exercícios'
        if 'Lição concluída' in t:
            foto(f'{nome}-fim'); return f'fim com {passos} exercícios, tipos: {", ".join(sorted(vistos))}'
        if any(re.match('^Fechar$', n.texto) and n.caixa[3] - n.caixa[1] > ALT * 0.9 for n in ns if n.toca):  # um toque ao acaso abriu o raio-x de uma palavra
            volta(); time.sleep(0.5); continue
        ty = next((k for k, rx in TIPOS if re.search(rx, t)), 'outro')
        if ty not in vistos:
            vistos.add(ty); foto(f'{nome}-{ty}')
        s = busca([n for n in ns if n.toca and n.ligado], SEGUE)
        if s:
            passos += 1; rodada = 0; bate(s, 0.5); continue
        v = busca([n for n in ns if n.toca], r'^Verificar$')
        if v and v.ligado:
            bate(v, 0.5); continue
        ed = [n for n in ns if n.escreve]
        if ed and rodada == 0:
            bate(ed[0], 1.2)
            if ty == 'ouvir' and 'teclado' not in vistos:
                vistos.add('teclado'); conta('isVisible=true' not in sh('dumpsys window InputMethod'), 'tocar no campo não abre o teclado do celular por cima do russo'); foto(f'{nome}-{ty}-campo')
            sh('input text "da"'); time.sleep(0.4); rodada = 1; continue
        ops = [n for n in ns if n.toca and n.ligado and not n.escreve and not FORA.search(n.texto) and ALT * 0.1 < n.y]
        if not ops:
            time.sleep(0.6); rodada += 1
            if rodada > 12:
                return f'parou: {t[:300]}'
            continue
        if ty == 'pares':
            e, d = [n for n in ops if n.x < LARG / 2], [n for n in ops if n.x >= LARG / 2]
            for a in e[:1]:
                for b in d:
                    sh(f'input tap {a.x} {a.y}; input tap {b.x} {b.y}'); time.sleep(0.15)
        else:
            random.shuffle(ops)
            for n in ops[:1 if rodada == 0 else 9]:
                sh(f'input tap {n.x} {n.y}'); time.sleep(0.4)
        rodada += 1
        if rodada > 14:
            return f'parou em {ty}: {t[:300]}'
    return f'acabou o tempo com {passos} exercícios'


def parte_licoes():
    conta(bool(toca(r'^Lição 1$')) and bool(acha(r'^Sair$', 15)), 'abre a primeira lição'); foto('03-licao')
    volta(); conta(bool(acha(TRILHA, 8)), 'voltar do Android sai da lição')
    toca(r'^Lição 1$'); r = jogar('L1'); conta(r.startswith('fim'), 'joga a primeira lição inteira', r)
    toca(r'^Continuar$'); time.sleep(1)
    fecha(); abrir(); conta(bool(acha(r'^Lição 1, concluída', 20)), 'fechou e abriu: a lição continua feita', tudo()[:160]); foto('04-depois')
    com_estado()
    conta(bool(toca(r'^Começar$')) and bool(acha(r'^Sair$', 10)), 'tocar em Começar abre a lição'); r = jogar('LX', 9); conta(r.startswith('fim'), 'joga uma lição do meio do curso', r)
    toca(r'^Continuar$'); time.sleep(1); foto('05-volta')


def com_estado(**mais):
    conta(por_estado(json.load(open(os.path.join(AQUI, 'estado_en.json' if EN else 'estado.json'))), **mais), 'troca o progresso pelo de teste')
    print('abriu com progresso em', abrir(), 'ms', flush=True)
    conta(bool(acha(r'^Começar$', 30)), 'trilha abre na lição da vez'); foto('05-trilha-cheia')


DOS_DOIS = [('Conversar com a Gota', 'conversas'), ('Ligar pra Gota', 'ligacao'), ('Missões do dia a dia', 'missoes'), ('Histórias', 'historias'), ('Rádio da Gota', 'radio'), ('Câmera', 'camera'), ('Aula no fone', 'fone')]
TELAS = DOS_DOIS + ([('Sons trocados', 'sons'), ('Falsos amigos', 'falsos'), ('Frase traduzida', 'traduzida'), ('Linha do tempo', 'tempos'), ('Verbo com partícula', 'phrasal'), ('Inglês emendado', 'emendado')] if EN else
                    [('Gente de verdade', 'reais'), ('Ouvido russo', 'ouvido'), ('Desenho da voz', 'curva'), ('Ela manda, você faz', 'ordens'), ('Peças', 'pecas'), ('Mapa do movimento', 'mapa'), ('Pedra e areia', 'aspecto'),
                     ('Letra de mão', 'mao'), ('Xadrez em russo', 'xadrez')]) + [('Duelo de um minuto', 'duelo'), ('Provas de nível', 'provas')]


def parte_telas():
    com_estado()
    for a, quer in (('Revisão', r'^Revisão do dia'), ('Perfil', r'^Palavras que você já entende'), ('Praticar', r'^Conversar com a Gota\.')):
        aba(a); abriu = acha(quer, 8); foto(f'06-{a}'); conta(bool(abriu), f'aba {a}', '' if abriu else tudo()[:300])
    for rot, nome in TELAS:
        ok = toca('^' + re.escape(rot) + r'\.', rola=5); time.sleep(0.8)
        if nome == 'ouvido':  # o relógio não para e o leitor de tela só lê tela quieta: aqui vale o app vivo na frente, e a imagem
            foto(f'10-{nome}'); conta(bool(ok) and na_frente() and not caiu(rot), f'abre {rot}', 'olhar a imagem 10-ouvido')
        else:
            ns = nos(); x = tudo(ns); foto(f'10-{nome}')
            certo = bool(ok) and bool(ns) and 'travou' not in x and bool(busca(ns, r'^(Voltar|Sair)$'))
            conta(certo, f'abre {rot}', x[:200] if ok else f'não achei o botão. Na tela: {x[:300]}')
        if ok:
            volta()
            if not conta(bool(acha(r'^Praticar$', 6)), f'voltar de {rot}'):
                praticar()
        if time.time() - INICIO > LIMITE - 90:
            print('faltou tempo para as telas depois de', rot, flush=True); return
    parte_rede()


def registro(nome='nenhum erro no registro do Android'):
    e = [l for l in adb('logcat', '-d', '-v', 'brief', t=60).splitlines() if re.search(r'FATAL EXCEPTION|JavascriptException|E/ReactNativeJS|ANR in com\.enio', l)]
    conta(not e, nome, ' // '.join(dict.fromkeys(l[:260] for l in e))[:2500]); adb('logcat', '-b', 'all', '-c')


def parte_rede():
    """Erros provocados de propósito (testes/android/provoca.py põe os botões, só no APK de teste)."""
    registro('nenhum erro no registro antes dos provocados')
    com_estado(**{'verbo.provoca': 1})
    if not acha(r'^Erro no toque$', 8):
        print('este APK não tem os botões que provocam erro', flush=True); return
    for k, b in enumerate(('Erro no toque', 'Erro no relógio')):
        toca(f'^{b}$'); time.sleep(1.2); ok = bool(acha(r'^Deu um erro aqui$', 8)); foto(f'50-rede-{k}')
        conta(ok and not caiu(b), f'{b}: o app avisa e continua aberto', tudo()[:260]); toca(r'^Continuar$')
        conta(bool(acha(r'^Praticar$', 8)), f'{b}: dá pra continuar de onde estava')
    toca(r'^Erro na tela$'); time.sleep(1.2); conta(bool(acha(r'^Esta tela travou$', 8)) and not caiu('erro na tela'), 'Erro na tela: o app mostra o aviso', tudo()[:200]); foto('50-rede-tela')
    toca(r'^Voltar pra trilha$'); conta(bool(acha(r'^Começar$', 10)), 'Erro na tela: volta pra trilha')
    conta('erro de teste num toque' in adb('logcat', '-d', '-v', 'brief', t=60), 'o motivo fica no registro do aparelho'); adb('logcat', '-b', 'all', '-c')



def parou(onde):
    """A tela não responde mais ao toque: mostra o que cada linha de execução do app está fazendo."""
    pid = sh(f'pidof {APP}').strip()
    print(f'--- parou em {onde}. Gasto por linha de execução:'); print('\n'.join('  ' + l[:150] for l in sh(f'top -H -b -n 1 -p {pid} -o PID,TID,S,%CPU,CMDLINE,CMD | head -22').splitlines()))
    raiz(); pilhas = sh(f'debuggerd -b {pid}', t=90)
    for bloco in re.split(r'\n(?="[^"\n]*" sysTid=)', pilhas):
        if re.match(r'"(mqt_|com\.enio|main|hermes|[^"]*[Nn]ative)', bloco): print('\n'.join('  ' + l[:210] for l in bloco.splitlines()[:26]), flush=True)
    for l in [l for l in adb('logcat', '-d', '-v', 'time', t=60).splitlines() if re.search(r'ReactNative|com\.enio|WindowManager|Dialog|AndroidRuntime', l)][-40:]: print('  |', l[:230], flush=True)


def parte_folhas():
    """Abre e fecha muitas vezes as folhas que sobem de baixo. Uma em cada tantas pode abrir cortada ou não responder, e uma vez só não mostra isso."""
    com_estado(**{'verbo.provoca': 1}); cortadas = 0; total = 0
    def folha(abre, sinal, fecham, vezes):
        nonlocal cortadas, total
        for k in range(vezes):
            total += 1; toca(abre, pausa=0.3); n = acha(sinal, 10)
            if not n:
                foto(f'60-nao-abriu-{total}'); parou(f'{abre}, vez {k + 1}'); return conta(False, f'a folha abre todas as vezes ({abre})', f'vez {k + 1}: {tudo()[:200]}')
            veu = acha(r'^Fechar$')
            if veu and veu.caixa[3] - veu.caixa[1] < ALT * 0.99:
                cortadas += 1; foto(f'61-cortada-{total}'); print(f'  folha cortada na vez {k + 1}: {veu.caixa} de {ALT}', flush=True)
            como = fecham[k % len(fecham)]
            if como == 'voltar': volta()
            elif como == 'fora': sh(f'input tap {LARG // 2} {int(ALT * .08)}'); time.sleep(0.6)
            else: toca(como, pausa=0.3)
            fim = time.time() + 10
            while acha(sinal) and time.time() < fim: time.sleep(0.5)
            if acha(sinal):
                foto(f'62-nao-fechou-{total}'); parou(f'{abre}, vez {k + 1}, fechando com {como}'); return conta(False, f'a folha fecha todas as vezes ({abre})', f'vez {k + 1}, com {como}')
        return conta(True, f'a folha abre e fecha {vezes} vezes ({abre})')
    folha(r'^Idiomas e níveis\.', r'^A2.*paradas$|^Básico.*paradas$|, \d+ de \d+ paradas$', ['voltar', 'fora'], 24)
    folha(r'^Erro no toque$', r'^Deu um erro aqui$', [r'^Continuar$', 'voltar', 'fora'], 24)
    folha(r'^Regra da unidade', r'^Fechar$', ['voltar', 'fora'], 12)
    conta(cortadas == 0, 'nenhuma folha abre cortada', f'{cortadas} de {total}')
    adb('logcat', '-b', 'all', '-c')  # os erros daqui foram provocados pelos botões


def explora(nome, seg, r):
    """Toca ao acaso em tudo que dá pra tocar, dando preferência ao que ainda não tocou."""
    fim, n, ja = time.time() + seg, 0, {}
    while time.time() < fim:
        x = nos(1)
        if caiu(nome):
            abrir(); acha(r'^Praticar$', 20); return n
        if x is None:  # tela em movimento: toca às cegas
            for _ in range(5):
                sh(f'input tap {r.randrange(60, LARG - 60)} {r.randrange(int(ALT * .1), int(ALT * .95))}'); n += 1; time.sleep(0.25)
            continue
        if not x:  # abriu outra coisa do Android por cima
            volta()
            if not na_frente(): abrir()
            continue
        t = tudo(x)
        if re.search('Deu um erro aqui|Esta tela travou', t):
            conta(False, f'erro no meio de {nome}', t[:400]); foto(f'60-erro-{len(falhas)}'); toca(r'^(Continuar|Voltar pra trilha)$'); continue
        ops, sorte = [o for o in x if o.toca and o.ligado and ALT * 0.03 < o.y < ALT * 0.97], r.random()
        if sorte < 0.12 or not ops:
            a, b = (.75, .3) if r.random() < .7 else (.3, .75); sh(f'input swipe {LARG // 2} {int(ALT * a)} {LARG // 2} {int(ALT * b)} 200')
        elif sorte < 0.15:
            o = r.choice(ops); sh(f'input swipe {o.x} {o.y} {o.x} {o.y} 700')  # segurar
        elif any(o.escreve for o in x) and sorte < 0.25:
            o = [o for o in x if o.escreve][0]; bate(o, 0.3); sh('input text "' + r.choice(['da', 'privet', '12', 'x%sy']) + '"')
        else:
            sair = re.compile(r'^(Sair|Voltar|Agora não|Fechar)$')
            o = min(ops, key=lambda o: (ja.get(o.texto, 0) + (3 if sair.search(o.texto) else 0), r.random())); ja[o.texto] = ja.get(o.texto, 0) + 1; bate(o, 0.35)
        n += 1
    return n


def parte_macaco():
    com_estado(); r, total = random.Random(int(sh('getprop ro.build.version.sdk') or 1)), 0
    for rot, nome in TELAS:
        if time.time() - INICIO > LIMITE - 200:
            print('faltou tempo antes de', rot, flush=True); break
        antes = len(falhas); por_estado(json.load(open(os.path.join(AQUI, 'estado_en.json' if EN else 'estado.json')))); abrir(); acha(r'^Praticar$', 20)
        if not entrar(rot):
            conta(False, f'achar {rot}', tudo()[:200]); continue
        n = explora(rot, 45, r); total += n; foto(f'60-{nome}'); conta(len(falhas) == antes, f'{n} toques ao acaso em {rot}')
    antes = len(falhas); n = explora('a trilha', 40, r); total += n; conta(len(falhas) == antes, f'{n} toques ao acaso na trilha')
    # e o macaco do próprio Android, bem mais rápido
    fecha(); abrir(); acha(r'^Praticar$', 20)
    m = sh(f'monkey -p {APP} --pct-touch 78 --pct-motion 12 --pct-majornav 4 --pct-nav 6 --pct-syskeys 0 --pct-appswitch 0 --pct-anyevent 0 --throttle 60 -s 7 -v 2000', t=240)
    ev = re.search(r'Events injected: (\d+)', m); conta(bool(ev) and 'aborted' not in m and not caiu('o macaco do Android'), 'o macaco do Android bate na tela sem derrubar o app', f'{ev.group(1)} eventos' if ev else m[-300:])
    print('toques ao acaso no total:', total, flush=True)


def servidor():
    """O app fala com o servidor de verdade? Um usuário que não existe tem de voltar com a recusa dele. Não cria nada."""
    for k, texto in enumerate(('robo.que.nao.existe', 'senha-errada')):
        ed = sorted([n for n in nos() if n.escreve], key=lambda n: n.y)
        if len(ed) < 2:
            return conta(False, 'acha os campos de entrar', tudo()[:300])
        bate(ed[k], 1); sh(f'input text "{texto}"'); time.sleep(0.6)
        if 'isVisible=true' in sh('dumpsys window InputMethod'):
            volta()
    b = sorted([n for n in nos() if n.texto == 'Entrar' and n.toca], key=lambda n: n.y)
    if b: bate(b[-1], 0.5)
    x = acha(r'Usuário ou senha errados', 20); foto('01-entrar-errado')
    return conta(bool(x), 'fala com o servidor de verdade', '' if x else tudo()[:300])


def claridade():
    """Do preto (0) ao branco (255): o tom que mais aparece na tela."""
    i = Image.open(io.BytesIO(adb('exec-out', 'screencap', '-p', bruto=True))).convert('L').resize((90, 200))
    return sorted(i.getdata())[90 * 100]


def tema():
    """O app acompanha o claro e o escuro do celular, mesmo já estando aberto."""
    for noite in ('yes', 'no'):
        sh(f'cmd uimode night {noite}'); time.sleep(3); foto('07-escuro' if noite == 'yes' else '07-claro'); c = claridade()
        conta(bool(acha(r'^Começar$', 10)) and not caiu('trocar claro e escuro') and (c < 80 if noite == 'yes' else c > 175), 'o app fica ' + ('escuro' if noite == 'yes' else 'claro') + ' junto com o celular', f'tom {c} de 255')


def parte_fala():
    com_estado(); tema(); aba('Praticar')
    # conversa com o teclado do Android por cima
    if entrar('Conversar com a Gota') and toca(r'^Na lanchonete' if EN else r'^No café', rola=3):
        toca(r'^Escrever em vez de falar$', espera=25); time.sleep(0.6); foto('11-conversa')
        toca(r'^Escreva em (russo|inglês)$'); time.sleep(1.5); foto('12-conversa-teclado')
        conta('isVisible=true' in sh('dumpsys window InputMethod'), 'o teclado do celular abre na conversa')
        sh('input text "%s"' % ('a%ssoda%splease' if EN else 'chay')); time.sleep(0.8); n = acha(r'^Enviar$'); foto('13-conversa-escrita')
        conta(bool(n) and n.caixa[2] <= LARG, 'dá pra escrever e enviar com o teclado aberto', '' if n else tudo()[:300])
        toca(r'^Enviar$'); time.sleep(6); foto('14-conversa-resposta'); conta(bool(nos()), 'a conversa segue depois de enviar', tudo()[:300])
    else:
        conta(False, 'abre a conversa do café', tudo()[:300])
    # microfone: aqui ninguém fala, então o app tem de dizer isso sem travar
    if entrar('Ligar pra Gota') and toca(r'^Ligar$'):
        time.sleep(9); foto('18-ligacao'); x = nos(); conta(bool(x) and not busca(x, 'travou'), 'a ligação abre com o microfone do Android', tudo(x)[:300])
        toca(r'^Desligar$'); time.sleep(1); foto('19-ligacao-fim')
    if EN: return
    # letra de mão: o dedo desenha de verdade
    if entrar('Letra de mão') and toca(r'^а\s+к'):
        time.sleep(3); foto('15-mao')
        for a in ((.62, .33, .40, .40), (.40, .40, .40, .56), (.40, .56, .62, .40), (.62, .33, .62, .58)):
            sh(f'input swipe {int(LARG * a[0])} {int(ALT * a[1])} {int(LARG * a[2])} {int(ALT * a[3])} 400')
        time.sleep(0.5); n = acha(r'^Conferir$'); foto('16-mao-riscada'); conta(bool(n) and n.ligado, 'o dedo escreve na folha', '' if n else tudo()[:300])
        toca(r'^Conferir$'); time.sleep(0.8); foto('17-mao-conferida')
    else:
        conta(False, 'abre a primeira lição da letra de mão', tudo()[:300])
    # desenho da voz: grava pelo microfone
    if entrar('Desenho da voz'):
        time.sleep(0.6); toca(r'^1|frase|pergunta', rola=1); time.sleep(1); foto('25-curva'); x = nos(); conta(bool(x) and not busca(x, 'travou'), 'abre um treino do desenho da voz', tudo(x)[:200])
    # ordens com o corpo: o sensor do aparelho responde
    if entrar('Ela manda, você faz') and toca(r'^Celular na mão', rola=2):
        # as ordens vêm sorteadas, e metade é só pro corpo (senta, levanta): passa por elas até vir uma que o celular mede
        toca(r'^Começar$'); feitas = 0
        while feitas < 7 and not acha(r'O celular sente o movimento', 3):
            feitas += 1; toca(r'^Já fiz$'); ops = [n for n in nos() if n.toca and n.ligado and not re.search(r'^(Sair|Ouvir|Ver a|Já fiz|Continuar)', n.texto)]
            if ops: bate(ops[-1])
            toca(r'^Continuar$')
        foto('26-ordens'); conta(bool(acha(r'O celular sente o movimento', 3)), 'o sensor de movimento responde', f'depois de {feitas} ordens sem sensor. ' + tudo()[:200])


def parte_som():
    com_estado(); aba('Praticar')
    if EN:
        for rot, nome in (('Histórias', 'historia'), ('Inglês emendado', 'emendado')):
            entrar(rot); time.sleep(0.8); toca(r'^Coffee\? No' if nome == 'historia' else r'^gonna, wanna', rola=2)
            time.sleep(1.2); foto(f'20-{nome}'); a = som()[1]; toca(r'^Ouvir', pausa=0.2); conta(ouviu(a), f'toca a voz em inglês em {rot}')
    else:
        entrar('Gente de verdade'); time.sleep(0.6)
        toca(r'frases|Cumprimentos|Conversa|Oi'); time.sleep(0.8); foto('20-reais'); a = som()[1]; toca(r'^Ouvir', pausa=0.2); conta(ouviu(a), 'toca a voz de gente de verdade')
    entrar('Aula no fone'); toca(r'Montar a aula'); t = time.time(); n = acha(r'^Tocar$', 90)
    conta(bool(n), 'monta a aula de 10 minutos no fone', f'{time.time() - t:.1f} s')
    a = som()[1]; onde = toca(r'^Tocar$'); conta(ouviu(a, 6), 'a aula toca'); foto('21-fone')
    sh('input keyevent 26'); time.sleep(6); conta(tocando(), 'a aula continua com a tela apagada')
    sh('input keyevent 224'); sh('wm dismiss-keyguard'); time.sleep(1.5); foto('22-fone-volta')
    if onde:
        bate(onde, 1.5); conta(not tocando(), 'pausar para o som')
    entrar('Rádio da Gota'); time.sleep(0.6); foto('23-radio-lista'); time.sleep(3); foto('23-radio-lista-depois'); toca(r'^1\. ', rola=1); time.sleep(1); a = som()[1]; toca(r'^Tocar$'); conta(ouviu(a, 6), 'a rádio toca'); foto('24-radio')
    entrar('Rádio da Gota'); time.sleep(0.6); toca(r'^(Row, Row|Чи.?жик|Кали.?нка)', rola=5); time.sleep(1); a = som()[1]; toca(r'^Tocar$'); conta(ouviu(a, 6), 'a música toca'); time.sleep(4); foto('24-musica')
    # câmera com o reconhecedor de verdade
    entrar('Câmera'); toca(r'^Apontar a câmera$'); t = time.time(); n = acha(r'Reconhecer o que está', 40)
    while n and not n.ligado and time.time() - t < 60: n = acha(r'Reconhecer o que está')
    s = time.time() - t; foto('30-camera'); conta(bool(n) and n.ligado, 'a câmera abre e o reconhecedor carrega', f'{s:.1f} s' if n else tudo()[:300])
    if n:
        t = time.time(); toca(r'Reconhecer o que está'); x = acha(r'Nenhum destes|Não é isso|Tentar de novo', 40)
        conta(bool(x), 'reconhece uma foto dentro do aparelho', f'{time.time() - t:.1f} s: {tudo()[:200]}'); foto('31-camera-achou')
    if EN: return
    # quanto a Gota demora pra pensar no xadrez
    entrar('Xadrez em russo'); toca(r'Jogar com a Gota'); toca(r'^Pra valer'); t = time.time(); toca(r'^De pretas$', pausa=0.1)
    x = acha(r'^Mova a peça dela$', 60); conta(bool(x), 'a Gota joga xadrez no nível forte', f'{time.time() - t:.1f} s'); foto('40-xadrez')
    sh('input keyevent 3'); time.sleep(2); abrir(); conta(bool(nos()), 'volta do segundo plano')


def versao():
    return ' '.join(re.findall(r'version(?:Code|Name)=\S+', sh(f'dumpsys package {APP}'))[:2])


def parte_atualiza():
    """O app novo entra por cima do que já está no celular e o progresso continua lá."""
    antes = versao(); toca(r'^Lição 1$'); time.sleep(5)
    print('  o app antigo, ao abrir uma lição:', 'continua aberto' if sh(f'pidof {APP}').strip() == vivo['pid'] and na_frente() else 'fecha sozinho', flush=True); foto('70-antigo-licao')
    dia = sh('date +%Y-%m-%d').strip(); feitas = {f'alf{u}#{i}': 1 for u, n in enumerate((4, 5, 6, 5, 5), 1) for i in range(n)} | {'a1u1#0': 2, 'a1u1#1': 1}
    cartoes = {f'alf1:l{i}': {'id': f'alf1:l{i}', 'n': 2, 'ef': 2.5, 'int': 3, 'vence': 0, 'erros': i % 2} for i in range(6)}
    conta(grava(**{'verbo.sessao': {'tipo': 'local'}, 'verbo.estado.v1': {'estado': {'feitas': feitas, 'cartoes': cartoes, 'ofensiva': {'dias': 3, 'ultimo': dia, 'recorde': 5}, 'liberarTudo': False, 'diasFeitos': [dia]}, 'versao': 0}}), 'põe progresso no app antigo')
    abrir(); acha(r'Alfabeto', 20); foto('71-antigo-trilha'); fecha()
    r = instala(apk); conta('Success' in r, 'instala o novo por cima do antigo', r[-300:])
    print('  de', antes, 'para', versao(), flush=True)
    conta(versao() != antes, 'a versão mudou'); print('abriu em', abrir(), 'ms', flush=True)
    x = acha(TRILHA, 60); conta(bool(x) and not acha(r'Continuar sem conta|^Inglês, 100'), 'abre direto na trilha do russo, sem pedir pra entrar de novo nem perguntar a língua', tudo()[:200]); foto('72-novo-trilha')
    toca(TRILHA); time.sleep(1); foto('73-novo-niveis'); conta(bool(acha(r'^Alfabeto cirílico, 5 de 5 paradas', 6)), 'as 5 paradas do alfabeto continuam feitas', tudo()[:300])
    toca(r'^Inglês, '); time.sleep(1.5); foto('74-novo-ingles'); toca(r'^Nada, vou do zero', 8); conta(bool(acha(r'^Idiomas e níveis\. Você está no inglês', 10)), 'a bandeira leva pro inglês', tudo()[:200]); foto('75-novo-trilha-ingles')
    toca(r'^Idiomas e níveis'); toca(r'^Russo, '); conta(bool(acha(TRILHA, 10)), 'e volta pro russo com o progresso', tudo()[:200])
    if acha(r'^Fechar$'): volta()
    aba('Perfil'); time.sleep(1); foto('76-novo-perfil'); x = nos(); conta(bool(busca(x, r'^27$')) and bool(busca(x, r'^3$')), 'as 27 lições e a ofensiva de 3 dias continuam', tudo(x)[:300])


# ------------------------------------------------------------------ começo, igual em todas as partes
apk, parte = sys.argv[1], sys.argv[2]
primeiro = sys.argv[3] if parte == 'atualiza' else apk
# a Gota respira o tempo todo, e o uiautomator só lê tela parada: liga o "remover animações" do Android, que o app respeita
for k in ('window_animation_scale', 'transition_animation_scale', 'animator_duration_scale'):
    sh(f'settings put global {k} 0')
# letra grande do Android, pra ver se as telas aguentam
if os.environ.get('LETRA', '1') != '1':
    sh(f"settings put system font_scale {os.environ['LETRA']}"); time.sleep(2)
print('Android', sh('getprop ro.build.version.release').strip(), '| processadores que aceita:', sh('getprop ro.product.cpu.abilist').strip(), '| tamanho do APK:', round(os.path.getsize(apk) / 1e6), 'MB', flush=True)
m = re.search(r'(\d+)x(\d+)', sh('wm size'))
if m:
    LARG, ALT = int(m.group(1)), int(m.group(2))
t = time.time(); r = instala(primeiro)
conta('Success' in r, 'instala', f'{time.time() - t:.0f} s {r[-160:]}')
sem_rede = lambda: bool(re.search(r'Active default network: none', sh('dumpsys connectivity')))
if parte != 'fala':  # o app inteiro tem de funcionar sem internet
    sh('svc wifi disable'); sh('svc data disable')
    for _ in range(20):
        if sem_rede(): break
        time.sleep(1)
print('internet:', 'desligada' if sem_rede() else 'ligada', flush=True)
adb('logcat', '-b', 'all', '-c'); print('abriu em', abrir(), 'ms', flush=True)
if not conta(bool(acha(r'Continuar sem conta', 60)), 'abre na tela de entrar'):
    foto('01-entrar'); print('--- o que o Android anotou da queda'); print('\n'.join(l[:260] for l in adb('logcat', '-b', 'crash', '-d', '-v', 'brief', t=60).splitlines()[-90:]))
    print('--- o resto'); print('\n'.join([l[:260] for l in adb('logcat', '-d', '-v', 'brief', t=60).splitlines() if re.search(r'AndroidRuntime|DEBUG|libc |linker|nativeloader|ndk_translation|UnsatisfiedLink|com\.enio|ReactNative|SoLoader|FATAL|am_crash|Zygote|has died', l)][-120:])); sys.exit(1)
foto('01-entrar')
for l in re.findall(r'CONTA [^\n]*', adb('logcat', '-d', '-s', 'ReactNativeJS:I')): print('  a conta deste processador:', l[6:], flush=True)
if parte == 'fala': servidor()
toca(r'Continuar sem conta')
if parte == 'atualiza':
    conta(bool(acha(r'Transiberiana|^Alfabeto cirílico', 20)), 'o app antigo entra sem conta e mostra a trilha')
else:
    conta(bool(acha(r'^Russo, 102 paradas', 20)) and bool(acha(r'^Inglês, 100 paradas')), 'pergunta qual língua'); foto('02-lingua'); toca(r'^Inglês, ' if EN else r'^Russo, ')
    if EN:
        conta(bool(acha(r'^O básico da escola', 10)), 'pergunta quanto a pessoa já sabe'); foto('02-quanto'); toca(r'^Nada, vou do zero')
    conta(bool(acha(TRILHA, 20)), 'entra sem conta e mostra a trilha')
foto('02-trilha')
try:
    globals()['parte_' + parte]()
except Exception as e:
    conta(False, f'o teste parou: {type(e).__name__} {e}')
caiu('no fim')
mem = re.search(r'TOTAL PSS:\s+(\d+)', sh(f'dumpsys meminfo {APP}')) or re.search(r'TOTAL\s+(\d+)', sh(f'dumpsys meminfo {APP}'))
print('memória:', round(int(mem.group(1)) / 1024) if mem else '?', 'MB', flush=True)
registro()
print('\nRESULTADO:', parte, 'tudo passou' if not falhas else f'{len(falhas)} falharam: ' + '; '.join(falhas), flush=True)
sys.exit(1 if falhas else 0)
