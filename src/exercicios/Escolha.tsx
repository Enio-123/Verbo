import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { Ex } from '../motor/gerador';
import { cor, fonte } from '../theme';
import { T } from '../ui/Texto';
import { Ilustracao } from '../ui/Icone';
import { falar } from '../voz';
import { BotaoSom, Cartao, Enunciado, Linha, PropsEx } from './comum';

type E = Extract<Ex, { t: 'escolha' }> | Extract<Ex, { t: 'imagem' }>;

export function Escolha({ ex, travado, onPronto }: PropsEx<E>) {
  const [sel, setSel] = useState<number | null>(null);
  useEffect(() => {
    if (ex.t === 'escolha' && ex.audio) setTimeout(() => falar(ex.audio!), 250);
  }, [ex]);
  useEffect(() => {
    onPronto(sel === null ? null : () => ({ v: sel === ex.certa ? 'certo' : 'errado', certa: ex.opcoes[ex.certa].texto, notas: [{ id: ex.id, nota: sel === ex.certa ? 4 : 1 }] }));
  }, [sel]);

  const imagem = ex.t === 'imagem';
  return (
    <View>
      <Enunciado>{ex.enunciado}</Enunciado>
      {ex.t === 'escolha' && ex.grande ? (
        <Linha style={{ marginBottom: 28 }}>
          {ex.audio ? <BotaoSom texto={ex.audio} tam={52} /> : null}
          <T style={{ fontFamily: fonte.s, fontSize: ex.grande.length <= 2 ? 72 : 36, lineHeight: ex.grande.length <= 2 ? 84 : 44, color: cor.texto }}>{ex.grande}</T>
        </Linha>
      ) : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        {ex.opcoes.map((o, i) => {
          const estado = travado ? (i === ex.certa ? 'certo' : i === sel ? 'errado' : undefined) : undefined;
          return (
            <Cartao
              key={i}
              rotulo={o.texto}
              selecionado={sel === i}
              estado={estado}
              onPress={travado ? undefined : () => { setSel(i); if (o.audio) falar(o.audio); }}
              style={imagem ? { width: '47%', flexGrow: 1, alignItems: 'center', paddingVertical: 22, gap: 14 } : { width: '100%' }}
            >
              {imagem ? <Ilustracao nome={o.img} tam={60} /> : null}
              <T style={{ fontFamily: fonte.m, fontSize: /[\u0400-\u04FF]/.test(o.texto) && o.texto.length <= 2 ? 32 : /[\u0400-\u04FF]/.test(o.texto) ? 20 : 18, textAlign: imagem ? 'center' : 'left' }}>{o.texto}</T>
            </Cartao>
          );
        })}
      </View>
    </View>
  );
}
