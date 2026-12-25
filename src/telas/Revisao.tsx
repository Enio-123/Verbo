import React from 'react';
import { ScrollView, View } from 'react-native';
import { exercicioParaItem, Ex } from '../motor/gerador';
import { regraDe } from '../motor/progresso';
import { embaralhar } from '../motor/texto';
import { vencido, type Cartao } from '../motor/srs';
import { useNav } from '../nav';
import { useEstado } from '../store';
import { daLingua } from '../lingua';
import { cor, fonte, peca } from '../theme';
import { T } from '../ui/Texto';
import { Balao } from '../ui/Balao';
import { Botao } from '../ui/Botao';
import { Simbolo, type NomeSimbolo } from '../ui/Simbolo';

type Cartoes = Record<string, Cartao>;
export function itensVencidos(cartoes: Cartoes) {
  return Object.values(cartoes).filter(c => daLingua(c.id) && vencido(c)).sort((a, b) => a.vence - b.vence).map(c => c.id);
}
export function itensErrados(cartoes: Cartoes) {
  return Object.values(cartoes).filter(c => daLingua(c.id) && c.erros > 0 && c.n < 2).sort((a, b) => (b.ultimoErro ?? 0) - (a.ultimoErro ?? 0)).map(c => c.id);
}
/** `vistas`: as frases inéditas que a pessoa já viu, para a revisão trazer primeiro uma nova. */
export function montarRevisao(ids: string[], vistas: (uid: string) => string[], max = 14): Ex[] {
  const r: Ex[] = [];
  for (const id of embaralhar(ids.slice(0, 40))) { if (r.length >= max) break; const e = exercicioParaItem(id, vistas); if (e) r.push(e); }
  return r;
}

function Bloco({ titulo, texto, n, acao, rotulo, nome }: { titulo: string; texto: string; n: number; acao: () => void; rotulo: string; nome: NomeSimbolo }) {
  return (
    <View style={{ ...peca(), padding: 18, marginBottom: 16, gap: 16 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <Simbolo nome={nome} tam={60} apagado={!n} />
        <View style={{ flex: 1, gap: 2 }}><T v="sub">{titulo}</T><T v="mini">{texto}</T></View>
        <T style={{ fontFamily: fonte.b, fontSize: 34, lineHeight: 42, color: n ? cor.destaque : cor.fraco }}>{n}</T>
      </View>
      <Botao titulo={rotulo} desativado={!n} onPress={acao} />
    </View>
  );
}

export function Revisao({ comecar }: { /** abre a primeira lição da trilha */ comecar: () => void }) {
  const { estado } = useEstado(), { ir } = useNav();
  const venc = itensVencidos(estado.cartoes), err = itensErrados(estado.cartoes), total = Object.keys(estado.cartoes).filter(daLingua).length;
  const abrir = (titulo: string, ids: string[]) => { const ex = montarRevisao(ids, uid => regraDe(estado, uid).vistas); if (ex.length) ir({ k: 'licao', titulo, ex }); };
  return (
    <ScrollView contentContainerStyle={{ paddingTop: 8, paddingBottom: 28, paddingHorizontal: 16 }}>
      <T v="titulo" style={{ marginBottom: 14 }}>Revisão</T>
      <Balao humor={!total ? 'dorme' : venc.length || err.length ? 'normal' : 'feliz'}>
        <T>{total ? `O Verbo traz cada palavra de volta pouco antes de você esquecer. Você já estudou ${total} ${total === 1 ? 'item' : 'itens'}.` : 'Ainda não tem nada pra revisar. As palavras da primeira lição já aparecem aqui amanhã.'}</T>
      </Balao>
      <View style={{ height: 8 }} />
      {!total ? <Botao titulo="Fazer a primeira lição" onPress={comecar} /> : <>
        <Bloco nome="calendario" titulo="Revisão do dia" texto="Itens que chegaram na hora de revisar." n={venc.length} rotulo="Revisar agora" acao={() => abrir('Revisão do dia', venc)} />
        <Bloco nome="alvo" titulo="Treinar erros" texto="O que você errou e ainda não acertou duas vezes seguidas." n={err.length} rotulo="Treinar erros" acao={() => abrir('Treinar erros', err)} />
      </>}
    </ScrollView>
  );
}
