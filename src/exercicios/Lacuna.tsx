import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { Ex } from '../motor/gerador';
import { comAcento } from '../motor/texto';
import { cor, fonte } from '../theme';
import { Palavra, RUSSA } from '../ui/Ru';
import { T } from '../ui/Texto';
import { falar } from '../voz';
import { Cartao, Enunciado, PropsEx } from './comum';
import { papeisDe } from './Montar';

const quantas = (s: string) => s.split(/\s+/).filter(p => RUSSA.test(p)).length;
/** Frase com um buraco, preenchido com a opção marcada. Segurar uma palavra abre o raio-x: antes de responder, só dela; depois, dela na frase. */
export function FraseComBuraco({ ru, sel, tam = 26, certa }: { ru: string; sel: string | null; tam?: number; /** só depois de responder */ certa?: string }) {
  const est = { fontSize: tam, lineHeight: Math.round(tam * 1.46) }, frase = certa ? ru.replace('___', certa) : undefined;
  let k = 0;
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: Math.round(tam * 0.26) }}>
      {ru.split(/\s+/).filter(Boolean).map((w, j) => {
        const i = k;
        if (!w.includes('___')) {
          if (!RUSSA.test(w)) return <T key={j} v="ru" style={est}>{w}</T>;
          k++;
          return <Palavra key={j} ru={w} frase={frase} i={i}><T v="ru" style={est}>{comAcento(w)}</T></Palavra>;
        }
        k += certa ? quantas(certa) : 1;
        const [antes, depois] = w.split('___'), junta = sel && j === 0 && !antes ? sel[0].toUpperCase() + sel.slice(1) : sel;
        const dentro = <T v="ru" style={est}>{antes}<T v="ru" style={{ ...est, color: sel ? cor.destaque : cor.fraco, textDecorationLine: 'underline' }}>{junta ? comAcento(junta) : '\u2003\u2003\u2003'}</T>{depois}</T>;
        // depois de errar, o buraco mostra a resposta da pessoa: o raio-x dela é o da palavra solta
        return sel ? <Palavra key={j} ru={sel} frase={sel === certa ? frase : undefined} i={i}>{dentro}</Palavra> : <View key={j}>{dentro}</View>;
      })}
    </View>
  );
}

export function Lacuna({ ex, travado, onPronto }: PropsEx<Extract<Ex, { t: 'lacuna' }>>) {
  const [sel, setSel] = useState<string | null>(null);
  const cheia = ex.ru.replace('___', ex.certa);
  useEffect(() => {
    onPronto(sel === null ? null : () => {
      const ok = sel === ex.certa;
      return { v: ok ? 'certo' : 'errado', certa: cheia, notas: [{ id: ex.id, nota: ok ? 4 : 1 }], porque: ok ? undefined : ex.opcoes.find(o => o.texto === sel)?.porque, papeis: papeisDe(cheia).slice(0, 1) };
    });
  }, [sel]);
  useEffect(() => { if (travado) falar(cheia); }, [travado]);
  return (
    <View>
      <Enunciado>Complete a frase</Enunciado>
      <FraseComBuraco ru={ex.ru} sel={sel} certa={travado ? ex.certa : undefined} />
      <T tela={false} style={{ marginTop: 8, marginBottom: 24, color: cor.mudo }}>{ex.pt}</T>
      <View style={{ gap: 10 }}>
        {ex.opcoes.map(({ texto: o }) => (
          <Cartao key={o} rotulo={comAcento(o)} selecionado={sel === o} raiox={travado ? o : undefined} estado={travado ? (o === ex.certa ? 'certo' : o === sel ? 'errado' : undefined) : undefined} onPress={travado ? undefined : () => { setSel(o); falar(o); }}>
            <T style={{ fontFamily: fonte.s, fontSize: 20, lineHeight: 28 }}>{comAcento(o)}</T>
          </Cartao>
        ))}
      </View>
    </View>
  );
}
