"""Passa pelas telas do Verbo num Android virtual e conta o que funcionou.

Uso: roda.py app.apk   (com um Android virtual já ligado; precisa ser imagem google_apis, por causa do adb root)
As imagens das telas vão para telas/ e, pequenas, para o registro (linhas "IMG nome parte dados"). Cada linha do
resultado começa com PASSOU ou FALHOU.
"""
import base64, io, json, os, re, sqlite3, subprocess, sys, time
import xml.etree.ElementTree as ET
from PIL import Image

APP, AQUI = 'com.enio.verbo', os.path.dirname(os.path.abspath(__file__))
falhas, INICIO, LIMITE = [], time.time(), 36 * 60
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
    """Tudo o que o leitor de tela enxergaria agora: (texto, x, y, ligado, caixa)."""
    for _ in range(3):
        x = adb('exec-out', 'uiautomator', 'dump', '/dev/tty', t=40)
        if 'idle state' in x:
            print('  (a tela não para quieta, não deu pra ler)', flush=True)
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


def sobra(minutos=0):
    return LIMITE - (time.time() - INICIO) > minutos * 60


def ao_praticar():
    """Volta até a lista do Praticar, de onde estiver."""
    for _ in range(4):
        if acha(r'^Conversar com a Gota\.|^Ligar pra Gota\.|^Letra de mão\.|^Provas de nível\.'):
            return True
        volta()
        if 'mCurrentFocus' in (f := sh('dumpsys window | grep mCurrentFocus')) and APP not in f:
            abrir(); aba('Praticar')
    abrir(); return aba('Praticar')


# ------------------------------------------------------------------ começo
apk = sys.argv[1]
# a Gota respira o tempo todo, e o uiautomator só lê tela parada: liga o "remover animações" do Android, que o app respeita
for k in ('window_animation_scale', 'transition_animation_scale', 'animator_duration_scale'):
    sh(f'settings put global {k} 0')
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
n = toca(r'^Lição 1$'); ok = bool(acha(r'^Sair$', 15)); time.sleep(1.5); foto('03-licao'); conta(bool(n) and ok, 'abre a primeira lição', '' if ok else tudo()[:300])
volta(); ok = bool(acha(r'Transiberiana', 8)); foto('04-volta'); conta(ok, 'voltar do Android sai da lição', '' if ok else tudo()[:300])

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
    conta(bool(ok) and bool(x) and 'travou' not in x and 'Praticar |' not in x[:12], f'abre {rot}', x[:300] if ok else f'não achei o botão. Na tela: {x[:300]}')
    if ok:
        volta()
        if not conta(bool(acha(r'^Praticar$', 6)), f'voltar de {rot}'):
            foto(f'10-{nome}-volta'); abrir(); aba('Praticar')
    if not sobra(12):
        print('faltou tempo para as telas depois de', rot, flush=True); break


def entrar(rot):
    ao_praticar()
    if not acha(r'^' + re.escape(rot) + r'\.'):
        for _ in range(5): sh(f'input swipe 500 {int(ALT[0] * .3)} 500 {int(ALT[0] * .8)} 150')
        time.sleep(0.6)
    return toca('^' + re.escape(rot) + r'\.', rola=6)


# ------------------------------------------------------------------ conversa: teclado do Android por cima
if entrar('Conversar com a Gota') and toca(r'^No café', rola=3):
    toca(r'^Escrever em vez de falar$', espera=25); time.sleep(0.6); foto('11-conversa')
    toca(r'^Escreva em russo$'); time.sleep(1.5); foto('12-conversa-teclado')
    sh('input text "chay"'); time.sleep(0.8); n = acha(r'^Enviar$'); foto('13-conversa-escrita')
    conta(bool(n) and n[4][2] <= int(m.group(1)), 'dá pra escrever e enviar com o teclado aberto', '' if n else tudo()[:300])
    toca(r'^Enviar$'); time.sleep(6); foto('14-conversa-resposta')
else:
    conta(False, 'abre a conversa No café', tudo()[:300])

