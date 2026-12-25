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
import { TREINOS } from '../conteudo/ingles/treinos';
import { curso } from '../curso';
import { grupos as gruposDoTreino } from '../ingles/treinos';
import { daLingua, ingles } from '../lingua';
import { licaoDasFalas } from '../motor/gerador';
import { chaveProva, NIVEIS, provaAberta } from '../motor/prova';
import { aberta, falasDeOntem, ondeAbre } from '../motor/progresso';
import { useNav, type Tela } from '../nav';
import { useEstado, type Estado } from '../store';
import { cor, fonte, peca } from '../theme';
import { Cartaz } from '../ui/Cartaz';
import { T } from '../ui/Texto';
import { Pressable } from '../ui/Toque';
import { Botao } from '../ui/Botao';
import { Gota } from '../ui/Gota';
import { Glifo, Simbolo, type NomeSimbolo } from '../ui/Simbolo';
import { usePosicao } from '../ui/posicao';
import type { Rolagem } from '../ui/Quadro';

/** `pronta: false` = a tela abre, mas ainda não tem o que fazer nela: não serve de sugestão do dia. */
type Item = { rot: string; sub: string; nome: NomeSimbolo; tela: Tela; desde?: string; pronta?: boolean };
type Grupo = { titulo: string; itens: Item[] };
const feitas = (e: Estado, pre: string) => Object.keys(e.feito).filter(k => k.startsWith(pre) && daLingua(k.slice(pre.length))).length;
const conta = (e: Estado, pre: string, lista: { desde: string }[], um: string, varias: string) => { const livres = lista.filter(x => aberta(e, x.desde)).length; return `${feitas(e, pre)} de ${livres} ${livres === 1 ? um : varias}`; };

const comGota = (e: Estado): Item => ({ rot: 'Conversar com a Gota', sub: conta(e, 'conversa:', conversas(), 'conversa feita', 'conversas feitas'), nome: 'fala', tela: { k: 'conversas' }, desde: conversas()[0].desde });
const ligar = (): Item => ({ rot: 'Ligar pra Gota', sub: 'Uma conversa de um minuto, só na voz', nome: 'ligar', tela: { k: 'ligacao' }, desde: conversas()[0].desde });
const missoesDe = (e: Estado): Item => ({ rot: 'Missões do dia a dia', sub: conta(e, 'missao:', missoes(), 'missão feita', 'missões feitas'), nome: 'compras', tela: { k: 'missoes' }, desde: missoes()[0].desde });
const historiasDe = (e: Estado): Item => ({ rot: 'Histórias', sub: conta(e, 'historia:', historias(), 'história lida', 'histórias lidas'), nome: 'livroaberto', tela: { k: 'historias' }, desde: historias()[0].desde });
const radio = (): Item => ({ rot: 'Rádio da Gota', sub: cancoes().length ? `${episodios().length} episódios e ${cancoes().length} músicas antigas` : `${episodios().length} episódios`, nome: 'radio', tela: { k: 'radio' }, desde: episodios()[0].desde });
const fone = (): Item => ({ rot: 'Aula no fone', sub: '10 minutos, sem olhar pra tela', nome: 'fones', tela: { k: 'fone' }, desde: curso.find(u => !u.letras)!.id });
const camera: Item = { rot: 'Câmera', sub: 'Aponte, ouça o nome e faça a caça ao tesouro', nome: 'foto', tela: { k: 'camera' } };
const duelo = (): Item => ({ rot: 'Duelo de um minuto', sub: 'Ao vivo, cada um no seu celular', nome: 'raio', tela: { k: 'duelo' }, desde: curso[1].id });
const provas = (e: Estado): Item => ({ rot: 'Provas de nível', sub: 'Uma no fim de cada nível', nome: 'diploma', tela: { k: 'provas' }, desde: curso.find(u => !u.letras)!.id, pronta: NIVEIS.some(n => provaAberta(e, n) && !e.provas[chaveProva(n)]?.ok) });

