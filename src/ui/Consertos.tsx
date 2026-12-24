import React from 'react';
import { View } from 'react-native';
import { avaliarFala } from '../motor/fala';
import { simples } from '../motor/lexico';
import { comAcento } from '../motor/texto';
import { cor, fonte, raio } from '../theme';
import { BotaoSom } from '../exercicios/comum';
import { temClipe } from '../voz';
import { T } from './Texto';

export type ItemConserto = { ru: string; dito: string; porque: string };
const QUANTAS = ['', 'Uma coisa', 'Duas coisas', 'Três coisas', 'Quatro coisas', 'Cinco coisas'];
export const quantas = (n: number) => QUANTAS[n] ?? `${n} coisas`;

/** A palavra certa em âmbar: só o final, se a palavra é a mesma, ou ela inteira, se era outra. */
function Mudou({ dito = '', certo }: { dito?: string; certo: string }) {
  const a = simples(dito), n = certo.replace(/`/g, '');
  let k = 0;
  while (k < a.length && k < n.length && simples(n[k]) === a[k]) k++;
  if (k < 2 || k * 2 < n.length) k = 0;
  // corta na mesma letra, sem separar a marca da força da vogal dela
  let i = 0, c = 0;
  while (i < certo.length && c < k) { if (certo[i] !== '`') c++; i++; }
  while (certo[i] === '`') i++;
  const est = { fontSize: 19, lineHeight: 27 };
  return <T style={{ ...est, fontFamily: fonte.s }}>{comAcento(certo.slice(0, i))}<T style={{ ...est, fontFamily: fonte.b, color: cor.ambar }}>{comAcento(certo.slice(i))}</T></T>;
}
/** O que a pessoa disse, riscado, e como um russo diria, com a mudança em destaque e o motivo. */
export function ListaConsertos({ itens, titulo, comum }: { itens: ItemConserto[]; titulo?: string; comum?: string }) {
  return (
    <View style={{ alignSelf: 'stretch', gap: 10 }}>
      <T v="rotulo">{titulo ?? `${quantas(itens.length)} pra consertar na fala`}</T>
      {itens.map((f, i) => {
        const ts = f.dito ? avaliarFala([f.dito], f.ru).trechos : [];
        return (
          <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, borderRadius: raio.m, backgroundColor: cor.material, borderWidth: 1, borderColor: cor.linha }}>
            <View style={{ flex: 1, gap: 4 }}>
              {f.dito ? <T style={{ color: cor.fraco, textDecorationLine: 'line-through', fontFamily: fonte.m }}>{f.dito}</T> : null}
              <View accessible accessibilityLabel={comAcento(f.ru)} style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 6 }}>
                {ts.length ? ts.filter(t => t.marca !== 'apagado').map((t, k) => (t.certo ? <Mudou key={k} dito={t.dito} certo={t.certo} /> : <T key={k} style={{ fontFamily: fonte.s, fontSize: 19, lineHeight: 27 }}>{comAcento(t.dito ?? '')}</T>)) : <T style={{ fontFamily: fonte.s, fontSize: 19, lineHeight: 27 }}>{comAcento(f.ru)}</T>}
              </View>
              {f.porque ? <T v="mini">{comAcento(f.porque)}</T> : null}
            </View>
            {temClipe(f.ru) ? <BotaoSom texto={f.ru} tam={44} lento /> : null}
          </View>
        );
      })}
      {comum ? <T>{comum}</T> : null}
      <T v="mini">Amanhã isso vira uma lição curta na aba «Praticar».</T>
    </View>
  );
}
