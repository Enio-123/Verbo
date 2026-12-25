import React, { useEffect, useState } from 'react';
import { Platform, View } from 'react-native';
import { avaliarFala, type Avaliacao } from '../motor/fala';
import { Ex } from '../motor/gerador';
import { formasFaladas, mudaComQuemFala, type Falo } from '../motor/genero';
import { nucleo } from '../motor/lexico';
import { ingles, jeito } from '../lingua';
import { podeOuvir, useOuvinte } from '../ouvinte';
import { useEstado } from '../store';
import { cor } from '../theme';
import { Balao } from '../ui/Balao';
import { Botao } from '../ui/Botao';
import { FalaCorrigida, Microfone } from '../ui/Microfone';
import { Ru } from '../ui/Ru';
import { T } from '../ui/Texto';
import type { Fala } from '../voz';
import { papeisDe } from './Montar';
import { BotaoSom, Enunciado, Linha, PropsEx } from './comum';

/** Compara com a frase da tela. Sem saber como a pessoa fala de si, a outra forma também vale. */
function avaliar(alternativas: string[], ru: string, falo: Falo): Avaliacao {
  const [a, b] = formasFaladas(ru, falo).map(f => avaliarFala(alternativas, f));
  const nota = (x: Avaliacao) => x.taxa + (x.limpa ? 1 : 0);
  return b && nota(b) > nota(a) ? b : a;
}
/** A primeira frase em que faz diferença pergunta como a pessoa fala de si. */
function QuemFala() {
  const { mudar } = useEstado();
  const op = (falo: 'm' | 'f', t: string) => <Botao tipo="secundario" titulo={t} baixo style={{ flex: 1 }} onPress={() => mudar(e => ({ ...e, ajustes: { ...e.ajustes, falo } }))} />;
  return (
    <View style={{ marginTop: 20, gap: 10 }}>
      <T v="mini">Aqui o final muda conforme quem fala. Como você fala de você?</T>
      <View style={{ flexDirection: 'row', gap: 10 }}>{op('m', 'No masculino')}{op('f', 'No feminino')}</View>
    </View>
  );
}

export function Falar({ ex, travado, onPronto, onPular }: PropsEx<Extract<Ex, { t: 'falar' }>>) {
  const [a, setA] = useState<Avaliacao | null>(null);
  const [tentativas, setTentativas] = useState(0);
  const pode = podeOuvir(), quem = ex.voz as Fala['quem'], { estado } = useEstado();
  const mic = useOuvinte(alts => { if (alts.length) { setA(avaliar(alts, ex.ru, estado.ajustes.falo)); setTentativas(n => n + 1); } });
  useEffect(() => {
    onPronto(!a || mic.ouvindo ? null : () => {
      const n = a.ok ? (a.limpa ? (tentativas === 1 ? 5 : 4) : 3) : 1;
      return {
        v: a.ok ? (a.limpa ? 'certo' : 'quase') : 'errado', certa: ex.ru, esconderCerta: true, titulo: a.ok ? (a.limpa ? 'Deu pra entender tudo' : 'Quase tudo') : ingles() ? 'Um americano ouviria outra coisa' : 'Um russo ouviria outra coisa',
        porque: a.porque || undefined, notas: ex.id.includes(':') ? [{ id: ex.id, nota: n }] : [], marcas: a.marcas, papeis: a.limpa ? papeisDe(ex.ru).slice(0, 2) : undefined,
        fala: a.limpa ? undefined : { ru: ex.ru, pt: ex.pt, dito: a.dito, porque: a.porque },
      };
    });
  }, [a, mic.ouvindo]);
  return (
    <View>
      <Enunciado>Fale esta frase</Enunciado>
      <Balao humor={mic.ouvindo ? 'pensa' : 'normal'}>
        <Linha>
          <BotaoSom texto={ex.ru} tam={46} quem={quem} />
          <View style={{ flex: 1, gap: 2 }}>
            <Ru texto={ex.ru} tam={21} marcas={a && !mic.ouvindo ? a.marcas : undefined} />
            {ex.pt ? <T tela={false} v="mini">{ex.pt}</T> : null}
          </View>
        </Linha>
      </Balao>
      {!estado.ajustes.falo && mudaComQuemFala(ex.ru) ? <QuemFala /> : null}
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
          <T style={{ color: cor.mudo, textAlign: 'center' }}>{Platform.OS === 'web' ? 'O microfone não funciona nesta prévia. No app instalado ele usa o do celular.' : `Este aparelho não tem reconhecimento de voz em ${jeito().nome} ativo.`}</T>
        )}
        <T v="mini" style={{ textAlign: 'center' }}>{mic.ouvindo ? mic.parcial || 'Pode falar' : a && !travado ? 'Toque de novo pra tentar outra vez' : mic.erro || (pode && !travado ? 'Toque e fale' : '')}</T>
        {!travado ? <Botao tipo="fantasma" titulo="Não posso falar agora" onPress={onPular} /> : null}
      </View>
    </View>
  );
}
