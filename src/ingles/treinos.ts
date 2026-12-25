// Os seis treinos do que brasileiro erra: lê os textos de conteudo/ingles e transforma cada item em exercício.
import { SONS_TROCADOS } from '../conteudo/ingles/sons';
import { FALSOS_AMIGOS } from '../conteudo/ingles/falsos';
import { PHRASAL } from '../conteudo/ingles/phrasal';
import { EMENDADO } from '../conteudo/ingles/emendado';
import { TEMPOS } from '../conteudo/ingles/tempos';
import { TRADUZIDO } from '../conteudo/ingles/traduzido';
import type { IdTreino } from '../conteudo/ingles/treinos';
import type { Ex } from '../motor/gerador';
import { embaralhar } from '../motor/texto';
import { analisar, nucleo, significadoJunto, simples } from './lexico';

/** Os pares de sons trocados, pro minuto de ouvido do começo da lição. */
export const paresDeSom = () => blocos('sons').map(b => ({ id: `${PRE.sons}:${b.id}`, desde: b.desde, titulo: b.titulo, como: b.resto, pares: b.itens.map(it => it[0].split(' / ').map(lado)) }));

/** Um desenho da linha do tempo. */
export type Desenho = 'rotina' | 'agora' | 'ponto' | 'durante' | 'cortado' | 'quando' | 'ate' | 'antes' | 'costume' | 'depois' | 'plano' | 'marcado' | 'prazo';
export type Grupo = { id: string; treino: IdTreino; desde: string; titulo: string; dica: string; n: number };
type Bloco = { id: string; desde: string; titulo: string; resto: string[]; itens: string[][] };

/** `@id parada título | resto` e, embaixo, uma linha por item com os campos separados por barra. */
function ler(txt: string): Bloco[] {
  return txt.trim().split(/\n\s*\n/).map(b => {
    const [cab, ...ls] = b.split('\n'), [a, ...resto] = cab.split(' | '), m = a.match(/^@(\S+) (\S+) (.+)$/)!;
    return { id: m[1], desde: m[2], titulo: m[3].trim(), resto: resto.map(x => x.trim()), itens: ls.filter(Boolean).map(l => l.split(' | ').map(x => x.trim())) };
  });
}
const PRE: Record<IdTreino, string> = { sons: 'e-so', falsos: 'e-fa', phrasal: 'e-ph', emendado: 'e-em', tempos: 'e-te', traduzido: 'e-tr' };
const FONTE: Record<IdTreino, string> = { sons: SONS_TROCADOS, falsos: FALSOS_AMIGOS, phrasal: PHRASAL, emendado: EMENDADO, tempos: TEMPOS, traduzido: TRADUZIDO };
const lidos: Partial<Record<IdTreino, Bloco[]>> = {};
/** "e-a2u7" vem depois de "e-a1u24": a ordem da lista é a da trilha. */
const ordem = (u: string) => { const m = u.match(/^e-([abc]\d)u(\d+)$/)!; return m[1].charCodeAt(0) * 1000 + +m[1][1] * 100 + +m[2]; };
const blocos = (t: IdTreino) => (lidos[t] ??= ler(FONTE[t]).sort((a, b) => ordem(a.desde) - ordem(b.desde)));
const treinoDo = (pre: string) => (Object.keys(PRE) as IdTreino[]).find(t => PRE[t] === pre);
const dicaDe = (t: IdTreino, b: Bloco) => (t === 'sons' ? '' : t === 'falsos' ? '' : t === 'phrasal' ? b.resto[0] : b.resto[0] ?? '');
export const grupos = (t: IdTreino): Grupo[] => blocos(t).map(b => ({ id: b.id, treino: t, desde: b.desde, titulo: b.titulo, dica: dicaDe(t, b), n: b.itens.length }));
export const idDoItem = (t: IdTreino, g: string, i: number) => `${PRE[t]}:${g}.${i}`;
export const ehTreino = (id: string) => !!treinoDo(id.split(':')[0]);

function achar(id: string): { t: IdTreino; b: Bloco; i: number; it: string[] } | null {
  const [pre, k = ''] = id.split(':'), t = treinoDo(pre), [g, i] = k.split('.'), b = t && blocos(t).find(x => x.id === g), it = b?.itens[+i];
  return t && b && it ? { t, b, i: +i, it } : null;
}
/** Todos os itens dos seis treinos, com a parada em que cada um abre. */
export const todosItens = () => (Object.keys(PRE) as IdTreino[]).flatMap(t => blocos(t).flatMap(b => b.itens.map((_, i) => ({ id: idDoItem(t, b.id, i), desde: b.desde }))));

const lado = (s: string) => { const [ru, pt] = s.split('='); return { ru: ru.trim(), pt: pt.trim() }; };
const duas = (s: string) => { const k = s.indexOf(' = '); return { ru: s.slice(0, k).trim(), pt: s.slice(k + 3).trim() }; };
const Grande = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
/** Linha do tempo: a explicação de cada desenho, pra quando a regra do grupo fala de outro. */
const EXPLICA: Record<Desenho, string> = {
  rotina: 'Presente comum (work, works) é rotina: se repete.', agora: 'am, is ou are + -ing: está acontecendo neste momento.', ponto: 'Passado simples: aconteceu num dia certo e acabou.',
  durante: 'Sem have, a faixa já terminou: durou um tempo e acabou.', cortado: 'was ou were + -ing é a faixa que estava correndo. A outra ação é o ponto que caiu no meio.',
  quando: 'have + particípio, sem dizer quando: aconteceu algum dia.', ate: 'have + particípio com since ou for: começou no passado e vem até hoje.', antes: 'had + particípio é o que veio antes do outro passado.',
  costume: 'used to é o que a pessoa fazia sempre e não faz mais.', depois: 'will + verbo: ainda vai acontecer.', plano: 'going to é plano que já existe.', marcado: '-ing com data é compromisso marcado.',
  prazo: 'will have + particípio: naquele dia, já vai estar pronto.',
};