/** Em cada grupo, os cartões vão de dois em dois. O que sobra ocupa a linha inteira. */
function grupos(e: Estado): Grupo[] {
  if (ingles()) return [
    { titulo: 'Viver', itens: [ligar(), missoesDe(e), historiasDe(e), radio(), camera, fone()] },
    { titulo: 'O que brasileiro erra', itens: TREINOS.map(t => ({ rot: t.nome, sub: t.sub, nome: t.simbolo, tela: { k: 'treino', qual: t.id }, desde: gruposDoTreino(t.id)[0].desde })) },
    { titulo: 'Vocês dois e seu nível', itens: [duelo(), provas(e)] },
  ];
  return [
    { titulo: 'Viver', itens: [ligar(), missoesDe(e), historiasDe(e), radio(), camera, fone()] },
    { titulo: 'Ouvir e falar', itens: [
      { rot: 'Gente de verdade', sub: `${gruposReais.reduce((s, g) => s + g.itens.length, 0)} frases na voz da Anastasía e do Dmitri`, nome: 'gente', tela: { k: 'reais' } },
      { rot: 'Ouvido russo', sub: 'Um minuto separando sons parecidos', nome: 'orelha', tela: { k: 'ouvido' }, desde: 'alf2' },
      { rot: 'Desenho da voz', sub: 'Afirmar ou perguntar: só a melodia muda', nome: 'microfone', tela: { k: 'curva' }, desde: 'a1u1' },
      { rot: 'Ela manda, você faz', sub: 'Ordens na sala e com o corpo', nome: 'mao', tela: { k: 'ordens' }, desde: ordensCorpo()[0].desde },
    ] },
    { titulo: 'Entender', itens: [
      { rot: 'Peças', sub: 'Monte e leia palavras pelos pedaços', nome: 'peca', tela: { k: 'metodo', qual: 'pecas' }, desde: familias()[0].desde },
      { rot: 'Mapa do movimento', sub: 'O caminho mostra qual é o verbo', nome: 'mapa', tela: { k: 'metodo', qual: 'mapa' }, desde: caminhos[0].desde },
      { rot: 'Pedra e areia', sub: 'A ação acabou ou ainda corre?', nome: 'ampulheta', tela: { k: 'metodo', qual: 'aspecto' }, desde: blocosAspecto[0].desde },
      { rot: 'Letra de mão', sub: 'Ler bilhete e escrever com o dedo', nome: 'escrever', tela: { k: 'mao' }, desde: 'alf1' },
    ] },
    { titulo: 'Jogar e provar', itens: [
      { rot: 'Xadrez em russo', sub: `${licoesXadrez().filter(l => e.feito[`xadrez:${l.id}`]).length} de ${licoesXadrez().length} lições, partidas e jogo contra a Gota`, nome: 'peao', tela: { k: 'xadrez' }, desde: licoesXadrez()[0].desde },
      duelo(), provas(e),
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
      <Pressable key={i.rot} massa={0.955} accessibilityRole="button" accessibilityLabel={`${i.rot}. ${sub}`} disabled={!ok} onPress={() => toque(i)} style={[peca(ok ? {} : { fundo: cor.trancado }), { paddingHorizontal: 16, paddingVertical: 15 }, larga ? { width: '100%', flexDirection: 'row', alignItems: 'center', gap: 14 } : { flexGrow: 1, flexBasis: '46%', minHeight: 122, justifyContent: 'space-between', gap: 12 }]}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}><Simbolo nome={i.nome} tam={50} apagado={!ok} />{ok || larga ? null : <Glifo nome="cadeado" cor={cor.fraco} tam={20} />}</View>
        <View style={{ flex: larga ? 1 : undefined, gap: 1 }}>
          <T style={{ fontFamily: fonte.b, fontSize: 16.5, lineHeight: 21, color: ok ? cor.texto : cor.mudo }}>{i.rot}</T>
          {ok ? null : <T tela v="mini" style={{ fontSize: 12.5, lineHeight: 16 }}>{sub}</T>}
        </View>
        {larga && !ok ? <Glifo nome="cadeado" cor={cor.fraco} tam={20} /> : null}
      </Pressable>
    );
  };
  const conversaOk = abre(conversa);
  return (
    <ScrollView ref={sv} {...posicao} contentContainerStyle={{ paddingTop: 4, paddingBottom: 30, paddingHorizontal: 16 }}>
      <T v="titulo" style={{ marginBottom: 12 }}>Praticar</T>
      <View style={{ marginBottom: 14 }}><Cartaz titulo={conversa.rot} sub={conversaOk ? 'Em voz alta ou escrevendo' : ondeAbre(conversa.desde!)} fechado={!conversaOk} onPress={() => ir(conversa.tela)}><Gota tam={104} humor={conversaOk ? 'normal' : 'dorme'} parada={!conversaOk} /></Cartaz></View>
      <View style={{ ...peca(), flexDirection: 'row', alignItems: 'center', gap: 13, paddingLeft: 16, paddingRight: 13, paddingVertical: 13, marginBottom: 26 }}>
        <Simbolo nome={ontem.length ? 'alvo' : sugestao.nome} tam={46} />
        <View style={{ flex: 1 }}>
          <T style={{ fontFamily: fonte.b, fontSize: 13.5, lineHeight: 18, color: cor.destaque }}>{ontem.length ? 'Pra consertar' : 'Sugestão de hoje'}</T>
          <T style={{ fontFamily: fonte.b, fontSize: 17, lineHeight: 22 }}>{ontem.length ? 'Erros de fala de ontem' : sugestao.rot}</T>
        </View>
        <Botao baixo titulo={ontem.length ? 'Consertar' : 'Começar'} onPress={() => ir(ontem.length ? { k: 'licao', titulo: 'Erros de fala', ex: licaoDasFalas(ontem), falas: ontem.slice(0, 5).map(f => f.ru), atividade: 'falas' } : sugestao.tela)} />
      </View>
      {gs.map(g => (
        <View key={g.titulo} style={{ marginBottom: 26 }}>
          <T v="sub" style={{ marginBottom: 12 }}>{g.titulo}</T>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 13 }}>{g.itens.map((i, k) => cartao(i, k === g.itens.length - 1 && k % 2 === 0))}</View>
        </View>
      ))}
    </ScrollView>
  );
}
