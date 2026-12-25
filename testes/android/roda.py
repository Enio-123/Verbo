"""Passa pelas telas do Verbo num Android virtual e conta o que funcionou.

Uso: roda.py app.apk   (com um Android virtual já ligado; precisa ser imagem google_apis, por causa do adb root)
As imagens das telas vão para telas/. Cada linha do resultado começa com PASSOU ou FALHOU.
"""
import json, os, re, sqlite3, subprocess, sys, time
import xml.etree.ElementTree as ET

APP, AQUI = 'com.enio.verbo', os.path.dirname(os.path.abspath(__file__))
falhas = []
os.makedirs('telas', exist_ok=True)


def adb(*a, t=60, bruto=False):
    try:
        r = subprocess.run(['adb', *a], capture_output=True, timeout=t)
        return r.stdout if bruto else r.stdout.decode('utf-8', 'replace')
    except subprocess.TimeoutExpired:
        return b'' if bruto else ''


def sh(c, **k):
    return adb('shell', c, **k)


def conta(ok, nome, extra=''):
    print(('PASSOU ' if ok else 'FALHOU ') + nome + (f': {extra}' if extra else ''), flush=True)
    if not ok:
        falhas.append(nome)
    return ok


def foto(nome):
    b = adb('exec-out', 'screencap', '-p', bruto=True)
    open(f'telas/{nome}.png', 'wb').write(b)


