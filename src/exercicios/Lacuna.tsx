import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { Ex } from '../motor/gerador';
import { comAcento } from '../motor/texto';
import { cor, fonte } from '../theme';
import { T } from '../ui/Texto';
import { falar } from '../voz';
import { Cartao, Enunciado, PropsEx } from './comum';
import { papeisDe } from './Montar';

/** Frase com um buraco, preenchido com a opção marcada. */
export function FraseComBuraco({ ru, sel, tam = 26 }: { ru: string; sel: string | null; tam?: number }) {
  const [antes, depois = ''] = ru.split('___');
  const junta = sel && antes === '' ? sel[0].toUpperCase() + sel.slice(1) : sel;
  return (
    <T v="ru" style={{ fontSize: tam, lineHeight: Math.round(tam * 1.46) }}>
      {comAcento(antes)}
      <T v="ru" style={{ fontSize: tam, color: sel ? cor.ambar : cor.fraco, textDecorationLine: 'underline' }}>{junta ? comAcento(junta) : '\u2003\u2003\u2003'}</T>
      {comAcento(depois)}
    </T>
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
      <FraseComBuraco ru={ex.ru} sel={sel} />
      <T tela={false} v="mini" style={{ marginTop: 8, marginBottom: 26 }}>{ex.pt}</T>
      <View style={{ gap: 10 }}>
        {ex.opcoes.map(({ texto: o }) => (
          <Cartao key={o} rotulo={comAcento(o)} selecionado={sel === o} raiox={travado ? o : undefined} estado={travado ? (o === ex.certa ? 'certo' : o === sel ? 'errado' : undefined) : undefined} onPress={travado ? undefined : () => { setSel(o); falar(o); }}>
            <T style={{ fontFamily: fonte.m, fontSize: 20 }}>{comAcento(o)}</T>
          </Cartao>
        ))}
      </View>
    </View>
  );
}
