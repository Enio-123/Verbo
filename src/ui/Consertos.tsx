import React from 'react';
import { View } from 'react-native';
import { avaliarFala } from '../motor/fala';
import { nucleo, simples } from '../motor/lexico';
import { comAcento } from '../motor/texto';
import { cor, fonte, raio } from '../theme';
import { BotaoSom } from '../exercicios/comum';
import { temClipe } from '../voz';
import { Palavra, RUSSA } from './Ru';
import { T } from './Texto';

export type ItemConserto = { ru: string; dito: string; porque: string };
const QUANTAS = ['', 'Uma coisa', 'Duas coisas', 'Três coisas', 'Quatro coisas', 'Cinco coisas'];
export const quantas = (n: number) => QUANTAS[n] ?? `${n} coisas`;

/** A palavra certa em âmbar: só o final, se a palavra é a mesma, ou ela inteira, se era outra. A pontuação fica de fora. */
function Mudou({ dito = '', certo }: { dito?: string; certo: string }) {
  const a = simples(dito), corpo = nucleo(certo), ini = certo.indexOf(corpo), n = corpo.replace(/`/g, '');
  let k = 0;
  while (k < a.length && k < n.length && simples(n[k]) === a[k]) k++;
  if (k < 2 || k * 2 < n.length) k = 0;
  // corta na mesma letra, sem separar a marca da força da vogal dela
  let i = 0, c = 0;
  while (i < corpo.length && c < k) { if (corpo[i] !== '`') c++; i++; }
  while (corpo[i] === '`') i++;
  const est = { fontSize: 19, lineHeight: 27 };
  return <T style={{ ...est, fontFamily: fonte.s }}>{comAcento(certo.slice(0, ini) + corpo.slice(0, i))}<T style={{ ...est, fontFamily: fonte.b, color: cor.ambar }}>{comAcento(corpo.slice(i))}</T>{certo.slice(ini + corpo.length)}</T>;
}
/** A frase certa, palavra por palavra: segurar uma abre o raio-x dela nesta frase. */
function FraseCerta({ ru, dito }: { ru: string; dito: string }) {
  const ts = (dito ? avaliarFala([dito], ru).trechos : []).filter(t => t.marca !== 'apagado'), ws = ru.split(/\s+/).filter(Boolean);
  const casa = ts.length === ws.filter(w => RUSSA.test(w)).length;
  let k = 0;
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 6 }}>
      {ws.map((w, j) => {
        if (!RUSSA.test(w)) return <T key={j} style={{ fontFamily: fonte.s, fontSize: 19, lineHeight: 27 }}>{w}</T>;
        const i = k++, t = casa ? ts[i] : undefined;
        return <Palavra key={j} ru={w} frase={ru} i={i}>{t?.certo ? <Mudou dito={t.dito} certo={w} /> : <T style={{ fontFamily: fonte.s, fontSize: 19, lineHeight: 27 }}>{comAcento(w)}</T>}</Palavra>;
      })}
    </View>
  );
}
/** O que a pessoa disse, riscado, e como um russo diria, com a mudança em destaque e o motivo. */
export function ListaConsertos({ itens, titulo, comum }: { itens: ItemConserto[]; titulo?: string; comum?: string }) {
  return (
    <View style={{ alignSelf: 'stretch', gap: 10 }}>
      <T v="rotulo">{titulo ?? `${quantas(itens.length)} pra consertar na fala`}</T>
      {itens.map((f, i) => (
          <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, borderRadius: raio.m, backgroundColor: cor.material, borderWidth: 1, borderColor: cor.linha }}>
            <View style={{ flex: 1, gap: 4 }}>
              {f.dito ? <T tela={false} style={{ color: cor.mudo, textDecorationLine: 'line-through', fontFamily: fonte.m }}>{f.dito}</T> : null}
              <FraseCerta ru={f.ru} dito={f.dito} />
              {f.porque ? <T v="mini">{comAcento(f.porque)}</T> : null}
            </View>
            {temClipe(f.ru) ? <BotaoSom texto={f.ru} tam={44} lento /> : null}
          </View>
      ))}
      {comum ? <T>{comum}</T> : null}
      <T v="mini">Amanhã isso vira uma lição curta na aba «Praticar».</T>
    </View>
  );
}
