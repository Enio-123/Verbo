import React from 'react';
import { ScrollView, View } from 'react-native';
import { ctx } from '../curso';
import { exercicioParaItem, Ex } from '../motor/gerador';
import { embaralhar } from '../motor/texto';
import { vencido } from '../motor/srs';
import { useEstado } from '../store';
import { cor, fonte, raio } from '../theme';
import { T } from '../ui/Texto';
import { Botao } from '../ui/Botao';

export function itensVencidos(cartoes: Record<string, any>) {
  return Object.values(cartoes).filter((c: any) => vencido(c)).sort((a: any, b: any) => a.vence - b.vence).map((c: any) => c.id as string);
}
export function itensErrados(cartoes: Record<string, any>) {
  return Object.values(cartoes).filter((c: any) => c.erros > 0 && c.n < 2).sort((a: any, b: any) => (b.ultimoErro ?? 0) - (a.ultimoErro ?? 0)).map((c: any) => c.id as string);
}
export function montarRevisao(ids: string[], max = 14): Ex[] {
  return embaralhar(ids.slice(0, 40)).map(id => exercicioParaItem(id, ctx)).filter((e): e is Ex => !!e).slice(0, max);
}

export function Revisao({ abrir, topo, baixo }: { abrir: (titulo: string, ex: Ex[]) => void; topo: number; baixo: number }) {
  const { estado } = useEstado();
  const venc = itensVencidos(estado.cartoes);
  const err = itensErrados(estado.cartoes);
  const total = Object.keys(estado.cartoes).length;

  const Bloco = ({ titulo, texto, n, acao, rotulo }: { titulo: string; texto: string; n: number; acao: () => void; rotulo: string }) => (
    <View style={{ borderRadius: raio.g, backgroundColor: cor.material, borderWidth: 1, borderColor: cor.linha, padding: 20, marginBottom: 14, gap: 8 }}>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' }}>
        <T v="sub">{titulo}</T>
        <T style={{ fontFamily: fonte.b, fontSize: 28, color: n ? cor.ambar : cor.fraco }}>{n}</T>
      </View>
      <T style={{ color: cor.mudo }}>{texto}</T>
      <Botao titulo={rotulo} desativado={!n} onPress={acao} style={{ marginTop: 10 }} />
    </View>
  );

  return (
    <ScrollView contentContainerStyle={{ paddingTop: topo + 16, paddingBottom: baixo + 24, paddingHorizontal: 20 }}>
      <T v="titulo" style={{ marginBottom: 6 }}>Revisão</T>
      <T style={{ color: cor.mudo, marginBottom: 20 }}>O Verbo traz cada palavra de volta pouco antes de você esquecer. Você já estudou {total} itens.</T>
      <Bloco titulo="Revisão do dia" texto="Itens que chegaram na hora de revisar." n={venc.length} rotulo="Revisar agora" acao={() => abrir('Revisão do dia', montarRevisao(venc))} />
      <Bloco titulo="Treinar erros" texto="O que você errou e ainda não acertou duas vezes seguidas." n={err.length} rotulo="Treinar erros" acao={() => abrir('Treinar erros', montarRevisao(err))} />
    </ScrollView>
  );
}
