// Treino solto de um método: peças, mapa do movimento ou pedra e areia.
import React from 'react';
import { blocosAspecto } from '../conteudo/aspecto';
import { grupos } from '../conteudo/mapa';
import { familias } from '../conteudo/pecas';
import type { Ex } from '../motor/gerador';
import { embaralhar } from '../motor/texto';
import { MapaVivo } from '../exercicios/Pecas';
import { aberta } from '../motor/progresso';
import { useNav } from '../nav';
import { useEstado } from '../store';
import { desenho } from '../ui/desenhos';
import { Abertura } from '../ui/Balao';
import { Quadro } from '../ui/Quadro';
import { Lista, type Linha } from './Lista';

const TEXTO = {
  pecas: ['Peças', 'Palavra russa é feita de pedaços que já têm sentido. Conheça a raiz e você lê a família inteira sem decorar.'],
  mapa: ['Mapa do movimento', 'Em russo o caminho escolhe o verbo. Mexa nos verbos, veja o trajeto mudar e depois treine.'],
  aspecto: ['Pedra e areia', 'Pedra é a ação que acabou. Areia é a que ainda corre ou se repete. O russo tem um verbo pra cada uma.'],
} as const;

export function TelaMetodo({ qual }: { qual: 'pecas' | 'mapa' | 'aspecto' }) {
  const { estado } = useEstado(), { ir, voltar } = useNav();
  const abrir = (nome: string, atividade: string, ex: Ex[]) => ir({ k: 'licao', titulo: nome, ex, atividade });
  // primeiro o que ainda não foi visto, até dez por vez
  const escolher = <E extends Ex>(todos: E[]) => { const novos = todos.filter(e => !estado.cartoes[e.id]), vistos = embaralhar(todos.filter(e => estado.cartoes[e.id])); return [...novos, ...vistos].slice(0, 10); };
  const vistos = (pre: string, n: number) => { let v = 0; for (let i = 0; i < n; i++) if (estado.cartoes[`${pre}.${i}`]) v++; return `${v} de ${n} vistos`; };
  const vivos = grupos.filter(g => aberta(estado, g.desde));
  let itens: Linha[];
  if (qual === 'pecas') itens = familias().map(f => ({ id: f.id, nome: desenho('familia', f.id), desde: f.desde, titulo: `${f.raiz}, ${f.s}`, sub: vistos(`pe:${f.id}`, f.itens.length), feito: !!estado.feito[`pecas:${f.id}`], abrir: () => abrir(`Peças: ${f.s}`, `pecas:${f.id}`, escolher(f.itens.map((_, i): Ex => ({ t: 'peca', id: `pe:${f.id}.${i}`, familia: f.id, i })))) }));
  else if (qual === 'mapa') itens = grupos.map(g => ({ id: g.id, nome: desenho('mapa', g.id), desde: g.desde, titulo: g.titulo, sub: vistos(`mp:${g.id}`, g.itens.length), feito: !!estado.feito[`mapa:${g.id}`], abrir: () => abrir(g.titulo, `mapa:${g.id}`, escolher(g.itens.map((_, i): Ex => ({ t: 'mapa', id: `mp:${g.id}.${i}`, grupo: g.id, i })))) }));
  else itens = blocosAspecto.map((b, k) => ({ id: `${k}`, nome: desenho('aspecto', `${k}`), desde: b.desde, titulo: b.titulo, sub: vistos(`as:${k}`, b.itens.length), feito: !!estado.feito[`aspecto:${k}`], abrir: () => abrir('Pedra e areia', `aspecto:${k}`, escolher(b.itens.map((_, i): Ex => ({ t: 'aspecto', id: `as:${k}.${i}`, bloco: k, i })))) }));
  return <Quadro titulo={TEXTO[qual][0]} sair={voltar}><Abertura>{TEXTO[qual][1]}</Abertura>{qual === 'mapa' && vivos.length ? <MapaVivo gs={vivos} /> : null}<Lista titulo={qual === 'pecas' ? 'Famílias' : qual === 'mapa' ? 'Caminhos' : 'Treinos'} itens={itens} /></Quadro>;
}
