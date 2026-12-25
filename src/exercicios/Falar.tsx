import React, { useEffect, useState } from 'react';
import { Platform, View } from 'react-native';
import { avaliarFala, type Avaliacao } from '../motor/fala';
import { Ex } from '../motor/gerador';
import { nucleo } from '../motor/lexico';
import { podeOuvir, useOuvinte } from '../ouvinte';
import { cor } from '../theme';
import { Botao } from '../ui/Botao';
import { FalaCorrigida, Microfone } from '../ui/Microfone';
import { Ru } from '../ui/Ru';
import { T } from '../ui/Texto';
import type { Fala } from '../voz';
import { papeisDe } from './Montar';
import { BotaoSom, Enunciado, Linha, PropsEx } from './comum';

export function Falar({ ex, travado, onPronto, onPular }: PropsEx<Extract<Ex, { t: 'falar' }>>) {
  const [a, setA] = useState<Avaliacao | null>(null);
  const [tentativas, setTentativas] = useState(0);
  const pode = podeOuvir(), quem = ex.voz as Fala['quem'];
  const mic = useOuvinte(alts => { if (alts.length) { setA(avaliarFala(alts, ex.ru)); setTentativas(n => n + 1); } });
  useEffect(() => {
    onPronto(!a || mic.ouvindo ? null : () => {
      const n = a.ok ? (a.limpa ? (tentativas === 1 ? 5 : 4) : 3) : 1;
      return {
        v: a.ok ? (a.limpa ? 'certo' : 'quase') : 'errado', certa: ex.ru, esconderCerta: true, titulo: a.ok ? (a.limpa ? 'Deu pra entender tudo' : 'Quase tudo') : 'Um russo ouviria outra coisa',
        porque: a.porque || undefined, notas: ex.id.includes(':') ? [{ id: ex.id, nota: n }] : [], marcas: a.marcas, papeis: a.limpa ? papeisDe(ex.ru).slice(0, 2) : undefined,
        fala: a.limpa ? undefined : { ru: ex.ru, pt: ex.pt, dito: a.dito, porque: a.porque },
      };
    });
  }, [a, mic.ouvindo]);
  return (
    <View>
      <Enunciado>Fale esta frase</Enunciado>
      <Linha style={{ alignItems: 'flex-start' }}>
        <BotaoSom texto={ex.ru} tam={52} quem={quem} />
        <View style={{ flex: 1, gap: 2 }}>
          <Ru texto={ex.ru} marcas={a && !mic.ouvindo ? a.marcas : undefined} />
          {ex.pt ? <T tela={false} v="mini">{ex.pt}</T> : null}
        </View>
      </Linha>
      {a && !mic.ouvindo ? (
        <View style={{ marginTop: 22, gap: 4 }}>
          <T v="mini">{a.limpa ? 'O que eu ouvi' : 'O que eu ouvi, com o conserto em cima'}</T>
          <FalaCorrigida a={a} />
        </View>
      ) : null}
      <View style={{ alignItems: 'center', marginTop: 24, gap: 10 }}>
        {pode ? (
          <Microfone ouvindo={mic.ouvindo} volume={mic.volume} desativado={travado} onPress={() => { if (mic.ouvindo) mic.parar(); else { setA(null); mic.ouvir(ex.ru.split(/\s+/).map(nucleo).filter(Boolean)); } }} />
        ) : (
          <T style={{ color: cor.mudo, textAlign: 'center' }}>{Platform.OS === 'web' ? 'O microfone não funciona nesta prévia. No app instalado ele usa o do celular.' : 'Este aparelho não tem reconhecimento de voz em russo ativo.'}</T>
        )}
        <T v="mini" style={{ textAlign: 'center' }}>{mic.ouvindo ? mic.parcial || 'Pode falar' : a && !travado ? 'Toque de novo pra tentar outra vez' : mic.erro || (pode && !travado ? 'Toque e fale' : '')}</T>
        {!travado ? <Botao tipo="fantasma" titulo="Não posso falar agora" onPress={onPular} /> : null}
      </View>
    </View>
  );
}
