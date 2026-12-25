import React, { useState } from 'react';
import { View } from 'react-native';
import { jeito } from '../lingua';
import { baixarVoz } from '../ouvinte';
import { cor } from '../theme';
import { Botao } from './Botao';
import { T } from './Texto';

/** Botão que pede ao celular a língua do reconhecimento de voz, para a fala funcionar sem internet. */
export function BaixarVoz({ aoTerminar }: { aoTerminar?: () => void }) {
  const [st, setSt] = useState<'parado' | 'baixando' | 'pronto' | 'agendado' | 'falhou'>('parado'), l = jeito().nome;
  const baixar = async () => { setSt('baixando'); const r = await baixarVoz(); setSt(r); aoTerminar?.(); };
  if (st === 'pronto') return <T style={{ color: cor.certo }}>{`Pronto, o ${l} está no celular.`}</T>;
  if (st === 'agendado') return <T>Pedido feito. O celular baixa sozinho quando estiver no Wi-Fi.</T>;
  return (
    <View style={{ gap: 10 }}>
      {st === 'falhou' ? <T v="mini" style={{ color: cor.errado }}>{`Não deu pra baixar por aqui. Nas configurações do celular, procure por «reconhecimento de voz» e adicione o ${l}.`}</T> : null}
      <Botao tipo="secundario" titulo={st === 'baixando' ? `Baixando o ${l}...` : st === 'falhou' ? 'Tentar de novo' : `Baixar o ${l}`} desativado={st === 'baixando'} onPress={baixar} />
    </View>
  );
}
