import React, { useEffect } from 'react';
import { View } from 'react-native';
import { cor } from '../theme';
import { Botao } from './Botao';
import { Gota, type Humor } from './Gota';
import { Quadro } from './Quadro';
import { T } from './Texto';

type Props = { quadro: string; titulo?: string; texto: string; humor?: Humor; sair: () => void; guardar?: () => void };
/** Tela do fim de uma atividade. Guarda assim que aparece: fechar o app aqui não perde nada. */
export function Fim({ quadro, titulo = 'Pronto', texto, humor = 'feliz', sair, guardar }: Props) {
  useEffect(() => { guardar?.(); }, []);
  return (
    <Quadro titulo={quadro} sair={sair} fechar chaveTopo="fim" rodape={<Botao titulo="Terminar" onPress={sair} />}>
      <View style={{ alignItems: 'center', gap: 14, paddingTop: 60 }}>
        <Gota tam={130} humor={humor} />
        <T tela v="titulo" style={{ textAlign: 'center' }}>{titulo}</T>
        <T tela style={{ color: cor.mudo, textAlign: 'center' }}>{texto}</T>
      </View>
    </Quadro>
  );
}
