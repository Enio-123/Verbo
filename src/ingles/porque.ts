// Por que errei, em inglês: explica a forma de cada palavra na frase e aponta o que mudou na resposta.
import type { Papel } from '../metodo/tipos';
import type { Lema, Token } from '../motor/lexico';
import { normalizar } from './texto';
import { analisar, foraDoDicionario, nucleo, procurar, simples } from './lexico';
import { diferenca, ehVogal, soa, sons } from './som';

const pt1 = (l?: Lema) => (l ? l.pt.split(/[;(/]/)[0].trim() : '');
/** No meio da explicação a palavra aparece como no dicionário: só nome próprio e I ficam com maiúscula. */
export const baixa = (t: Token) => { const w = nucleo(t.w); return t.lema && t.lema.dic[0] === t.lema.dic[0].toLowerCase() ? w[0].toLowerCase() + w.slice(1) : t.lema ? w : w; };
const Grande = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const MODAL: Record<string, string> = {
  can: 'can é "conseguir" ou "poder", igual pra todo mundo: nunca ganha -s.', could: 'could é o can no passado ("conseguia") ou um pedido mais gentil ("poderia").',
  will: 'will marca o futuro: decisão da hora, promessa ou previsão.', would: 'would é o nosso "-ria": faria, iria, gostaria.', should: 'should é "deveria": conselho, não obrigação.',
  may: 'may é "pode ser que", ou um pedido bem educado.', might: 'might é "pode ser que", com pouca certeza.', must: 'must é "tem que", ou uma certeza: "só pode ser".', shall: 'shall aparece mais em convite: Shall we?, "vamos?".',
};
const REL: Record<string, string> = { who: 'who é o "que" pra gente', which: 'which é o "que" pra coisa', that: 'that é o "que" pra gente e pra coisa', where: 'where é o "onde", pra lugar', whose: 'whose é "cujo": mostra de quem é', whom: 'whom é o "que" formal, pra quem recebe a ação', when: 'when é o "em que", pra tempo' };
const EST: Record<string, string> = { this: 'this é um só, aqui perto', these: 'these é mais de um, aqui perto', that: 'that é um só, mais longe', those: 'those é mais de um, mais longe' };
const SUJ = /^(he|she|it)$/i, SUJP = /^(i|you|we|they)$/i;
const ehBe = (s: string) => /^(am|is|are|was|were|be|been|being|'s|i'm|you're|we're|they're|he's|she's|it's|isn't|aren't|wasn't|weren't|that's|there's|what's|who's|where's)$/i.test(s);
const passou = (s: string) => /^(was|were|wasn't|weren't)$/i.test(s);
/** O pedaço que ajuda dentro de uma palavra colada: I'll vira 'll (will). */
const ajudante = (w: string) => { const s = simples(w); return s.endsWith("'ll") ? `${w} (will)` : s.endsWith("'d") ? w : s.endsWith("'ve") ? `${w} (have)` : w; };
const familia = (l: Lema) => l.formas.slice(0, 1).concat(l.formas[2], l.formas[3]).join(', ');

/** Códigos que ainda valem a pena quando a palavra faz parte de um grupo (give up): os que mudam a forma dela. */
const NO_GRUPO = new Set('s v h g gb gg d m t tg th tu jp jv i hs hr e f x a c0 pl l o om oh hb'.split(' '));
/** Por que esta palavra está nesta forma, nesta frase. Vazio quando não há nada a dizer. */
export function explicaForma(ts: Token[], k: number): string {
  const t = ts[k], l = t?.lema, cod = t?.junto && !NO_GRUPO.has(t.motivo ?? '') ? '' : (t?.motivo ?? '');
  if (!l) return t?.junto ? grupo(t) : '';
  if (!cod) return t.junto ? grupo(t) : colada(t);
  const w = baixa(t), s = simples(w), dic = l.dic, m = t.manda !== undefined && t.manda !== k ? ts[t.manda] : undefined, mw = m ? baixa(m) : '', ms = simples(mw), f = t.forma ?? 0, mudou = s !== simples(l.formas[0]), base = m?.lema?.cl === 'v' ? m.lema.formas[0] : mw;
  const vira = mudou ? ` ${l.formas[0]} vira ${w}.` : '';
  const x = (() => {
    switch (cod) {
      // ---- verbos
      case 's': return `${m && SUJ.test(mw) ? `Com ${mw} o verbo` : `${m ? Grande(mw) : 'Quem faz'} é um só, então o verbo`} ganha -s.${vira}`;
      case 'p': return m && !SUJP.test(mw) ? `${Grande(mw)} aqui é mais de um (they), então o verbo fica sem -s.` : `Com ${mw || 'I, you, we e they'} o verbo fica na forma de dicionário, sem -s.`;
      case 'd': return `Depois de ${mw} o verbo volta pra forma de dicionário.${/^did/.test(ms) ? ` Quem mostra o passado é ${mw}.` : /^does/.test(ms) ? ` O -s já foi pro ${mw}.` : ''}`;
      case 'm': return `Depois de ${ajudante(mw)} o verbo vem puro, sem to e sem -s.`;
      case 't': return m && !/^(to|a|the)$/.test(ms) ? `${Grande(base)} pede to antes do outro verbo, e depois de to ele fica puro.` : 'Depois de to o verbo fica na forma de dicionário.';
      case 'tq': return 'Aqui to + verbo diz pra quê.';
      case 't0': return 'Depois de to o verbo fica na forma de dicionário.';
      case 'tg': return 'É going to + verbo: plano, ou coisa que já dá pra ver que vai acontecer.';
      case 'tu': return 'É used to + verbo: era costume e não é mais.';
      case 'th': return 'É have to + verbo, "ter que". Depois de to o verbo fica puro.';
      case 'h': return `Depois de ${ajudante(mw || 'have')} vem o particípio: ${familia(l)}.`;
      case 'b': return `Quem aparece na frase recebe a ação: ${mw || 'be'} + particípio (${familia(l)}).`;
      case 'g': return passou(mw) ? 'was ou were + -ing: estava acontecendo naquela hora.' : ehBe(mw) ? `${mw} + -ing: está acontecendo, ou já está marcado.` : `Depois de ${mw || 'be'} o verbo ganha -ing: a ação está correndo.`;
      case 'gb': return 'been + -ing: começou antes e ainda continua, ou acabou de parar.';
      case 'gg': return `${passou(mw) ? 'was going to + verbo: era o plano.' : 'be going to + verbo: é plano, futuro.'}`;
      case 'jp': return `Depois de ${mw || 'preposição'} o verbo vem com -ing.`;
      case 'jv': return `Depois de ${base} o outro verbo vem com -ing.`;
      case 'n': return 'O verbo virou o nome da atividade, por isso o -ing.';
      case 'y': return 'É verbo que virou adjetivo: diz como alguém ou alguma coisa está.';
      case 'y1': return 'O -ing aqui descreve: diz que tipo de coisa é.';
      case 'yc': return 'O particípio abre a frase e já conta algo de quem vem depois, como em "visto de cima" ou "feito em 1939".';
      case 'y2': return `É "que foi": o that was fica escondido antes de ${w}.`;
      case 'hs': return /^(have|has|had|having|get|gets|got|getting)$/.test(ms) ? 'have ou get + coisa + particípio: outra pessoa faz o serviço.' : 'O particípio diz como a coisa ficou.';
      case 'hr': return 'have + coisa + particípio: aconteceu com a pessoa, sem ela querer.';
      case 'ng': return 'É "fazendo": outra ação, ao mesmo tempo ou logo antes.';
      case 'ho': return 'having + particípio: "tendo feito". Isso já tinha acabado antes do resto.';
      case 'tk': return 'É o jeito curto do dia a dia: o começo da frase fica de fora.';
      case 'bt': return /^were/.test(ms) ? 'Were I to + verbo é um "se eu fosse" bem formal.' : 'be to + verbo: está marcado, ou é uma ordem. Muito usado em notícia.';
      case 'v': return !mudou ? `É passado, e ${w} não muda: cut, put e read também são assim.` : s.endsWith('ed') ? `É passado: -ed, igual pra todo mundo.${vira}` : `É passado, e este não segue a regra:${vira} Vale igual pra todo mundo.`;
      case 'i': return 'É pedido ou ordem: o verbo puro, sem ninguém antes.';
      case 'c': return `Depois de ${mw} + pessoa o outro verbo vem puro, sem to.`;
      case 'c0': return 'Depois de Let\'s o verbo vem puro. É convite: "vamos".';
      case 'sj': return 'Num pedido formal o verbo fica puro, mesmo com he e she.';
      case 'e': return s.includes("'") ? colada(t) : s === 'am' ? 'am só anda com I.' : s === 'is' ? `is anda com he, she e it${m && !SUJ.test(mw) ? `, e ${mw} é um só` : ''}. Serve pra "é" e pra "está".` : `are anda com you, we e they${m && !SUJP.test(mw) ? `, e ${mw} é mais de um` : ''}. Serve pra "são" e pra "estão".`;
      case 'f': return s.startsWith('were') && SUJ.test(mw) || (s === 'were' && ms === 'i') ? 'were com I, he, she ou it é imaginação: "se fosse".' : s.startsWith('was') ? 'É o passado de am e is: was com I, he, she e it.' : 'É o passado de are: were com you, we e they.';
      case 'a': return s === 'does' ? 'Does abre a pergunta com he, she e it. O -s fica nele, e o verbo volta ao puro.' : s === 'did' ? 'Did abre a pergunta no passado, igual pra todo mundo. O verbo depois volta ao puro.' : s === 'do' ? 'Do abre a pergunta. Não tem tradução: só avisa que vem pergunta.' : `${Grande(w)} vem antes de quem faz porque é pergunta.`;
      case 'x': return s.startsWith('does') ? 'Nega com he, she e it. O -s fica no does, e o verbo volta ao puro.' : s.startsWith('did') ? 'Nega no passado, igual pra todo mundo. O verbo depois volta ao puro.' : 'Nega com I, you, we e they. O verbo depois fica puro.';
      case 'k': return 'Aqui repete o verbo sem falar tudo de novo, ou dá força: "de verdade".';
      case 'o': return s === 'has' || s.endsWith("'s") || s === "hasn't" ? 'has + particípio liga o passado com agora. É has porque quem faz é he, she ou it.' : s === 'having' ? 'having + particípio: "tendo feito".' : 'have + particípio liga o passado com agora.';
      case 'om': return /^(will|won't|.*'ll)$/.test(ms) ? 'will have + particípio: até lá, já vai ter acontecido.' : `${mw} have + particípio olha pro passado: ${/^(must)/.test(ms) ? '"deve ter feito"' : /^(may|might)/.test(ms) ? '"pode ter feito"' : /^could/.test(ms) ? '"podia ter feito"' : /^should/.test(ms) ? '"devia ter feito"' : /^can/.test(ms) ? '"não pode ter feito"' : '"teria feito"'}.`;
      case 'hb': return 'had better + verbo puro: "é melhor", um conselho com aviso. Não é passado.';
      case 'oh': return 'had + particípio: aconteceu antes de outra coisa do passado.';
      case 'ub': return 'have been + -ing: começou antes e ainda continua, ou acabou de parar.';
      case 'u': return passou(s) ? 'Junto com o -ing mostra o que estava acontecendo.' : 'Junto com o -ing mostra o que está acontecendo.';
      case 'w': return 'Com o particípio, a frase fala de quem recebe a ação.';
      case 'l': { const base = (s.replace(/n't$/, '').replace(/^ca$/, 'can').replace(/^wo$/, 'will').match(/'(ll|d)$/) ? (s.endsWith("'ll") ? 'will' : 'would') : s === 'cannot' ? 'can' : s.replace(/n't$/, '').replace(/^ca$/, 'can').replace(/^wo$/, 'will')); return MODAL[base] ? Grande(MODAL[base]) : ''; }
      case 'lets': return 'Let\'s é let us: convite pra fazer junto, "vamos".';
      // ---- nomes
      case 'pl': return l.dic === w || /^(pants|scissors|jeans|shorts)$/.test(s) ? (s.endsWith('s') ? `${Grande(w)} só existe no plural em inglês.` : `${Grande(w)} já é mais de um: ${w} are, nunca ${w} is.`) : s.endsWith('s') ? `É mais de um, por isso o -s.${vira}` : `É mais de um, e este não segue a regra:${vira}`;
      case 'pl.q': return l.dic === w ? `${Grande(w)} já é mais de um, por isso ${mw}.` : `Depois de ${mw} é mais de um.${vira}`;
      case 'nn': return `Em inglês quem descreve vem antes: ${w} diz que tipo de ${mw} é.`;
      case 'gen': return "O 's mostra de quem é: primeiro o dono, depois a coisa.";
      case 'eis': return "Aqui o 's é is falado junto.";
      // ---- adjetivos
      case 'adj': return `Vem antes do nome e nunca ganha -s: ${w} ${mw}.`;
      case 'qt': return s === 'much' ? `much vai com o que não se conta de um em um: much ${mw}.` : s === 'many' ? `many vai com o que se conta, no plural: many ${mw}.` : s === 'few' ? `few vai com o que se conta: few ${mw}, "poucos". a few é "alguns".` : s === 'little' ? `little vai com o que não se conta: little ${mw}, "pouco". a little é "um pouco".` : `${Grande(w)} vai com o plural: ${w} ${mw}.`;
      case 'como': return 'Diz como alguém ou alguma coisa está. Não muda pra homem, mulher nem plural.';
      case 'mais': return s === 'more' ? 'more é "mais". Vai antes de coisa (more time) e de adjetivo comprido (more expensive).' : s === 'less' ? 'less é "menos".' : `Compara duas coisas.${vira}`;
      case 'omais': return s === 'most' ? 'most é "o mais". Vai antes de adjetivo comprido: the most expensive.' : s === 'least' ? 'least é "o menos".' : `É o campeão do grupo.${vira} Anda com the.`;
      // ---- artigos e pronomes
      case 'an': return mw && !ehVogal(sons(mw)[0]?.c) ? '' : `an, e não a, porque ${mw || 'a próxima palavra'} começa com som de vogal.${/^h/i.test(mw) ? ' O H dela é mudo.' : ''}`;
      case 'aa': return /^[aeiou]/i.test(mw) && !ehVogal(sons(mw)[0]?.c) ? `a, e não an: ${mw} começa com som de "${sons(mw)[0]?.c === 'w' ? 'u' : 'iu'}", que vale como consoante.` : `a é "um" ou "uma". Vira an só antes de som de vogal.`;
      case 'the': return 'the é "o, a, os, as". Não muda nunca, e aponta pra uma coisa que os dois já sabem qual é.';
      case 'est': return `${Grande(EST[s] ?? w)}.`;
      case 'some': return 'some é uma quantidade sem número: "um pouco de", "alguns".';
      case 'any': return 'any aparece em pergunta e em frase com not.';
      case 'nono': return 'no antes do nome é "nenhum". O verbo fica sem not.';
      case 'cada': return `Depois de ${w} a coisa fica no singular: ${w} ${mw}.`;
      case 'meu': return `Mostra de quem é. Combina com o dono, não com a coisa${/^(his|her)$/.test(s) ? ': his é dele, her é dela' : ', e não muda no plural'}.`;
      case 'dele': return `Fica no lugar do nome: ${w} já quer dizer a coisa e o dono.`;
      case 'ha': return 'there + be é "tem", "há". Com um só, is. Com mais de um, are.';
      case 'it': return 'it aqui não tem tradução. Em inglês toda frase precisa de alguém antes do verbo.';
      case 'su': return l.cl === 'r' && l.formas[1] && l.formas[1] !== l.formas[0] && f === 0 && l.dic !== 'this' && l.dic !== 'that' ? `É quem faz, por isso ${w}, e não ${l.formas[1]}.` : 'É quem faz: vem antes do verbo e não pode faltar.';
      case 'ob': return l.cl === 'r' && f === 1 && l.formas[0] !== l.formas[1] ? `Vem depois de ${mw || 'verbo ou preposição'}, por isso ${w}, e não ${l.formas[0]}.` : 'Vem depois do verbo ou da preposição.';
      case 'self': return 'A ação volta pra quem faz: "si mesmo".';
      case 'rel': return REL[s] ? `Liga com ${mw || 'o que veio antes'}: ${REL[s]}.` : '';
      case 'perg': return /^(s|v)$/.test(ts[k + 1]?.motivo ?? '') && ts[k + 1].lema?.dic !== 'be' ? `Aqui ${w} já é quem faz, então a pergunta não precisa de do nem de did.` : 'Abre a pergunta. Depois dela vem o ajudante (do, is, can) e só então quem faz.';
      case 'not': return 'not nega, e precisa de um ajudante antes dele.';
      case 'to': return 'Este to só marca o verbo: to work é "trabalhar".';
      // ---- preposições
      case 'pp': return 'Muda o sentido do verbo que veio antes.';
      case 'by.ate': return 'by + tempo é o prazo final: "até", no máximo.';
      case 'on.dia': return 'Dia da semana e data pedem on.';
      case 'in.mes': return 'Mês, ano, estação e século pedem in.';
      case 'in.parte': return 'Parte do dia pede in: in the morning. Só night é diferente: at night.';
      case 'in.daqui': return 'in + tempo é "daqui a", ou quanto tempo leva.';
      case 'at.hora': return 'Hora pede at.';
      case 'for.tempo': return 'for + duração conta quanto tempo durou.';
      case 'since': return 'since marca quando começou: "desde".';
      case 'by.meio': return 'by + transporte é o jeito de ir, sem the.';
      case 'by.quem': return 'by mostra quem fez.';
      case 'to.lugar': return 'to mostra pra onde vai.';
      case 'in.lugar': return 'in: dentro de um espaço, como casa, cidade e país.';
      case 'on.lugar': return 'on: encostado em cima, na parede, na tela, e também dentro de ônibus, trem e avião.';
      case 'at.lugar': return 'at: um ponto, o lugar onde a coisa acontece.';
      case 'pv': return '';
      case 'pr': return `Em inglês é ${base} ${w}: essa dupla se aprende junta.`;
      case 'than': return 'than é o "do que" da comparação.';
    }
    return '';
  })();
  return [t.junto ? grupo(t) : '', x ? Grande(x) : ''].filter(Boolean).join(' ');
}
const grupo = (t: Token) => `Andam juntas: ${t.junto![0]} é "${t.junto![1]}".`;
/** I'm é I am dito de uma vez só. */
const colada = (t: Token) => (t.lema?.cl === 'c' && t.lema.dic.includes(' ') ? `${baixa(t)} é ${t.lema.dic.split('/')[t.forma ?? 0] ?? t.lema.dic} dito de uma vez só.` : '');

export function significado(w: string): string {
  const f = foraDoDicionario(w);
  return f ? f.pt : pt1(procurar(w)[0]?.lema);
}

const TEMPO = /^(today|tomorrow|yesterday|tonight|now|sometimes|maybe|soon|then|here|there|usually|finally|suddenly|every day|on (mon|tues|wednes|thurs|fri|satur|sun)day|at night|in the (morning|afternoon|evening)|last (night|week|month|year)|next (week|month|year))$/;
/** Inglês quase não deixa trocar a ordem. Só o "quando" pode ir pra frente ou pro fim. */
export function ordemVale(resp: string[], alvo: string): boolean {
  const a = normalizar(alvo).split(' '), r = normalizar(resp.join(' ')).split(' ');
  if (a.length !== r.length || [...a].sort().join(' ') !== [...r].sort().join(' ') || /\?\s*$/.test(alvo)) return false;
  for (let n = 1; n <= 3 && n < a.length; n++) {
    const ini = a.slice(0, n).join(' '), fim = a.slice(-n).join(' ');
    if (TEMPO.test(ini) && [...a.slice(n), ...a.slice(0, n)].join(' ') === r.join(' ')) return true;
    if (TEMPO.test(fim) && [...a.slice(-n), ...a.slice(0, -n)].join(' ') === r.join(' ')) return true;
  }
  return false;
}

export type Porque = { texto: string; certaPalavra?: string; papel?: Papel };
const AJUDA = /^(do|does|did|don't|doesn't|didn't|is|are|am|was|were|can|could|will|would|should|have|has|had|may|might|must|isn't|aren't|wasn't|weren't|can't|won't)$/;
const ARTIGO = /^(a|an|the)$/;
const FREQ = /^(always|usually|often|sometimes|never|rarely|just|already|ever|also|still|really)$/;

/** Compara o que foi montado com a frase certa e aponta a primeira coisa que mudou o sentido. */
export function porqueMontar(resp: string[], alvo: string): Porque {
  const ts = analisar(alvo), certas = ts.map(baixa), r = resp.map(w => nucleo(w) || w), cn = certas.map(simples), rn = r.map(simples);
  const resta = [...rn], falta: number[] = [], usado: number[] = [];
  cn.forEach((w, i) => { const j = resta.indexOf(w); if (j < 0) falta.push(i); else { resta[j] = '\0'; usado.push(j); } });
  const sobra = resta.map((w, j) => (w === '\0' ? -1 : j)).filter(j => j >= 0);
  for (const i of falta) {
    const l = ts[i].lema;
    if (!l) continue;
    const j = sobra.find(s => procurar(r[s]).some(x => x.lema.i === l.i) || (AJUDA.test(rn[s]) && AJUDA.test(cn[i]) && rn[s].slice(0, 2) === cn[i].slice(0, 2)));
    if (j !== undefined) { const e = explicaForma(ts, i); return { texto: l.cl === 'v' || l.cl === 'n' || l.cl === 'a' ? `${Grande(r[j])} é a mesma palavra em outra forma. ${e}` : `Aqui é ${certas[i]}, não ${r[j]}. ${e}`, certaPalavra: certas[i], papel: ts[i].papel }; }
  }
  if (falta.length && sobra.length) {
    const i = falta[0], j = sobra[0], a = significado(r[j]), b = pt1(ts[i].lema), e = explicaForma(ts, i);
    if (ARTIGO.test(cn[i]) || ts[i].lema?.cl === 'o' || ts[i].lema?.cl === 'r') return { texto: `Aqui é ${certas[i]}, não ${r[j]}. ${e || (b ? `${Grande(certas[i])} é "${b}".` : '')}`.trim(), certaPalavra: certas[i] };
    return { texto: `${Grande(r[j])}${a ? ` é "${a}"` : ' não entra aqui'}. Aqui precisa de ${certas[i]}${b ? `, "${b}"` : ''}.`, certaPalavra: certas[i] };
  }
  if (falta.length) {
    const i = falta[0], b = pt1(ts[i].lema), e = explicaForma(ts, i);
    if (ts[i].motivo === 'it' || (ts[i].motivo === 'su' && ts[i].lema?.cl === 'r')) return { texto: `Faltou ${certas[i]}. Em inglês toda frase precisa de alguém antes do verbo.`, certaPalavra: certas[i] };
    return { texto: `Faltou ${certas[i]}${b && !ARTIGO.test(cn[i]) && ts[i].motivo !== 'to' && ts[i].motivo !== 'a' ? `, "${b}"` : ''}. ${e}`.trim(), certaPalavra: certas[i] };
  }
  if (sobra.length) {
    const j = sobra[0], a = significado(r[j]), ant = rn[j - 1] ?? '';
    if (rn[j] === 'to' && /^(can|could|will|would|should|may|might|must|can't|won't|let's)$/.test(ant)) return { texto: `Sobrou to: depois de ${ant} o verbo vem puro.` };
    if (rn[j] === 'the') return { texto: 'Sobrou the. Quando fala de tudo, em geral, o inglês não põe the.' };
    return { texto: `Sobrou ${r[j]}${a ? `, "${a}"` : ''}.` };
  }
  // só a ordem mudou
  const k = cn.findIndex((w, i) => w !== rn[i]), aqui = ts[k];
  const adj = ts.findIndex((t, i) => t.motivo === 'adj' && t.manda !== undefined && rn.indexOf(cn[i]) > rn.indexOf(cn[t.manda]));
  if (adj >= 0) return { texto: `As palavras estão certas. O adjetivo vem antes: ${certas[adj]} ${certas[ts[adj].manda!]}.` };
  if (/\?\s*$/.test(alvo)) { const a = cn.findIndex(w => AJUDA.test(w)); if (a >= 0 && certas[a + 1]) return { texto: `As palavras estão certas. Na pergunta o ajudante vem antes de quem faz: ${Grande(certas.slice(0, a + 2).join(' '))}...` }; }
  const fr = cn.findIndex(w => FREQ.test(w));
  if (fr > 0 && rn.indexOf(cn[fr]) !== fr) return { texto: `As palavras estão certas. ${Grande(certas[fr])} vem logo depois de ${certas[fr - 1]}.` };
  const gen = ts.findIndex(t => t.motivo === 'gen');
  if (gen >= 0) return { texto: `As palavras estão certas. Primeiro o dono, depois a coisa: ${certas[gen]} ${certas[gen + 1] ?? ''}.` };
  return { texto: `As palavras estão certas, mas em inglês a ordem é fixa: quem faz, ação, e o resto.${aqui && k > 0 ? ` Depois de ${certas[k - 1]} vem ${certas[k]}.` : ''}` };
}

/** Palavras que soam iguais ou quase, e o que cada uma quer dizer. */
export const IGUAIS: string[][] = [
  ['their', 'deles'], ['there', 'lá'], ["they're", 'they are'], ['to', 'pra'], ['too', 'também'], ['two', 'dois'], ['your', 'seu'], ["you're", 'you are'], ['its', 'dele (de coisa)'], ["it's", 'it is'], ['here', 'aqui'], ['hear', 'ouvir'], ['right', 'certo'], ['write', 'escrever'], ['know', 'saber'], ['no', 'não'],
  ['buy', 'comprar'], ['by', 'por'], ['bye', 'tchau'], ['meet', 'conhecer'], ['meat', 'carne'], ['see', 'ver'], ['sea', 'mar'], ['son', 'filho'], ['sun', 'sol'], ['week', 'semana'], ['weak', 'fraco'], ['wear', 'usar'], ['where', 'onde'], ['eight', 'oito'], ['ate', 'comeu'], ['one', 'um'], ['won', 'ganhou'],
  ['for', 'pra'], ['four', 'quatro'], ['hour', 'hora'], ['our', 'nosso'], ['whole', 'inteiro'], ['hole', 'buraco'], ['pair', 'par'], ['pear', 'pera'], ['piece', 'pedaço'], ['peace', 'paz'], ['whose', 'de quem'], ["who's", 'who is'], ['new', 'novo'], ['knew', 'sabia'], ['road', 'estrada'], ['rode', 'andou de'], ['threw', 'jogou'], ['through', 'através'], ['than', 'do que'], ['then', 'então'], ['were', 'eram'], ["we're", 'we are'], ['read', 'leu'], ['red', 'vermelho'], ['blue', 'azul'], ['blew', 'soprou'], ['wait', 'esperar'], ['weight', 'peso'],
];
export const somDe = (w: string) => sons(w).map(l => l.c).join('');
/** Escreveu diferente do que ouviu: explica o som que enganou. */
export function porqueOuvir(dito: string, certo: string): string {
  const c = certo.split(/\s+/).map(nucleo).filter(Boolean), d = dito.trim().split(/\s+/).map(nucleo).filter(Boolean), cs = c.map(simples), ds = d.map(simples);
  // alinha as duas frases: a primeira palavra certa que não apareceu
  let i = 0, j = 0;
  while (i < cs.length && j < ds.length && cs[i] === ds[j]) { i++; j++; }
  if (i >= cs.length) return ds.length > cs.length ? `Sobrou ${d[cs.length]}. A frase acaba em ${c[c.length - 1]}.` : '';
  const w = c[i], x = d[j], lw = cs[i], lx = ds[j] ?? '';
  const pulou = !x || (cs[i + 1] !== undefined && cs[i + 1] === lx) || ds.length < cs.length && !cs.slice(i).includes(lx) === false;
  if (pulou) return /^(a|an|the|to|of|and|at|in|on|for|is|are|do|does|did|it|have|has)$/.test(lw) ? `Faltou ${w}. Na fala rápida essa palavra quase some, porque a força vai pras outras.` : `Faltou uma palavra perto de ${w}. Escute devagar.`;
  const a = IGUAIS.find(p => p[0] === lw), b = IGUAIS.find(p => p[0] === lx);
  if (a && b && (somDe(lw) === somDe(lx) || /^(than|then|were|we're)$/.test(lw))) return `Soam quase iguais, e a frase é que decide: ${w} é "${a[1]}", ${x} é "${b[1]}".`;
  const mesmo = procurar(w).find(p => procurar(x).some(q => q.lema.i === p.lema.i));
  if (mesmo && lw !== lx) {
    if (lw.startsWith(lx) && /(ed|d)$/.test(lw)) return `Faltou o -ed do passado. No som ele é só um ${/[pkfsx]$|sh$|ch$/.test(lx) ? 'T' : 'D'} curtinho no fim: "${soa(w)}".`;
    if (lw.startsWith(lx) && /s$/.test(lw)) return `Faltou o -s do fim, que é bem fraquinho: "${soa(w)}".`;
    if (lx.startsWith(lw)) return `O fim é ${w}, sem nada a mais: "${soa(w)}".`;
    return `É ${w}, "${pt1(mesmo.lema)}", e soa "${soa(w)}".`;
  }
  const dif = procurar(x).length ? diferenca(w, x) : undefined;
  if (dif && somDe(lw) !== somDe(lx)) return `É ${w}, e soa "${soa(w)}". ${dif}`;
  if (somDe(lw) && somDe(lw) === somDe(lx)) return `O som é o mesmo, mas aqui se escreve ${w}.`;
  return `Aqui se escreve ${w}, e soa "${soa(w)}".`;
}