# ------------------------------------------------------------------ letra de mão: o dedo desenha de verdade
if entrar('Letra de mão') and toca(r'^а\s+к'):
    time.sleep(3); L = int(m.group(1)); foto('15-mao')
    for a in ((.62, .33, .40, .40), (.40, .40, .40, .56), (.40, .56, .62, .40), (.62, .33, .62, .58)):
        sh(f'input swipe {int(L * a[0])} {int(ALT[0] * a[1])} {int(L * a[2])} {int(ALT[0] * a[3])} 400')
    time.sleep(0.5); n = acha(r'^Conferir$'); foto('16-mao-riscada'); conta(bool(n) and n[3], 'o dedo escreve na folha', '' if n else tudo()[:300])
    toca(r'^Conferir$'); time.sleep(0.8); foto('17-mao-conferida')

# ------------------------------------------------------------------ microfone: aqui ninguém fala, então o app tem de dizer isso sem travar
if entrar('Ligar pra Gota') and toca(r'^Ligar'):
    time.sleep(9); foto('18-ligacao'); x = tudo(); conta('travou' not in x, 'a ligação abre com o microfone do Android', x[:300])


# ------------------------------------------------------------------ som
entrar('Frases com gente de verdade'); time.sleep(0.6)
toca(r'frases|Cumprimentos|Conversa|Oi'); time.sleep(0.8); foto('20-reais'); toca(r'^Ouvir'); conta(ouviu(), 'toca a voz de gente de verdade')
entrar('Aula no fone'); toca(r'Montar a aula'); t = time.time(); n = acha(r'^Tocar$', 60)
conta(bool(n), 'monta a aula de 10 minutos no fone', f'{time.time() - t:.1f} s')
onde = toca(r'^Tocar$'); conta(ouviu(6), 'a aula toca'); foto('21-fone')
sh('input keyevent 26'); time.sleep(6); conta(tocando(), 'a aula continua com a tela apagada'); sh('input keyevent 224'); sh('wm dismiss-keyguard'); time.sleep(1.5); foto('22-fone-volta')
if onde:
    sh(f'input tap {onde[1]} {onde[2]}'); time.sleep(1.5); conta(not tocando(), 'pausar para o som')
entrar('Rádio da Gota'); time.sleep(0.6); foto('23-radio-lista'); toca(r'^1\. ', rola=1); time.sleep(1); toca(r'^Tocar$'); conta(ouviu(6), 'a rádio toca'); foto('24-radio')

# ------------------------------------------------------------------ câmera com o reconhecedor de verdade
entrar('Câmera'); toca(r'^Apontar a câmera$'); n = acha(r'Reconhecer o que está', 25); time.sleep(3); foto('30-camera')
conta(bool(n), 'a câmera abre e o reconhecedor carrega', '' if n else tudo()[:300])
if n:
    t = time.time(); toca(r'Reconhecer o que está'); x = acha(r'Nenhum destes|Não é isso|Tentar de novo', 40)
    conta(bool(x), 'reconhece uma foto dentro do aparelho', f'{time.time() - t:.1f} s: {tudo()[:200]}'); foto('31-camera-achou')

# ------------------------------------------------------------------ xadrez: quanto a Gota demora pra pensar
entrar('Xadrez em russo'); toca(r'Jogar com a Gota'); toca(r'^Pra valer'); t = time.time(); toca(r'^De pretas$', pausa=0.1)
x = acha(r'^Mova a peça dela$', 60); conta(bool(x), 'a Gota joga xadrez no nível forte', f'{time.time() - t:.1f} s'); foto('40-xadrez')

# ------------------------------------------------------------------ o app inteiro parado na mão do sistema
sh('input keyevent 3'); time.sleep(2); abrir(); conta(bool(acha(r'Praticar', 10)), 'volta do segundo plano')
mem = re.search(r'TOTAL PSS:\s+(\d+)', sh(f'dumpsys meminfo {APP}'))
print('memória:', round(int(mem.group(1)) / 1024) if mem else '?', 'MB', flush=True)
e = erros(); conta(not e, 'nenhum erro no registro do Android', ' // '.join(e[:12])[:1500])
if e:
    print('\n'.join(l for l in adb('logcat', '-d', '-v', 'brief', t=60).splitlines() if re.search(r'AndroidRuntime|ReactNativeJS|DEBUG', l))[:9000])
print('\nRESULTADO:', 'tudo passou' if not falhas else f'{len(falhas)} falharam: ' + '; '.join(falhas))
sys.exit(1 if falhas else 0)
