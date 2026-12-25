import React, { useMemo, useState } from 'react';
import { Pressable, useWindowDimensions, View } from 'react-native';
import Svg, { G, Path } from 'react-native-svg';
import { cor, fonte } from '../theme';
import { T } from '../ui/Texto';
import { DESENHO } from './desenho';
import { Jogo, nomeCasa, type Lance } from './motor';

const CLARA = '#C79A63', ESCURA = '#6E4826', LETRA = ' PNBRQK';
const coordenada = (escura: boolean) => ({ position: 'absolute' as const, fontSize: 12, lineHeight: 14, fontFamily: fonte.b, color: escura ? '#F3DFC1' : '#2A1A0C' });
export const PecaX = React.memo(function PecaX({ tipo, preta, tam }: { tipo: string; preta?: boolean; tam: number }) {
  const [x, y, ps] = DESENHO[tipo], corpo = preta ? '#241A12' : '#F8F1E4', linha = preta ? '#E2B467' : '#241A12';
  return (
    <Svg width={tam} height={tam} viewBox="0 0 40 40">
      <G transform={`translate(${x} ${y})`} stroke={linha} strokeWidth={preta ? 1.3 : 1.5} strokeLinecap="round" strokeLinejoin="round">
        {ps.map(([f, d], i) => <Path key={i} d={d} fill={f === 0 ? 'none' : f === 1 ? corpo : linha} />)}
      </G>
    </Svg>
  );
});

export type Realce = Partial<Record<number, 'de' | 'para' | 'certo' | 'errado' | 'dica'>>;
const FUNDO: Record<string, string> = { de: 'rgba(255,176,32,0.42)', para: 'rgba(255,176,32,0.60)', certo: 'rgba(61,214,140,0.62)', errado: 'rgba(255,107,94,0.65)', dica: 'rgba(124,196,255,0.55)' };
const NOMES: Record<string, string> = { K: 'rei', Q: 'dama', R: 'torre', B: 'bispo', N: 'cavalo', P: 'peão' };

type Props = {
  jogo: Jogo; versao?: number; virado?: boolean; tam?: number; realce?: Realce; semCoordenadas?: boolean;
  /** Toque numa casa (perguntas "onde está"). */
  aoTocar?: (casa: number) => void;
  /** Lances que a pessoa pode fazer agora. Toque na peça e depois na casa. */
  livres?: Lance[]; aoMover?: (l: Lance) => void;
};
/** Tabuleiro de tocar: escolha a peça, veja aonde ela vai e toque na casa. */
export function Tabuleiro({ jogo, versao, virado, tam, realce = {}, semCoordenadas, aoTocar, livres, aoMover }: Props) {
  const { width } = useWindowDimensions();
  const lado = Math.floor((tam ?? Math.min(width - 40, 440)) / 8), total = lado * 8;
  const [sel, setSel] = useState<number | null>(null);
  const [vira, setVira] = useState<Lance[] | null>(null);
  const deLa = useMemo(() => (sel === null ? [] : (livres ?? []).filter(l => l.de === sel)), [sel, livres]);
  React.useEffect(() => { setSel(null); setVira(null); }, [versao, jogo]);
  const casas: number[] = [];
  for (let r = 7; r >= 0; r--) for (let c = 0; c < 8; c++) casas.push(virado ? (7 - r) * 16 + (7 - c) : r * 16 + c);
  function tocar(s: number) {
    if (aoTocar) { aoTocar(s); return; }
    if (!livres || !aoMover) return;
    const vai = deLa.filter(l => l.para === s);
    if (vai.length) { if (vai.length > 1) setVira(vai); else { setSel(null); aoMover(vai[0]); } return; }
    setSel(livres.some(l => l.de === s) && s !== sel ? s : null);
  }
  return (
    <View style={{ width: total, alignSelf: 'center' }}>
      <View style={{ width: total, height: total, flexDirection: 'row', flexWrap: 'wrap', borderRadius: 10, overflow: 'hidden' }}>
        {casas.map((s, i) => {
          const p = jogo.t[s], escura = ((s >> 4) + (s & 7)) % 2 === 0, alvo = deLa.some(l => l.para === s), r = realce[s], nome = p ? `, ${NOMES[LETRA[Math.abs(p)]]} ${p > 0 ? 'branco' : 'preto'}` : '';
          return (
            <Pressable key={s} accessibilityRole="button" accessibilityLabel={`${nomeCasa(s)}${nome}`} onPress={() => tocar(s)} disabled={!aoTocar && !livres} style={{ width: lado, height: lado, backgroundColor: escura ? ESCURA : CLARA, alignItems: 'center', justifyContent: 'center' }}>
              {r || sel === s ? <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: FUNDO[r ?? 'para'] }} /> : null}
              {!semCoordenadas && i % 8 === 0 ? <T style={[coordenada(escura), { left: 3, top: 1 }]}>{(s >> 4) + 1}</T> : null}
              {!semCoordenadas && i >= 56 ? <T style={[coordenada(escura), { right: 3, bottom: 1 }]}>{nomeCasa(s)[0]}</T> : null}
              {p ? <View pointerEvents="none"><PecaX tipo={LETRA[Math.abs(p)]} preta={p < 0} tam={lado * 0.94} /></View> : null}
              {alvo ? <View pointerEvents="none" style={p ? { position: 'absolute', left: 2, right: 2, top: 2, bottom: 2, borderRadius: lado / 2, borderWidth: 3.5, borderColor: 'rgba(26,18,3,0.55)' } : { position: 'absolute', width: lado * 0.3, height: lado * 0.3, borderRadius: lado, backgroundColor: 'rgba(26,18,3,0.5)' }} /> : null}
            </Pressable>
          );
        })}
      </View>
      {vira ? (
        <View style={{ position: 'absolute', left: 0, right: 0, top: total / 2 - 42, alignItems: 'center' }}>
          <View style={{ flexDirection: 'row', gap: 6, padding: 10, borderRadius: 20, backgroundColor: cor.fundo2, borderWidth: 1, borderColor: cor.linha }}>
            {vira.map(l => <Pressable key={l.vira} accessibilityRole="button" accessibilityLabel={`Virar ${NOMES[LETRA[l.vira]]}`} onPress={() => { setVira(null); setSel(null); aoMover?.(l); }} style={{ width: 58, height: 58, borderRadius: 14, backgroundColor: CLARA, alignItems: 'center', justifyContent: 'center' }}><PecaX tipo={LETRA[l.vira]} preta={jogo.vez < 0} tam={50} /></Pressable>)}
          </View>
        </View>
      ) : null}
    </View>
  );
}
