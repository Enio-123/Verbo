"""Confere no servidor de verdade se toda função vb_* que o app chama existe, com os mesmos nomes de parâmetro.

Uso, na raiz do repositório: python3 testes/servidor.py
Chama cada uma com uma sessão que não existe, então nada é criado nem mudado: a resposta certa é sessao_invalida.
"""
import json, re, sys, urllib.error, urllib.request

fonte = open('src/nuvem.ts', encoding='utf-8').read()
base, chave = re.search(r"URL_BASE = '([^']+)'", fonte)[1], re.search(r"CHAVE = '([^']+)'", fonte)[1]
EXEMPLO = {'p_token': 'sessao-que-nao-existe', 'p_ate': 1, 'p_versao': 'teste', 'p_codigo': '1-1-1', 'p_id': '00000000-0000-0000-0000-000000000000', 'p_jogo': [], 'p_estado': {}}
ruins, vistas = [], 0
for nome, corpo in re.findall(r"rpc<[^\n]*?>\('(vb_\w+)', \{([^}]*)\}", fonte):
    nomes = re.findall(r'(p_\w+):', corpo)
    if 'p_token' not in nomes:
        continue  # criar conta e entrar contam tentativas no servidor: ficam de fora
    dado = {k: EXEMPLO.get(k, 'x') for k in nomes}
    dado['p_versao'] = 0 if nome == 'vb_salvar' else 'teste'
    dado = {k: dado[k] for k in nomes}
    pede = urllib.request.Request(base + nome, json.dumps(dado).encode(), {'apikey': chave, 'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(pede, timeout=20) as r:
            cod, texto = r.status, r.read().decode()
    except urllib.error.HTTPError as e:
        cod, texto = e.code, e.read().decode()
    vistas += 1; certo = 'sessao_invalida' in texto or (nome == 'vb_sair' and cod in (200, 204))
    print('PASSOU' if certo else 'FALHOU', nome, cod, texto[:200], flush=True)
    if not certo:
        ruins.append(nome)
print(f'\n{vistas} funções conferidas,', 'todas respondem' if not ruins else 'sem resposta certa: ' + ', '.join(ruins))
sys.exit(1 if ruins or not vistas else 0)
