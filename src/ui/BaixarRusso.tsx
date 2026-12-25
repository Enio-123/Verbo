import React, { useState } from 'react';
import { View } from 'react-native';
import { baixarRusso } from '../ouvinte';
import { cor } from '../theme';
import { Botao } from './Botao';
import { T } from './Texto';

/** Botão que pede ao celular o russo do reconhecimento de voz, para a fala funcionar sem internet. */
export function BaixarRusso({ aoTerminar }: { aoTerminar?: () => void }) {
  const [st, setSt] = useState<'parado' | 'baixando' | 'pronto' | 'agendado' | 'falhou'>('parado');
  const baixar = async () => { setSt('baixando'); const r = await baixarRusso(); setSt(r); aoTerminar?.(); };
  if (st === 'pronto') return <T style={{ color: cor.certo }}>Pronto, o russo está no celular.</T>;
  if (st === 'agendado') return <T>Pedido feito. O celular baixa sozinho quando estiver no Wi-Fi.</T>;
  return (
    <View style={{ gap: 10 }}>
      {st === 'falhou' ? <T v="mini" style={{ color: cor.errado }}>Não deu pra baixar por aqui. Nas configurações do celular, procure por «reconhecimento de voz» e adicione o russo.</T> : null}
      <Botao tipo="secundario" titulo={st === 'baixando' ? 'Baixando o russo...' : st === 'falhou' ? 'Tentar de novo' : 'Baixar o russo'} desativado={st === 'baixando'} onPress={baixar} />
    </View>
  );
}
