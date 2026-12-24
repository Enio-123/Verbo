// O app virando russo: decide o que já troca de idioma e mostra o balão com o português quando a pessoa segura um texto.
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Modal, Pressable, useWindowDimensions, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Volume2 } from 'lucide-react-native';
import { curso } from '../curso';
import { unidadeFeita } from '../motor/progresso';
import { comNomes, linhasDaTela, virar, type Virou } from '../motor/tela';
import { useEstado, type Estado } from '../store';
import { cor, fonte, raio } from '../theme';
import { falar } from '../voz';
import { TelaCtx, type Tela } from './telaCtx';
import { T } from './Texto';

const paradasFeitas = (e: Estado) => curso.flatMap((u, i) => (unidadeFeita(e, u) ? [i] : []));
/** Quantos textos da tela já estão em russo, para o Perfil. */
export function contaTela(e: Estado) { const f = new Set(paradasFeitas(e)), ls = linhasDaTela(); return { ja: ls.filter(l => f.has(l.u)).length, total: ls.length }; }

function Balao({ itens, y, fechar }: { itens: Virou[]; y: number; fechar: () => void }) {
  const { height } = useWindowDimensions(), [alt, setAlt] = useState(0);
  const acima = y - alt - 28, topo = acima > 48 ? acima : Math.min(height - alt - 48, y + 36);
  useEffect(() => { const t = setTimeout(fechar, 3000 + itens.reduce((s, i) => s + i.pt.length, 0) * 50); return () => clearTimeout(t); }, [itens]);
  return (
    <Modal visible transparent animationType="fade" onRequestClose={fechar} statusBarTranslucent navigationBarTranslucent>
      <Pressable accessibilityLabel="Fechar" onPress={fechar} style={{ flex: 1 }}>
        <View onLayout={e => setAlt(e.nativeEvent.layout.height)} style={{ position: 'absolute', left: 24, right: 24, top: topo, opacity: alt ? 1 : 0, borderRadius: raio.g, backgroundColor: '#1E1A16', borderWidth: 1, borderColor: 'rgba(255,176,32,0.45)', padding: 16, gap: 14 }}>
          {itens.map((i, k) => (
            <View key={k} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View style={{ flex: 1, gap: 2 }}><T tela={false} style={{ fontFamily: fonte.s, fontSize: 18, lineHeight: 25 }}>{i.ru}</T><T tela={false} style={{ color: cor.mudo }}>{i.pt}</T></View>
              {i.fala ? (
                <Pressable accessibilityRole="button" accessibilityLabel="Ouvir" onPress={() => falar(i.fala!, { quem: 'gota' })} style={{ width: 44, height: 44, borderRadius: 16, backgroundColor: cor.ambar, alignItems: 'center', justifyContent: 'center' }}><Volume2 size={20} color={cor.ambarTexto} strokeWidth={2.2} /></Pressable>
              ) : null}
            </View>
          ))}
        </View>
      </Pressable>
    </Modal>
  );
}

export function ProvedorTela({ children }: { children: React.ReactNode }) {
  const { estado, modo } = useEstado();
  const [balao, setBalao] = useState<{ itens: Virou[]; y: number } | null>(null);
  const espiar = useCallback((itens: Virou[], y: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    // o mesmo botão pode ter o mesmo texto duas vezes (por fora e por dentro)
    setBalao({ itens: itens.filter((x, i) => itens.findIndex(z => z.pt === x.pt) === i).slice(0, 4), y });
  }, []);
  const feitas = useMemo(() => paradasFeitas(estado).join(), [estado.feitas]);
  const ligado = !!modo && !estado.ajustes.semRusso && !!feitas;
  const tela = useMemo<Tela | null>(() => {
    if (!ligado) return null;
    const f = new Set(feitas.split(',').map(Number)), aberta = (u: number) => f.has(u);
    return { vira: (pt, livre) => virar(pt, aberta, livre), nomes: pt => comNomes(pt, aberta), espiar };
  }, [ligado, feitas, espiar]);
  return (
    <TelaCtx.Provider value={tela}>
      {children}
      {balao ? <Balao {...balao} fechar={() => setBalao(null)} /> : null}
    </TelaCtx.Provider>
  );
}
