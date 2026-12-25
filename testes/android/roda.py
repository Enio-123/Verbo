"""Usa o Verbo num Android virtual e conta o que funcionou.

Uso: roda.py app.apk parte   (com um Android virtual já ligado; precisa ser imagem google_apis, por causa do adb root)
Partes: licoes, telas, fala, som. Cada uma roda sozinha, no seu próprio Android.
As imagens das telas vão para telas/ e, pequenas, para o registro (linhas "IMG nome parte dados"). Cada linha do
resultado começa com PASSOU ou FALHOU.
"""
import base64, io, json, os, random, re, sqlite3, subprocess, sys, time
import xml.etree.ElementTree as ET
from collections import namedtuple
from PIL import Image

APP, AQUI = 'com.enio.verbo', os.path.dirname(os.path.abspath(__file__))
falhas, INICIO, LIMITE = [], time.time(), 26 * 60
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


def nos():
    """O que o leitor de tela enxerga agora, só do Verbo. Vazio: o app não está na frente."""
    for _ in range(3):
        x = adb('exec-out', 'uiautomator', 'dump', '/dev/tty', t=40)
        if 'idle state' in x:
            print('  (a tela não para quieta, não deu pra ler)', flush=True)
        i, f = x.find('<?xml'), x.rfind('</hierarchy>')
        if i >= 0 and f > 0:
            r = []
            for n in ET.fromstring(x[i:f + 12]).iter('node'):
                t, c = n.get('content-desc') or n.get('text') or '', list(map(int, re.findall(r'-?\d+', n.get('bounds'))))
                escreve = n.get('class', '').endswith('EditText')
                if n.get('package') == APP and (t or escreve) and c[2] > c[0] and c[3] > c[1]:
                    r.append(No(t, (c[0] + c[2]) // 2, (c[1] + c[3]) // 2, n.get('enabled') == 'true', c, n.get('clickable') == 'true', escreve))
            return r
        time.sleep(0.6)
    return []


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
        # escondido atrás da barra de baixo ou do topo não conta
        if n and (not rola or ALT * 0.12 < n.y < ALT * 0.86):
            bate(n, pausa); return n
        if k < rola:
            sh(f'input swipe 500 {int(ALT * .7)} 500 {int(ALT * .36)} 350'); time.sleep(0.7)
    return None


def volta():
    sh('input keyevent 4'); time.sleep(0.9)


def tocando():
    uid = re.search(r'userId=(\d+)', sh(f'dumpsys package {APP}'))
    return bool(uid and re.search(rf'u/pid:{uid.group(1)}/\d+[^\n]*state:started', sh('dumpsys audio')))


def ouviu(espera=3.0):
    fim = time.time() + espera
    while time.time() < fim:
        if tocando():
            return True
        time.sleep(0.15)
    return False


def fecha():
    vivo['pid'] = ''; sh(f'am force-stop {APP}'); time.sleep(1)


def abrir():
    t = time.time(); r = sh(f'am start -W -n {APP}/.MainActivity', t=90); m = re.search(r'TotalTime: (\d+)', r)
    vivo['pid'] = sh(f'pidof {APP}').strip()
    return int(m.group(1)) if m else round((time.time() - t) * 1000)


def por_estado(estado):
    """Troca o progresso guardado, mexendo no banco do app com ele fechado."""
    adb('root'); time.sleep(3); adb('wait-for-device'); fecha()
    db = f'/data/data/{APP}/databases/RKStorage'
    dono = sh(f'stat -c %U:%G {db}').strip()
    if ':' not in dono:
        return False
    adb('pull', db, 'banco.db')
    c = sqlite3.connect('banco.db')
    for k, v in {'verbo.sessao': {'tipo': 'local'}, 'verbo.estado.v1': {'estado': estado, 'versao': 0}}.items():
        c.execute('insert or replace into catalystLocalStorage values(?,?)', (k, json.dumps(v)))
    c.commit(); c.close()
    sh(f'rm -f {db}-journal {db}-wal {db}-shm'); adb('push', 'banco.db', db); sh(f'chown {dono} {db}; restorecon {db}')
    return True


def aba(nome):
    n = [x for x in nos() if x.texto == nome and x.y > ALT * 0.8]
    if not n:
        return False
    bate(n[0], 1); return True


def praticar():
    """Volta até a lista do Praticar, de onde estiver."""
    for _ in range(4):
        x = nos()
        if busca(x, r'^(Conversar com a Gota|Ligar pra Gota|Letra de mão|Provas de nível)\.'):
            return True
        if not x:
            caiu('voltando pra lista'); abrir(); acha(r'^Praticar$', 15)
        if not aba('Praticar'):
            volta()
    fecha(); abrir(); acha(r'^Praticar$', 20)
    return aba('Praticar')


def entrar(rot):
    praticar(); r = '^' + re.escape(rot) + r'\.'
    if not acha(r):
        for _ in range(5): sh(f'input swipe 500 {int(ALT * .3)} 500 {int(ALT * .8)} 150')
        time.sleep(0.6)
    return toca(r, rola=6)


# ------------------------------------------------------------------ jogar uma lição do começo ao fim, respondendo ao acaso
TIPOS = [('decifrar', 'Descubra antes'), ('inedita', 'Leia sem ouvir|Você nunca viu|Prove de novo'), ('acento', 'puxa a voz'), ('aspecto', 'ainda corre'), ('peca', 'placa|Monte a palavra'),
         ('mapa', 'O que ele fez|O que o carro'), ('falar', 'Fale esta frase'), ('nova', '[Ll]etra nova'), ('montar', '[Mm]onte|[Tt]raduza'), ('ouvir', '[Ee]screva'), ('pares', '[Ll]igue|pares'),
         ('lacuna', '[Cc]omplete'), ('imagem', 'Qual destes'), ('escolha', 'significa|Como se diz|Que som|Qual letra')]
FORA = re.compile(r'^(Sair|Voltar|Verificar|Continuar|Fechar|Ouvir.*|Ver o caminho.*|Pular.*)$')
SEGUE = r'^(Continuar|Provar em outra frase|Não posso falar agora|Pular hoje|Ir pra lição)$'


def jogar(nome, minutos=7):
    fim, vistos, passos, rodada, antes = time.time() + minutos * 60, set(), 0, 0, ''
    while time.time() < fim:
        ns = nos(); t = tudo(ns)
        if not ns:
            return f'saiu do app depois de {passos} exercícios'
        if 'Lição concluída' in t:
            foto(f'{nome}-fim'); return f'fim com {passos} exercícios, tipos: {", ".join(sorted(vistos))}'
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
            bate(ed[0], 0.8); sh('input text "da"'); foto(f'{nome}-{ty}-teclado'); rodada = 1; continue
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
    volta(); conta(bool(acha(r'Transiberiana', 8)), 'voltar do Android sai da lição')
    toca(r'^Lição 1$'); r = jogar('L1'); conta(r.startswith('fim'), 'joga a primeira lição inteira', r)
    toca(r'^Continuar$'); time.sleep(1)
    fecha(); abrir(); conta(bool(acha(r'^Lição 1, concluída', 20)), 'fechou e abriu: a lição continua feita', tudo()[:160]); foto('04-depois')
    com_estado()
    toca(r'^Começar$'); time.sleep(1); r = jogar('LX', 9); conta(r.startswith('fim'), 'joga uma lição do meio do curso', r)
    toca(r'^Continuar$'); time.sleep(1); foto('05-volta')


def com_estado():
    conta(por_estado(json.load(open(os.path.join(AQUI, 'estado.json')))), 'troca o progresso pelo de teste')
    print('abriu com progresso em', abrir(), 'ms', flush=True)
    conta(bool(acha(r'^Começar$', 30)), 'trilha abre na lição da vez'); foto('05-trilha-cheia')


TELAS = [('Conversar com a Gota', 'conversas'), ('Ligar pra Gota', 'ligacao'), ('Desenho da voz', 'curva'), ('Missões do dia a dia', 'missoes'), ('Histórias da Gota', 'historias'), ('Frases com gente de verdade', 'reais'),
         ('Aula no fone', 'fone'), ('Rádio da Gota', 'radio'), ('Ouvido russo', 'ouvido'), ('Peças', 'pecas'), ('Mapa do movimento', 'mapa'), ('Pedra e areia', 'aspecto'), ('Ela manda, você faz', 'ordens'),
         ('Letra de mão', 'mao'), ('Câmera', 'camera'), ('Xadrez em russo', 'xadrez'), ('Duelo de um minuto', 'duelo'), ('Provas de nível', 'provas')]


def parte_telas():
    com_estado()
    for a in ['Revisão', 'Perfil', 'Praticar']:
        aba(a); time.sleep(0.8); foto(f'06-{a}'); x = nos(); conta(bool(x) and not busca(x, 'travou'), f'aba {a}')
    for rot, nome in TELAS:
        ok = toca('^' + re.escape(rot) + r'\.', rola=5); time.sleep(0.8); ns = nos(); x = tudo(ns); foto(f'10-{nome}')
        certo = bool(ok) and bool(ns) and 'travou' not in x and bool(busca(ns, r'^(Voltar|Sair)$'))
        conta(certo, f'abre {rot}', x[:200] if ok else f'não achei o botão. Na tela: {x[:300]}')
        if ok:
            volta()
            if not conta(bool(acha(r'^Praticar$', 6)), f'voltar de {rot}'):
                praticar()
        if time.time() - INICIO > LIMITE - 90:
            print('faltou tempo para as telas depois de', rot, flush=True); break


def parte_fala():
    com_estado(); aba('Praticar')
    # conversa com o teclado do Android por cima
    if entrar('Conversar com a Gota') and toca(r'^No café', rola=3):
        toca(r'^Escrever em vez de falar$', espera=25); time.sleep(0.6); foto('11-conversa')
        toca(r'^Escreva em russo$'); time.sleep(1.5); foto('12-conversa-teclado')
        sh('input text "chay"'); time.sleep(0.8); n = acha(r'^Enviar$'); foto('13-conversa-escrita')
        conta(bool(n) and n.caixa[2] <= LARG, 'dá pra escrever e enviar com o teclado aberto', '' if n else tudo()[:300])
        toca(r'^Enviar$'); time.sleep(6); foto('14-conversa-resposta'); conta(bool(nos()), 'a conversa segue depois de enviar', tudo()[:300])
    else:
        conta(False, 'abre a conversa No café', tudo()[:300])
    # letra de mão: o dedo desenha de verdade
    if entrar('Letra de mão') and toca(r'^а\s+к'):
        time.sleep(3); foto('15-mao')
        for a in ((.62, .33, .40, .40), (.40, .40, .40, .56), (.40, .56, .62, .40), (.62, .33, .62, .58)):
            sh(f'input swipe {int(LARG * a[0])} {int(ALT * a[1])} {int(LARG * a[2])} {int(ALT * a[3])} 400')
        time.sleep(0.5); n = acha(r'^Conferir$'); foto('16-mao-riscada'); conta(bool(n) and n.ligado, 'o dedo escreve na folha', '' if n else tudo()[:300])
        toca(r'^Conferir$'); time.sleep(0.8); foto('17-mao-conferida')
    else:
        conta(False, 'abre a primeira lição da letra de mão', tudo()[:300])
    # microfone: aqui ninguém fala, então o app tem de dizer isso sem travar
    if entrar('Ligar pra Gota') and toca(r'^Ligar$'):
        time.sleep(9); foto('18-ligacao'); x = nos(); conta(bool(x) and not busca(x, 'travou'), 'a ligação abre com o microfone do Android', tudo(x)[:300])
        toca(r'^Desligar$'); time.sleep(1); foto('19-ligacao-fim')
    # desenho da voz: grava pelo microfone
    if entrar('Desenho da voz'):
        time.sleep(0.6); toca(r'^1|frase|pergunta', rola=1); time.sleep(1); foto('25-curva'); x = nos(); conta(bool(x) and not busca(x, 'travou'), 'abre um treino do desenho da voz', tudo(x)[:200])
    # ordens com o corpo: o sensor do aparelho responde
    if entrar('Ela manda, você faz') and toca(r'^Celular na mão', rola=2):
        toca(r'^Começar$'); time.sleep(4); foto('26-ordens'); conta(bool(acha(r'O celular sente o movimento', 6)), 'o sensor de movimento responde', tudo()[:200])


def parte_som():
    com_estado(); aba('Praticar')
    entrar('Frases com gente de verdade'); time.sleep(0.6)
    toca(r'frases|Cumprimentos|Conversa|Oi'); time.sleep(0.8); foto('20-reais'); toca(r'^Ouvir'); conta(ouviu(), 'toca a voz de gente de verdade')
    entrar('Aula no fone'); toca(r'Montar a aula'); t = time.time(); n = acha(r'^Tocar$', 90)
    conta(bool(n), 'monta a aula de 10 minutos no fone', f'{time.time() - t:.1f} s')
    onde = toca(r'^Tocar$'); conta(ouviu(6), 'a aula toca'); foto('21-fone')
    sh('input keyevent 26'); time.sleep(6); conta(tocando(), 'a aula continua com a tela apagada')
    sh('input keyevent 224'); sh('wm dismiss-keyguard'); time.sleep(1.5); foto('22-fone-volta')
    if onde:
        bate(onde, 1.5); conta(not tocando(), 'pausar para o som')
    entrar('Rádio da Gota'); time.sleep(0.6); foto('23-radio-lista'); toca(r'^1\. ', rola=1); time.sleep(1); toca(r'^Tocar$'); conta(ouviu(6), 'a rádio toca'); foto('24-radio')
    # câmera com o reconhecedor de verdade
    entrar('Câmera'); toca(r'^Apontar a câmera$'); t = time.time(); n = acha(r'Reconhecer o que está', 40); s = time.time() - t; time.sleep(3); foto('30-camera')
    conta(bool(n), 'a câmera abre e o reconhecedor carrega', f'{s:.1f} s' if n else tudo()[:300])
    if n:
        t = time.time(); toca(r'Reconhecer o que está'); x = acha(r'Nenhum destes|Não é isso|Tentar de novo', 40)
        conta(bool(x), 'reconhece uma foto dentro do aparelho', f'{time.time() - t:.1f} s: {tudo()[:200]}'); foto('31-camera-achou')
    # quanto a Gota demora pra pensar no xadrez
    entrar('Xadrez em russo'); toca(r'Jogar com a Gota'); toca(r'^Pra valer'); t = time.time(); toca(r'^De pretas$', pausa=0.1)
    x = acha(r'^Mova a peça dela$', 60); conta(bool(x), 'a Gota joga xadrez no nível forte', f'{time.time() - t:.1f} s'); foto('40-xadrez')
    sh('input keyevent 3'); time.sleep(2); abrir(); conta(bool(nos()), 'volta do segundo plano')


# ------------------------------------------------------------------ começo, igual em todas as partes
apk, parte = sys.argv[1], sys.argv[2]
# a Gota respira o tempo todo, e o uiautomator só lê tela parada: liga o "remover animações" do Android, que o app respeita
for k in ('window_animation_scale', 'transition_animation_scale', 'animator_duration_scale'):
    sh(f'settings put global {k} 0')
print('Android', sh('getprop ro.build.version.release').strip(), '| tamanho do APK de teste:', round(os.path.getsize(apk) / 1e6), 'MB', flush=True)
m = re.search(r'(\d+)x(\d+)', sh('wm size'))
if m:
    LARG, ALT = int(m.group(1)), int(m.group(2))
t = time.time(); r = adb('install', '-r', '-g', apk, t=300)
conta('Success' in r, 'instala', f'{time.time() - t:.0f} s {r.strip()[-120:]}')
adb('logcat', '-b', 'all', '-c'); print('abriu em', abrir(), 'ms', flush=True)
if not conta(bool(acha(r'Continuar sem conta', 60)), 'abre na tela de entrar'):
    foto('01-entrar'); print('\n'.join(adb('logcat', '-d', '-v', 'brief', t=60).splitlines()[-120:])); sys.exit(1)
foto('01-entrar'); toca(r'Continuar sem conta')
conta(bool(acha(r'Transiberiana', 20)), 'entra sem conta e mostra a trilha'); foto('02-trilha')
try:
    globals()['parte_' + parte]()
except Exception as e:
    conta(False, f'o teste parou: {type(e).__name__} {e}')
caiu('no fim')
mem = re.search(r'TOTAL PSS:\s+(\d+)', sh(f'dumpsys meminfo {APP}')) or re.search(r'TOTAL\s+(\d+)', sh(f'dumpsys meminfo {APP}'))
print('memória:', round(int(mem.group(1)) / 1024) if mem else '?', 'MB', flush=True)
e = [l for l in adb('logcat', '-d', '-v', 'brief', t=60).splitlines() if re.search(r'FATAL EXCEPTION|JavascriptException|E/ReactNativeJS|ANR in com\.enio', l)]
conta(not e, 'nenhum erro no registro do Android', ' // '.join(dict.fromkeys(l[:260] for l in e))[:2500])
print('\nRESULTADO:', parte, 'tudo passou' if not falhas else f'{len(falhas)} falharam: ' + '; '.join(falhas), flush=True)
sys.exit(1 if falhas else 0)