/** O texto em inglês do item, pra lista de revisão. */
export function textoDoTreino(id: string): string | undefined {
  const x = achar(id);
  if (!x) return undefined;
  switch (x.t) {
    case 'sons': return x.it[0].split(' / ').map(s => lado(s).ru).join(', ');
    case 'falsos': case 'phrasal': return x.it[0];
    case 'emendado': case 'traduzido': return x.it[1];
    case 'tempos': return x.it[0];
  }
}

const PARTICULAS = ['up', 'down', 'on', 'off', 'out', 'in', 'back', 'away', 'over'], PREPOSICOES = ['for', 'after', 'at', 'to', 'into'], TERCEIRAS = ['with', 'to', 'for', 'of', 'about'];
/** Palavras da frase, soltas e em minúscula, prontas pra virar ficha. */
export const fichasDe = (s: string) => analisar(s).map((t, i) => { const w = nucleo(t.w); return i === 0 && !/^(I|I'\w+)$/.test(w) && !(t.lema && t.lema.dic[0] !== t.lema.dic[0].toLowerCase()) ? w[0].toLowerCase() + w.slice(1) : w; });

export function exDoTreino(id: string, vez = Math.random()): Ex | null {
  const x = achar(id);
  if (!x) return null;
  const { t, b, it } = x;
  switch (t) {
    case 'sons': {
      const [p, q] = it[0].split(' / ').map(lado);
      return { t: 'ouvido', id, titulo: b.titulo, par: [{ ...p, como: b.resto[0] }, { ...q, como: b.resto[1] }], certa: vez < 0.5 ? 0 : 1 };
    }
    case 'falsos': {
      const [w, parece, quer, frase, certo, nota] = it, f = duas(frase), selo = { nome: 'detetive' as const, txt: 'Falso amigo' };
      const vizinhos = embaralhar(blocos('falsos').flatMap(o => o.itens).filter(o => o[0] !== w && o[0] !== certo && o[4] !== w));
      if (vez < 0.6) {
        const ops = embaralhar([{ texto: quer, porque: undefined }, { texto: parece, porque: `Parece, mas "${parece}" é ${certo}. ${nota}` }, { texto: vizinhos.find(o => o[2] !== quer && o[2] !== parece)![2], porque: `${Grande(w)} é "${quer}". ${nota}` }]);
        return { t: 'escolha', id, selo, enunciado: `O que quer dizer ${w} aqui?`, grande: f.ru, audio: f.ru, opcoes: ops, certa: ops.findIndex(o => o.texto === quer) };
      }
      const o3 = vizinhos.find(o => o[4] !== certo && o[4] !== w)!, ops = embaralhar([{ texto: certo, audio: certo, porque: undefined }, { texto: w, audio: w, porque: `Parece, mas ${w} é "${quer}". ${nota}` }, { texto: o3[4], audio: o3[4], porque: `${Grande(o3[4])} é "${o3[1]}".` }]);
      return { t: 'escolha', id, selo, enunciado: `Como se diz "${parece}"?`, opcoes: ops, certa: ops.findIndex(o => o.texto === certo) };
    }
    case 'phrasal': {
      const [verbo, quer, frase, empurrao] = it, f = duas(frase), certa = b.titulo, base = verbo.slice(0, verbo.length - certa.length).trim();
      const familia = base.includes(' ') ? TERCEIRAS : PREPOSICOES.includes(certa) ? [...PREPOSICOES, 'up', 'on'] : PARTICULAS;
      const existe = (p: string) => significadoJunto(`${base} ${p}`), outras = familia.filter(p => p !== certa), boas = outras.filter(existe);
      const ops = embaralhar([certa, ...[...embaralhar(boas), ...embaralhar(outras.filter(p => !existe(p)))].slice(0, 3)]);
      const porques = Object.fromEntries(ops.map(p => [p, p === certa ? '' : existe(p) ? `${Grande(base)} ${p} é "${existe(p)!.split(',')[0]}".` : `Com ${p}, ${base} não quer dizer isso.`]));
      return { t: 'particula', id, verbo: base, quer, ru: f.ru, pt: f.pt, certa, ops, porques, ideia: `${Grande(certa)}: ${b.resto[0]}. ${empurrao}` };
    }
    case 'emendado': {
      const [dito, inteiro, pt, soa, e1, e2] = it;
      return { t: 'emendado', id, dito, inteiro, pt, soa, regra: b.resto[0], ops: embaralhar([inteiro, e1, e2]) };
    }
    case 'tempos': {
      const [ru, pt, certa, erradas] = it;
      return { t: 'tempo', id, ru, pt, certa: certa as Desenho, ops: embaralhar([certa, ...erradas.split(' ')]) as Desenho[], regra: b.resto[1].split(' ').includes(certa) ? b.resto[0] : EXPLICA[certa as Desenho] };
    }
    case 'traduzido': {
      const [errada, certa, pt, porque, alt] = it, aceitas = [certa, ...(alt ? alt.split(' ; ') : [])];
      const da = fichasDe(errada), das = new Set(da.map(simples)), extra = aceitas.slice(0, 1).flatMap(fichasDe).filter(w => { const k = simples(w); if (das.has(k)) { das.delete(k); return false; } return true; });
      return { t: 'conserto', id, errada: da, certa, aceitas, pt, porque, extras: extra };
    }
  }
}