def nos():
    """Tudo o que o leitor de tela enxergaria agora: (texto, x, y, ligado, caixa)."""
    for _ in range(6):
        x = adb('exec-out', 'uiautomator', 'dump', '/dev/tty', t=40)
        i, f = x.find('<?xml'), x.rfind('</hierarchy>')
        if i >= 0 and f > 0:
            r = []
            for n in ET.fromstring(x[i:f + 12]).iter('node'):
                t = n.get('content-desc') or n.get('text') or ''
                c = list(map(int, re.findall(r'-?\d+', n.get('bounds'))))
                if t and c[2] > c[0] and c[3] > c[1]:
                    r.append((t, (c[0] + c[2]) // 2, (c[1] + c[3]) // 2, n.get('enabled') == 'true', c, n.get('clickable') == 'true'))
            return r
        time.sleep(0.6)
    return []


def tudo():
    return ' | '.join(n[0] for n in nos())


def acha(rx, espera=0.0):
    fim = time.time() + espera
    while True:
        r = [n for n in nos() if re.search(rx, n[0])]
        if r:
            return sorted(r, key=lambda n: not n[5])[0]
        if time.time() >= fim:
            return None
        time.sleep(0.4)


ALT = [2400]


def toca(rx, espera=6.0, rola=0, pausa=0.8):
    for k in range(rola + 1):
        n = acha(rx, espera if k == 0 else 0)
        # escondido atrás da barra de baixo ou do topo não conta
        if n and ALT[0] * 0.12 < n[2] < ALT[0] * 0.86 or n and not rola:
            sh(f'input tap {n[1]} {n[2]}')
            time.sleep(pausa)
            return n
        if k < rola:
            sh(f'input swipe 500 {int(ALT[0] * .7)} 500 {int(ALT[0] * .36)} 350')
            time.sleep(0.7)
    return None


def volta():
    sh('input keyevent 4')
    time.sleep(0.9)


def erros():
    x = adb('logcat', '-d', '-v', 'brief', t=60)
    return [l for l in x.splitlines() if re.search(r'FATAL EXCEPTION|JavascriptException|ReactNativeJS.*(rror|nvariant)|com\.enio\.verbo.*(has died|ANR)|ANR in', l)]


def tocando():
    uid = re.search(r'userId=(\d+)', sh(f'dumpsys package {APP}'))
    x = sh('dumpsys audio')
    return bool(uid and re.search(rf'u/pid:{uid.group(1)}/\d+[^\n]*state:started', x))


def ouviu(espera=3.0):
    fim = time.time() + espera
    while time.time() < fim:
        if tocando():
            return True
        time.sleep(0.15)
    return False


def por_estado(estado):
    """Troca o progresso guardado, mexendo no banco do app com ele fechado."""
    adb('root'); time.sleep(3); adb('wait-for-device')
    sh(f'am force-stop {APP}'); time.sleep(1)
    db = f'/data/data/{APP}/databases/RKStorage'
    dono = sh(f'stat -c %U:%G {db}').strip()
    if ':' not in dono:
        return False
    adb('pull', db, 'banco.db')
    c = sqlite3.connect('banco.db')
    for k, v in {'verbo.sessao': {'tipo': 'local'}, 'verbo.estado.v1': {'estado': estado, 'versao': 0}}.items():
        c.execute('insert or replace into catalystLocalStorage values(?,?)', (k, json.dumps(v)))
    c.commit(); c.close()
    sh(f'rm -f {db}-journal {db}-wal {db}-shm')
    adb('push', 'banco.db', db)
    sh(f'chown {dono} {db}; restorecon {db}')
    return True


def abrir():
    t = time.time()
    r = sh(f'am start -W -n {APP}/.MainActivity', t=90)
    m = re.search(r'TotalTime: (\d+)', r)
    return int(m.group(1)) if m else round((time.time() - t) * 1000)


def aba(nome):
    n = [x for x in nos() if x[0] == nome and x[2] > ALT[0] * 0.8]
    if not n:
        return False
    sh(f'input tap {n[0][1]} {n[0][2]}')
    time.sleep(1)
    return True


# ------------------------------------------------------------------ começo
apk = sys.argv[1]
print('tamanho do APK de teste:', round(os.path.getsize(apk) / 1e6), 'MB', flush=True)
m = re.search(r'(\d+)x(\d+)', sh('wm size'))
ALT[0] = int(m.group(2)) if m else 2400
t = time.time(); r = adb('install', '-r', '-g', apk, t=300)
conta('Success' in r, 'instala', f'{time.time() - t:.0f} s {r.strip()[-120:]}')
adb('logcat', '-c')
print('abriu em', abrir(), 'ms', flush=True)
n = acha(r'Continuar sem conta', 60); foto('01-entrar')
if not conta(bool(n), 'abre na tela de entrar', '' if n else tudo()[:400]):
    print('\n'.join(adb('logcat', '-d', '-v', 'brief', t=60).splitlines()[-120:]))
    sys.exit(1)
toca(r'Continuar sem conta')
conta(bool(acha(r'Transiberiana', 20)), 'entra sem conta e mostra a trilha'); foto('02-trilha')
toca(r'^Lição 1$'); conta(bool(acha(r'^Sair$', 15)), 'abre a primeira lição'); time.sleep(1.5); foto('03-licao')
volta(); conta(bool(acha(r'Transiberiana', 8)), 'voltar do Android sai da lição'); foto('04-volta')

# ------------------------------------------------------------------ com tudo aberto
estado = json.load(open(os.path.join(AQUI, 'estado.json')))
conta(por_estado(estado), 'troca o progresso pelo de teste')
print('abriu com progresso em', abrir(), 'ms', flush=True)
conta(bool(acha(r'^Começar$', 30)), 'trilha abre na lição da vez'); foto('05-trilha-cheia')
for a in ['Revisão', 'Perfil', 'Praticar']:
    aba(a); time.sleep(0.8); foto(f'06-{a}'); conta(not acha(r'travou'), f'aba {a}')

TELAS = [('Conversar com a Gota', 'conversas'), ('Ligar pra Gota', 'ligacao'), ('Desenho da voz', 'curva'), ('Missões do dia a dia', 'missoes'), ('Histórias da Gota', 'historias'), ('Frases com gente de verdade', 'reais'),
         ('Aula no fone', 'fone'), ('Rádio da Gota', 'radio'), ('Ouvido russo', 'ouvido'), ('Peças', 'pecas'), ('Mapa do movimento', 'mapa'), ('Pedra e areia', 'aspecto'), ('Ela manda, você faz', 'ordens'),
         ('Letra de mão', 'mao'), ('Câmera', 'camera'), ('Xadrez em russo', 'xadrez'), ('Duelo de um minuto', 'duelo'), ('Provas de nível', 'provas')]
for rot, nome in TELAS:
    ok = toca('^' + re.escape(rot) + r'\.', rola=5)
    time.sleep(0.8); x = tudo(); foto(f'10-{nome}')
    conta(bool(ok) and bool(x) and 'travou' not in x and 'Praticar |' not in x[:12], f'abre {rot}', '' if ok else 'não achei o botão')
    if ok:
        volta()
        if not conta(bool(acha(r'^Praticar$', 6)), f'voltar de {rot}'):
            abrir(); aba('Praticar')


def entrar(rot):
    if not acha(r'^' + re.escape(rot) + r'\.'):
        aba('Trilha'); aba('Praticar'); sh(f'input swipe 500 700 500 {ALT[0]} 200'); time.sleep(0.6)
    return toca('^' + re.escape(rot) + r'\.', rola=6)


# ------------------------------------------------------------------ som
entrar('Frases com gente de verdade'); time.sleep(0.6)
toca(r'frases|Cumprimentos|Conversa|Oi'); time.sleep(0.8); foto('20-reais'); toca(r'^Ouvir'); conta(ouviu(), 'toca a voz de gente de verdade')
for _ in range(3):
    if acha(r'^Transiberiana|^Falar$'): break
    volta()
entrar('Aula no fone'); toca(r'Montar a aula'); t = time.time(); n = acha(r'^Tocar$', 60)
conta(bool(n), 'monta a aula de 10 minutos no fone', f'{time.time() - t:.1f} s')
toca(r'^Tocar$'); conta(ouviu(6), 'a aula toca'); foto('21-fone')
sh('input keyevent 26'); time.sleep(6); conta(tocando(), 'a aula continua com a tela apagada'); sh('input keyevent 224'); sh('wm dismiss-keyguard'); time.sleep(1.5); foto('22-fone-volta')
if toca(r'^Pausar$', espera=4): conta(not tocando() or not ouviu(0.5), 'pausar para o som')
for _ in range(3):
    if acha(r'^Falar$'): break
    volta()
entrar('Rádio da Gota'); time.sleep(0.6); foto('23-radio-lista'); toca(r'(мин|min|\d:\d\d)', rola=1); time.sleep(1); toca(r'^Tocar$'); conta(ouviu(6), 'a rádio toca'); foto('24-radio')
for _ in range(4):
    if acha(r'^Falar$'): break
    volta()

# ------------------------------------------------------------------ câmera com o reconhecedor de verdade
entrar('Câmera'); toca(r'^Apontar a câmera$'); n = acha(r'Reconhecer o que está', 25); time.sleep(3); foto('30-camera')
conta(bool(n), 'a câmera abre e o reconhecedor carrega', '' if n else tudo()[:300])
if n:
    t = time.time(); toca(r'Reconhecer o que está'); x = acha(r'Nenhum destes|Não é isso|Tentar de novo', 40)
    conta(bool(x), 'reconhece uma foto dentro do aparelho', f'{time.time() - t:.1f} s: {tudo()[:200]}'); foto('31-camera-achou')
for _ in range(4):
    if acha(r'^Falar$'): break
    volta()

# ------------------------------------------------------------------ xadrez: quanto a Gota demora pra pensar
entrar('Xadrez em russo'); toca(r'Jogar com a Gota'); toca(r'^Pra valer'); t = time.time(); toca(r'^De pretas$', pausa=0.1)
x = acha(r'^Mova a peça dela$', 60); conta(bool(x), 'a Gota joga xadrez no nível forte', f'{time.time() - t:.1f} s'); foto('40-xadrez')
for _ in range(4):
    if acha(r'^Falar$'): break
    volta()

# ------------------------------------------------------------------ o app inteiro parado na mão do sistema
sh('input keyevent 3'); time.sleep(2); abrir(); conta(bool(acha(r'Praticar', 10)), 'volta do segundo plano')
mem = re.search(r'TOTAL PSS:\s+(\d+)', sh(f'dumpsys meminfo {APP}'))
print('memória:', round(int(mem.group(1)) / 1024) if mem else '?', 'MB', flush=True)
e = erros(); conta(not e, 'nenhum erro no registro do Android', ' // '.join(e[:12])[:1500])
if e:
    print('\n'.join(l for l in adb('logcat', '-d', '-v', 'brief', t=60).splitlines() if re.search(r'AndroidRuntime|ReactNativeJS|DEBUG', l))[:9000])
print('\nRESULTADO:', 'tudo passou' if not falhas else f'{len(falhas)} falharam: ' + '; '.join(falhas))
sys.exit(1 if falhas else 0)
