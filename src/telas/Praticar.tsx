import React, { useRef } from 'react';
import { ScrollView, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { AudioLines, BookOpen, Camera, ChevronRight, Crown, Ear, GraduationCap, Hand, Headphones, Hourglass, Lock, Map as Mapa, MessageCircle, PenLine, Phone, Puzzle, Radio, Store, Swords, Users } from 'lucide-react-native';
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
import { cor, fonte, raio } from '../theme';
import { T } from '../ui/Texto';
import { Pressable } from '../ui/Toque';
import { Botao } from '../ui/Botao';
import { Gota } from '../ui/Gota';
import { usePosicao } from '../ui/posicao';
import type { Rolagem } from '../ui/Quadro';

/** `pronta: false` = a tela abre, mas ainda não tem o que fazer nela: não serve de sugestão do dia. */
type Item = { rot: string; sub: string; I: any; tela: Tela; desde?: string; pronta?: boolean };
type Grupo = { titulo: string; itens: Item[] };
const feitas = (e: Estado, pre: string) => Object.keys(e.feito).filter(k => k.startsWith(pre)).length;
const conta = (e: Estado, pre: string, lista: { desde: string }[], um: string, varias: string) => { const livres = lista.filter(x => aberta(e, x.desde)).length; return `${feitas(e, pre)} de ${livres} ${livres === 1 ? um : varias}`; };
const NIVEIS = ['A1', 'A2', 'B1', 'B2', 'C1'];

function grupos(e: Estado): Grupo[] {
  return [
    { titulo: 'Falar', itens: [
      { rot: 'Conversar com a Gota', sub: conta(e, 'conversa:', conversas(), 'conversa feita', 'conversas feitas'), I: MessageCircle, tela: { k: 'conversas' }, desde: conversas()[0].desde },
      { rot: 'Ligar pra Gota', sub: 'Uma conversa de um minuto, só na voz', I: Phone, tela: { k: 'ligacao' }, desde: conversas()[0].desde },
      { rot: 'Desenho da voz', sub: 'Afirmar ou perguntar: só a melodia muda', I: AudioLines, tela: { k: 'curva' }, desde: 'a1u1' },
    ] },
    { titulo: 'Viver', itens: [
      { rot: 'Missões do dia a dia', sub: conta(e, 'missao:', missoes(), 'missão feita', 'missões feitas'), I: Store, tela: { k: 'missoes' }, desde: missoes()[0].desde },
      { rot: 'Histórias da Gota', sub: conta(e, 'historia:', historias(), 'história lida', 'histórias lidas'), I: BookOpen, tela: { k: 'historias' }, desde: historias()[0].desde },
      { rot: 'Frases com gente de verdade', sub: `${gruposReais.reduce((s, g) => s + g.itens.length, 0)} frases na voz da Anastasía e do Dmitri`, I: Users, tela: { k: 'reais' } },
    ] },
    { titulo: 'Ouvir', itens: [
      { rot: 'Aula no fone', sub: '10 minutos, sem olhar pra tela', I: Headphones, tela: { k: 'fone' }, desde: 'a1u1' },
      { rot: 'Rádio da Gota', sub: `${episodios().length} episódios e ${cancoes().length} músicas antigas`, I: Radio, tela: { k: 'radio' }, desde: episodios()[0].desde },
      { rot: 'Ouvido russo', sub: 'Um minuto separando sons parecidos', I: Ear, tela: { k: 'ouvido' }, desde: 'alf2' },
    ] },
    { titulo: 'Entender', itens: [
      { rot: 'Peças', sub: 'Monte e leia palavras pelos pedaços', I: Puzzle, tela: { k: 'metodo', qual: 'pecas' }, desde: familias()[0].desde },
      { rot: 'Mapa do movimento', sub: 'O caminho mostra qual é o verbo', I: Mapa, tela: { k: 'metodo', qual: 'mapa' }, desde: caminhos[0].desde },
      { rot: 'Pedra e areia', sub: 'A ação acabou ou ainda corre?', I: Hourglass, tela: { k: 'metodo', qual: 'aspecto' }, desde: blocosAspecto[0].desde },
      { rot: 'Ela manda, você faz', sub: 'Ordens na sala e com o corpo', I: Hand, tela: { k: 'ordens' }, desde: ordensCorpo()[0].desde },
    ] },
    { titulo: 'Mão e olho', itens: [
      { rot: 'Letra de mão', sub: 'Ler bilhete e escrever com o dedo', I: PenLine, tela: { k: 'mao' }, desde: 'alf1' },
      { rot: 'Câmera', sub: 'Aponte, ouça o nome e faça a caça ao tesouro', I: Camera, tela: { k: 'camera' } },
      { rot: 'Xadrez em russo', sub: `${licoesXadrez().filter(l => e.feito[`xadrez:${l.id}`]).length} de ${licoesXadrez().length} lições, partidas e jogo contra a Gota`, I: Crown, tela: { k: 'xadrez' }, desde: licoesXadrez()[0].desde },
    ] },
    { titulo: 'Vocês dois', itens: [
      { rot: 'Duelo de um minuto', sub: 'Ao vivo, cada um no seu celular', I: Swords, tela: { k: 'duelo' }, desde: 'alf2' },
    ] },
    { titulo: 'Seu nível', itens: [
      { rot: 'Provas de nível', sub: 'No formato da prova oficial russa', I: GraduationCap, tela: { k: 'provas' }, desde: 'a1u1', pronta: NIVEIS.some(n => provaAberta(e, n) && !e.provas[n]?.ok) },
    ] },
  ];
}

export function Praticar({ topo, baixo }: { topo: number; baixo: number }) {
  const { estado } = useEstado(), { ir } = useNav(), sv = useRef<Rolagem>(null), posicao = usePosicao('praticar', sv);
  const ontem = falasDeOntem(estado), gs = grupos(estado);
  const livres = gs.flatMap(g => g.itens).filter(i => (!i.desde || aberta(estado, i.desde)) && i.pronta !== false);
  // sugestão do dia: muda todo dia e só mostra o que já está aberto
  const hoje = new Date(), dia = Math.floor(Date.UTC(hoje.getFullYear(), hoje.getMonth(), hoje.getDate()) / 86400000), sugestao = livres[(dia * 7) % livres.length];
  return (
    <ScrollView ref={sv} {...posicao} contentContainerStyle={{ paddingTop: topo + 16, paddingBottom: baixo + 24, paddingHorizontal: 20 }}>
      <T v="titulo" style={{ marginBottom: 16 }}>Praticar</T>
      <View style={{ borderRadius: raio.g, backgroundColor: cor.ambarEscuro, padding: 18, marginBottom: 22, gap: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <Gota tam={64} humor={ontem.length ? 'pensa' : 'normal'} />
          <View style={{ flex: 1, gap: 2 }}>
            <T v="sub">{ontem.length ? 'Erros de fala de ontem' : sugestao.rot}</T>
            <T v="mini" style={{ color: cor.texto }}>{ontem.length ? `${ontem.length === 1 ? 'Uma frase' : `${Math.min(5, ontem.length)} frases`} pra ouvir, montar e falar de novo` : sugestao.sub}</T>
          </View>
        </View>
        <Botao titulo={ontem.length ? 'Consertar agora' : 'Começar'} onPress={() => ir(ontem.length ? { k: 'licao', titulo: 'Erros de fala', ex: licaoDasFalas(ontem), falas: ontem.slice(0, 5).map(f => f.ru), atividade: 'falas' } : sugestao.tela)} />
      </View>
      {gs.map(g => (
        <View key={g.titulo} style={{ marginBottom: 22 }}>
          <T v="rotulo" style={{ color: cor.mudo, marginBottom: 8, marginLeft: 4 }}>{g.titulo}</T>
          <View style={{ borderRadius: raio.g, backgroundColor: cor.material, borderWidth: 1, borderColor: cor.linha, overflow: 'hidden' }}>
            {g.itens.map((i, k) => {
              const ok = !i.desde || aberta(estado, i.desde);
              return (
                <Pressable key={i.rot} accessibilityRole="button" accessibilityLabel={`${i.rot}. ${ok ? i.sub : ondeAbre(i.desde!)}`} disabled={!ok} onPress={() => { Haptics.selectionAsync().catch(() => {}); ir(i.tela); }} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 16, paddingVertical: 14, minHeight: 72, borderTopWidth: k ? 1 : 0, borderColor: cor.linha, backgroundColor: pressed ? 'rgba(255,255,255,0.05)' : 'transparent' })}>
                  <i.I size={24} color={ok ? cor.ambar : cor.fraco} strokeWidth={2} />
                  <View style={{ flex: 1, gap: 2 }}><T style={{ fontFamily: fonte.s, fontSize: 17, color: ok ? cor.texto : cor.mudo }}>{i.rot}</T><T tela v="mini">{ok ? i.sub : ondeAbre(i.desde!)}</T></View>
                  {ok ? <ChevronRight size={20} color={cor.mudo} /> : <Lock size={18} color={cor.mudo} />}
                </Pressable>
              );
            })}
          </View>
        </View>
      ))}
    </ScrollView>
  );
}
