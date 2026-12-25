import React from 'react';
import { ScrollView, View } from 'react-native';
import { exercicioParaItem, Ex } from '../motor/gerador';
import { regraDe } from '../motor/progresso';
import { embaralhar } from '../motor/texto';
import { vencido, type Cartao } from '../motor/srs';
import { useNav } from '../nav';
import { useEstado } from '../store';
import { cor, fonte, raio } from '../theme';
import { T } from '../ui/Texto';
import { Botao } from '../ui/Botao';

type Cartoes = Record<string, Cartao>;
export function itensVencidos(cartoes: Cartoes) {
  return Object.values(cartoes).filter(c => vencido(c)).sort((a, b) => a.vence - b.vence).map(c => c.id);
}
export function itensErrados(cartoes: Cartoes) {
  return Object.values(cartoes).filter(c => c.erros > 0 && c.n < 2).sort((a, b) => (b.ultimoErro ?? 0) - (a.ultimoErro ?? 0)).map(c => c.id);
}
/** `vistas`: as frases inéditas que a pessoa já viu, para a revisão trazer primeiro uma nova. */
export function montarRevisao(ids: string[], vistas: (uid: string) => string[], max = 14): Ex[] {
  const r: Ex[] = [];
  for (const id of embaralhar(ids.slice(0, 40))) { if (r.length >= max) break; const e = exercicioParaItem(id, vistas); if (e) r.push(e); }
  return r;
}

function Bloco({ titulo, texto, n, acao, rotulo }: { titulo: string; texto: string; n: number; acao: () => void; rotulo: string }) {
  return (
    <View style={{ borderRadius: raio.g, backgroundColor: cor.material, borderWidth: 1, borderColor: cor.linha, padding: 20, marginBottom: 14, gap: 8 }}>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' }}>
        <T v="sub">{titulo}</T>
        <T style={{ fontFamily: fonte.b, fontSize: 28, lineHeight: 36, color: n ? cor.ambar : cor.fraco }}>{n}</T>
      </View>
      <T style={{ color: cor.mudo }}>{texto}</T>
      <Botao titulo={rotulo} desativado={!n} onPress={acao} style={{ marginTop: 10 }} />
    </View>
  );
}

export function Revisao({ topo, baixo, comecar }: { topo: number; baixo: number; /** abre a primeira lição da trilha */ comecar: () => void }) {
  const { estado } = useEstado(), { ir } = useNav();
  const venc = itensVencidos(estado.cartoes), err = itensErrados(estado.cartoes), total = Object.keys(estado.cartoes).length;
  const abrir = (titulo: string, ids: string[]) => { const ex = montarRevisao(ids, uid => regraDe(estado, uid).vistas); if (ex.length) ir({ k: 'licao', titulo, ex }); };
  return (
    <ScrollView contentContainerStyle={{ paddingTop: topo + 16, paddingBottom: baixo + 24, paddingHorizontal: 20 }}>
      <T v="titulo" style={{ marginBottom: 6 }}>Revisão</T>
      <T style={{ color: cor.mudo, marginBottom: 20 }}>O Verbo traz cada palavra de volta pouco antes de você esquecer.{total ? ` Você já estudou ${total} ${total === 1 ? 'item' : 'itens'}.` : ''}</T>
      {!total ? (
        <View style={{ borderRadius: raio.g, backgroundColor: cor.material, borderWidth: 1, borderColor: cor.linha, padding: 20, gap: 8 }}>
          <T v="sub">Ainda não tem nada pra revisar</T>
          <T style={{ color: cor.mudo }}>As palavras da primeira lição já aparecem aqui amanhã.</T>
          <Botao titulo="Fazer a primeira lição" onPress={comecar} style={{ marginTop: 10 }} />
        </View>
      ) : <>
      <Bloco titulo="Revisão do dia" texto="Itens que chegaram na hora de revisar." n={venc.length} rotulo="Revisar agora" acao={() => abrir('Revisão do dia', venc)} />
      <Bloco titulo="Treinar erros" texto="O que você errou e ainda não acertou duas vezes seguidas." n={err.length} rotulo="Treinar erros" acao={() => abrir('Treinar erros', err)} />
      </>}
    </ScrollView>
  );
}
