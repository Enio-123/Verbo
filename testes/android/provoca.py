"""Põe no APK de teste três botões que provocam erros de verdade, pra provar que o app avisa e continua aberto.

Roda só na montagem do GitHub (.github/workflows/android.yml), antes de montar. O app que vai pro celular não tem nada disto.
Os botões só aparecem se o teste guardar 'verbo.provoca' no aparelho (roda.py, parte_rede).
"""
p = 'App.tsx'
s = open(p, encoding='utf-8').read()


def troca(a, b):
    global s
    assert s.count(a) == 1, f'não achei em App.tsx: {a}'
    s = s.replace(a, b)


troca("import { StatusBar } from 'expo-status-bar';", "import { StatusBar } from 'expo-status-bar';\nimport Guarda from '@react-native-async-storage/async-storage';")
troca('function Raiz({', """function Provoca() {
  const [tem, setTem] = useState(false), [quebra, setQuebra] = useState(false);
  useEffect(() => { Guarda.getItem('verbo.provoca').then(v => setTem(!!v)); }, []);
  if (quebra) throw new Error('erro de teste na tela');
  const bt = (rot: string, f: () => void) => <Pressable key={rot} accessibilityRole="button" accessibilityLabel={rot} onPress={f} style={{ width: 60, height: 50, backgroundColor: '#444' }} />;
  return !tem ? null : (
    <View style={{ position: 'absolute', top: 260, right: 0, gap: 8 }}>
      {bt('Erro no toque', () => { throw new Error('erro de teste num toque'); })}
      {bt('Erro no relógio', () => { setTimeout(() => { throw new Error('erro de teste num relógio'); }, 200); })}
      {bt('Erro na tela', () => setQuebra(true))}
    </View>
  );
}

function Raiz({""")
# Num Android virtual, quem roda o app de ARM é um tradutor, e ele pode errar conta que o celular de verdade acerta. O roda.py mostra esta linha no resultado.
s += """
{
  const chao = (x: number) => Math.floor(x); let erros = 0, fora = 0, maior = 0;
  for (let i = 0; i < 20000; i++) { const x = i * 0.37 + 0.6, k = chao(x), r = Math.random(); if (!(k <= x && x < k + 1)) erros++; if (r > maior) maior = r; if (chao(r * 4) > 3) fora++; }
  console.log('CONTA ' + JSON.stringify({ chao: [0.2, 0.6, 1.5, 2.7, -0.3].map(chao), inteiro: [0.6, 2.7].map(x => x | 0), erros, fora, maior }));
}
"""
troca('          <Folha aberta={!!oferta', '          <Provoca />\n          <Folha aberta={!!oferta')
open(p, 'w', encoding='utf-8').write(s)
print('botões de erro postos no APK de teste')
