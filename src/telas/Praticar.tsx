import React, { useRef } from 'react';
import { ScrollView, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { blocosAspecto } from '../conteudo/aspecto';
import { conversas } from '../conteudo/conversas';
import { episodios, cancoes } from '../conteudo/radio';
import { historias } from '../conteudo/historias';
import { licoesXadrez } from '../conteudo/xadrez';
import { grupos as caminhos } from '../conteudo/mapa';
import { missoes } from '../conteudo/missoes';
import { ordensCorpo } from '../conteudo/ordens';
import { familias } from '../conteudo/pecas';
import { gruposReais } from '../conteudo/reais';
import { licaoDasFalas } from '../motor/gerador';
import { provaAberta } from '../motor/prova';
import { aberta, falasDeOntem, ondeAbre } from '../motor/progresso';
import { useNav, type Tela } from '../nav';
import { useEstado, type Estado } from '../store';
import { afunda, cor, fonte, peca, pecaTom, tons, type NomeTom } from '../theme';
import { T } from '../ui/Texto';
import { Pressable } from '../ui/Toque';
import { Botao } from '../ui/Botao';
import { Gota } from '../ui/Gota';
import { Glifo, Simbolo, type NomeSimbolo } from '../ui/Simbolo';
import { usePosicao } from '../ui/posicao';
import type { Rolagem } from '../ui/Quadro';

/** `pronta: false` = a tela abre, mas ainda não tem o que fazer nela: não serve de sugestão do dia. */
type Item = { rot: string; sub: string; nome: NomeSimbolo; tom: NomeTom; tela: Tela; desde?: string; pronta?: boolean };
type Grupo = { titulo: string; itens: Item[] };
const feitas = (e: Estado, pre: string) => Object.keys(e.feito).filter(k => k.startsWith(pre)).length;
const conta = (e: Estado, pre: string, lista: { desde: string }[], um: string, varias: string) => { const livres = lista.filter(x => aberta(e, x.desde)).length; return `${feitas(e, pre)} de ${livres} ${livres === 1 ? um : varias}`; };
const NIVEIS = ['A1', 'A2', 'B1', 'B2', 'C1'];

const comGota = (e: Estado): Item => ({ rot: 'Conversar com a Gota', sub: conta(e, 'conversa:', conversas(), 'conversa feita', 'conversas feitas'), nome: 'fala', tom: 'menta', tela: { k: 'conversas' }, desde: conversas()[0].desde });
/** Em cada grupo, os cartões vão de dois em dois. O que sobra ocupa a linha inteira. */
function grupos(e: Estado): Grupo[] {
  return [
    { titulo: 'Falar', itens: [
      { rot: 'Ligar pra Gota', sub: 'Uma conversa de um minuto, só na voz', nome: 'ligar', tom: 'ceu', tela: { k: 'ligacao' }, desde: conversas()[0].desde },
      { rot: 'Desenho da voz', sub: 'Afirmar ou perguntar: só a melodia muda', nome: 'microfone', tom: 'uva', tela: { k: 'curva' }, desde: 'a1u1' },
    ] },
    { titulo: 'Viver', itens: [
      { rot: 'Missões do dia a dia', sub: conta(e, 'missao:', missoes(), 'missão feita', 'missões feitas'), nome: 'compras', tom: 'coral', tela: { k: 'missoes' }, desde: missoes()[0].desde },
      { rot: 'Histórias da Gota', sub: conta(e, 'historia:', historias(), 'história lida', 'histórias lidas'), nome: 'livroaberto', tom: 'uva', tela: { k: 'historias' }, desde: historias()[0].desde },
      { rot: 'Frases com gente de verdade', sub: `${gruposReais.reduce((s, g) => s + g.itens.length, 0)} frases na voz da Anastasía e do Dmitri`, nome: 'gente', tom: 'ambar', tela: { k: 'reais' } },
    ] },
    { titulo: 'Ouvir', itens: [
      { rot: 'Aula no fone', sub: '10 minutos, sem olhar pra tela', nome: 'fones', tom: 'menta', tela: { k: 'fone' }, desde: 'a1u1' },
      { rot: 'Rádio da Gota', sub: `${episodios().length} episódios e ${cancoes().length} músicas antigas`, nome: 'radio', tom: 'rosa', tela: { k: 'radio' }, desde: episodios()[0].desde },
      { rot: 'Ouvido russo', sub: 'Um minuto separando sons parecidos', nome: 'orelha', tom: 'ceu', tela: { k: 'ouvido' }, desde: 'alf2' },
    ] },
    { titulo: 'Entender', itens: [
      { rot: 'Peças', sub: 'Monte e leia palavras pelos pedaços', nome: 'peca', tom: 'lima', tela: { k: 'metodo', qual: 'pecas' }, desde: familias()[0].desde },
      { rot: 'Mapa do movimento', sub: 'O caminho mostra qual é o verbo', nome: 'mapa', tom: 'ceu', tela: { k: 'metodo', qual: 'mapa' }, desde: caminhos[0].desde },
      { rot: 'Pedra e areia', sub: 'A ação acabou ou ainda corre?', nome: 'ampulheta', tom: 'ambar', tela: { k: 'metodo', qual: 'aspecto' }, desde: blocosAspecto[0].desde },
      { rot: 'Ela manda, você faz', sub: 'Ordens na sala e com o corpo', nome: 'mao', tom: 'coral', tela: { k: 'ordens' }, desde: ordensCorpo()[0].desde },
    ] },
    { titulo: 'Mão e olho', itens: [
      { rot: 'Letra de mão', sub: 'Ler bilhete e escrever com o dedo', nome: 'escrever', tom: 'uva', tela: { k: 'mao' }, desde: 'alf1' },
      { rot: 'Câmera', sub: 'Aponte, ouça o nome e faça a caça ao tesouro', nome: 'foto', tom: 'lima', tela: { k: 'camera' } },
      { rot: 'Xadrez em russo', sub: `${licoesXadrez().filter(l => e.feito[`xadrez:${l.id}`]).length} de ${licoesXadrez().length} lições, partidas e jogo contra a Gota`, nome: 'peao', tom: 'ceu', tela: { k: 'xadrez' }, desde: licoesXadrez()[0].desde },
    ] },
    { titulo: 'Vocês dois', itens: [
      { rot: 'Duelo de um minuto', sub: 'Ao vivo, cada um no seu celular', nome: 'raio', tom: 'rosa', tela: { k: 'duelo' }, desde: 'alf2' },
    ] },
    { titulo: 'Seu nível', itens: [
      { rot: 'Provas de nível', sub: 'No formato da prova oficial russa', nome: 'estudante', tom: 'ambar', tela: { k: 'provas' }, desde: 'a1u1', pronta: NIVEIS.some(n => provaAberta(e, n) && !e.provas[n]?.ok) },
    ] },
  ];
}

export function Praticar() {
  const { estado } = useEstado(), { ir } = useNav(), sv = useRef<Rolagem>(null), posicao = usePosicao('praticar', sv);
  const ontem = falasDeOntem(estado), gs = grupos(estado), conversa = comGota(estado);
  const abre = (i: Item) => !i.desde || aberta(estado, i.desde);
  const livres = [conversa, ...gs.flatMap(g => g.itens)].filter(i => abre(i) && i.pronta !== false);
  // sugestão do dia: muda todo dia e só mostra o que já está aberto
  const hoje = new Date(), dia = Math.floor(Date.UTC(hoje.getFullYear(), hoje.getMonth(), hoje.getDate()) / 86400000), sugestao = livres[(dia * 7) % livres.length];
  const toque = (i: Item) => { Haptics.selectionAsync().catch(() => {}); ir(i.tela); };
  const cartao = (i: Item, larga: boolean) => {
    const ok = abre(i), sub = ok ? i.sub : ondeAbre(i.desde!);
    return (
      <Pressable key={i.rot} accessibilityRole="button" accessibilityLabel={`${i.rot}. ${sub}`} disabled={!ok} onPress={() => toque(i)} style={({ pressed }) => [ok ? pecaTom(tons[i.tom]) : peca({ fundo: cor.fundo2, borda: cor.linha }), { padding: 14, gap: larga ? 14 : 8 }, larga ? { width: '100%', flexDirection: 'row', alignItems: 'center' } : { flexGrow: 1, flexBasis: '46%', minHeight: 146 }, afunda(pressed)]}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Simbolo nome={i.nome} tam={48} apagado={!ok} />{ok || larga ? null : <Glifo nome="cadeado" cor={cor.fraco} tam={20} />}</View>
        <View style={{ flex: larga ? 1 : undefined, gap: 2 }}>
          <T style={{ fontFamily: fonte.b, fontSize: 17, lineHeight: 22, color: ok ? cor.texto : cor.mudo }}>{i.rot}</T>
          <T tela v="mini">{sub}</T>
        </View>
        {larga && !ok ? <Glifo nome="cadeado" cor={cor.fraco} tam={20} /> : null}
      </Pressable>
    );
  };
  const [cara, beira, letra] = tons.menta, conversaOk = abre(conversa);
  return (
    <ScrollView ref={sv} {...posicao} contentContainerStyle={{ paddingTop: 8, paddingBottom: 28, paddingHorizontal: 16 }}>
      <T v="titulo" style={{ marginBottom: 12 }}>Praticar</T>
      <View style={{ ...peca(), padding: 16, marginBottom: 14, gap: 14 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <Simbolo nome={ontem.length ? 'alvo' : sugestao.nome} tam={58} />
          <View style={{ flex: 1, gap: 2 }}>
            <T style={{ fontFamily: fonte.b, fontSize: 14, lineHeight: 19, color: cor.destaque }}>{ontem.length ? 'Pra consertar' : 'Sugestão de hoje'}</T>
            <T v="sub" style={{ lineHeight: 25 }}>{ontem.length ? 'Erros de fala de ontem' : sugestao.rot}</T>
            <T v="mini">{ontem.length ? `${ontem.length === 1 ? 'Uma frase' : `${Math.min(5, ontem.length)} frases`} pra ouvir, montar e falar de novo` : sugestao.sub}</T>
          </View>
        </View>
        <Botao titulo={ontem.length ? 'Consertar agora' : 'Começar'} onPress={() => ir(ontem.length ? { k: 'licao', titulo: 'Erros de fala', ex: licaoDasFalas(ontem), falas: ontem.slice(0, 5).map(f => f.ru), atividade: 'falas' } : sugestao.tela)} />
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel={`${conversa.rot}. ${conversaOk ? conversa.sub : ondeAbre(conversa.desde!)}`} disabled={!conversaOk} onPress={() => toque(conversa)} style={({ pressed }) => [peca(conversaOk ? { fundo: cara, borda: beira } : { fundo: cor.fundo2, borda: cor.linha }), { flexDirection: 'row', alignItems: 'center', gap: 10, paddingLeft: 16, paddingRight: 10, paddingVertical: 10, marginBottom: 24 }, afunda(pressed)]}>
        <View style={{ flex: 1, gap: 3 }}>
          <T style={{ fontFamily: fonte.b, fontSize: 21, lineHeight: 27, color: conversaOk ? letra : cor.mudo }}>{conversa.rot}</T>
          <T tela v="mini" style={conversaOk ? { color: letra } : undefined}>{conversaOk ? conversa.sub : ondeAbre(conversa.desde!)}</T>
        </View>
        <View style={{ opacity: conversaOk ? 1 : 0.4 }}><Gota tam={96} humor={conversaOk ? 'normal' : 'dorme'} parada={!conversaOk} /></View>
      </Pressable>
      {gs.map(g => (
        <View key={g.titulo} style={{ marginBottom: 24 }}>
          <T v="sub" style={{ marginBottom: 10 }}>{g.titulo}</T>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>{g.itens.map((i, k) => cartao(i, k === g.itens.length - 1 && k % 2 === 0))}</View>
        </View>
      ))}
    </ScrollView>
  );
}
