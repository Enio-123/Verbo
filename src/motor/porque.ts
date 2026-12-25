// Por que errei: transforma cada erro numa frase curta em português que explica o motivo.
import type { Papel } from '../metodo/tipos';
import { analisar, foraDoDicionario, lema, nucleo, procurar, simples, type Lema, type Token } from './lexico';
import { letras, soa } from './som';
import { comAcento, normalizar } from './texto';

export const PAPEL: Record<Papel, { nome: string; caso: string }> = {
  q: { nome: 'quem faz', caso: 'nominativo' },
  r: { nome: 'quem recebe', caso: 'acusativo' },
  o: { nome: 'onde, sobre o quê', caso: 'prepositivo' },
  g: { nome: 'de quem, de quê', caso: 'genitivo' },
  d: { nome: 'pra quem', caso: 'dativo' },
  c: { nome: 'com quem, com quê', caso: 'instrumental' },
};
const GLOSA = [...Object.values(PAPEL), { nome: 'a areia, ação que corre', caso: 'imperfectivo' }, { nome: 'a pedra, ação que acabou', caso: 'perfectivo' }];
/** O nome que a gramática usa vem junto do nome que o app usa: "genitivo (de quem, de quê)". Só na primeira vez. */
export const glosarCasos = (s: string) => GLOSA.reduce((x, { nome, caso }) => x.replace(new RegExp(`\\b${caso}\\b`, 'i'), (m, i: number) => {
  const antes = x.slice(0, i);
  return antes.split('(').length > antes.split(')').length ? `${m}, "${nome}"` : `${m} (${nome})`;
}), s);
export const ORDEM_PAPEL: Papel[] = ['q', 'g', 'd', 'r', 'c', 'o']; // ordem das formas no dicionário
const PESSOA = ['', 'eu (я)', 'você (ты)', 'ele ou ela (он, она`)', 'nós (мы)', 'vocês, o senhor (вы)', 'eles (они`)'];

const A = (s: string) => comAcento(s);
const limpa = (w: string) => nucleo(w).replace(/\u0301/g, '`');
/** A primeira palavra da frase volta para minúscula, a não ser que seja nome próprio. */
const baixa = (t: Token, i: number) => { const w = limpa(t.w); return i === 0 && t.lema && t.lema.dic[0] === t.lema.dic[0].toLowerCase() ? w[0].toLowerCase() + w.slice(1) : w; };

// O que cada preposição quer dizer com cada final.
const PREP: Record<string, string> = {
  'в:o': 'в com esse final é onde está: dentro de.', 'в:r': 'в com esse final é pra onde vai, ou quando.', 'на:o': 'на com esse final é onde está: em cima, em.', 'на:r': 'на com esse final é pra onde vai.',
  'о:o': 'о (sobre) pede sempre esse final.', 'при:o': 'при (na presença de) pede esse final.', 'по:d': 'по (por, pelo) pede esse final.', 'к:d': 'к (até perto de) pede sempre esse final.', 'благодаря:d': 'благодаря` (graças a) pede esse final.',
  'с:c': 'с com esse final é "junto com".', 'с:g': 'с com esse final é "de cima de" ou "desde".', 'за:c': 'за com esse final é "atrás de" ou "ir buscar".', 'за:r': 'за com esse final é "por" ou "pra trás de".', 'под:c': 'под com esse final é onde está: embaixo.', 'под:r': 'под com esse final é pra onde vai: pra baixo.',
  'над:c': 'над (acima de) pede esse final.', 'перед:c': 'пе`ред (na frente de, antes de) pede esse final.', 'между:c': 'ме`жду (entre) pede esse final.', 'через:r': 'че`рез (através de, daqui a) pede esse final.', 'про:r': 'про (sobre) pede esse final.',
};
const PREP_G = 'из у без для до от после около против кроме среди вместо ради из-за из-под вокруг мимо напротив возле'.split(' ');

/** Por que esta palavra está nesta forma, nesta frase. */
export function explicaForma(ts: Token[], k: number): string {
  const t = ts[k], l = t.lema;
  if (!l) return '';
  const w = A(limpa(t.w)), dic = A(l.dic), manda = t.manda !== undefined ? ts[t.manda] : undefined, mw = manda ? A(limpa(manda.w)) : '';
  const mudou = simples(w) !== simples(l.dic);
  const vira = mudou && l.cl !== 'v' ? ` ${dic} vira ${w}.` : '';
  const f = t.forma ?? -1;
  if (l.cl === 'v') {
    if (f === 0) return manda ? `Fica no infinitivo porque vem depois de ${mw}.` : 'Está no infinitivo, o nome do verbo.';
    if (f >= 1 && f <= 6) return `${l.aspecto === 'p' ? 'É ação que vai terminar, por isso vale como futuro' : 'É agora ou de costume'}. O final é o de ${A(PESSOA[f])}.`;
    if (f >= 7 && f <= 10) return `Passado: -л. ${['Quem fez é homem ou palavra masculina, então para no -л.', 'Quem fez é mulher ou palavra feminina, então ganha -а.', 'O sujeito é neutro, então ganha -о.', 'Foi mais de um, ou é вы, então ganha -и.'][f - 7]}`;
    if (f === 11) return 'É ordem ou pedido pra uma pessoa que você chama de ты.';
    if (f === 12) return 'É ordem ou pedido pra várias pessoas, ou com respeito: ganha -те.';
    if (f === 30) return 'É "fazendo": outra ação da mesma pessoa, ao mesmo tempo ou logo antes.';
    if (f >= 31 && f <= 34) return 'O verbo virou adjetivo: "que faz", "que fez" ou "feito".';
    if (f === 35) return 'É "foi feito": o resultado da ação.';
    return '';
  }
  switch (t.motivo) {
    case 'S': return mudou && f >= 6 ? `É quem faz a ação, e aqui é mais de um.${vira}` : `É quem faz a ação${mw ? ` de ${mw}` : ''}, por isso fica na forma de dicionário.`;
    case 'O': return mudou ? `Recebe a ação${mw ? ` de ${mw}` : ''}.${vira}` : `Recebe a ação${mw ? ` de ${mw}` : ''}, mas não muda: ${l.genero === 'm' ? 'coisa masculina fica igual, só gente e bicho mudam.' : l.genero === 'n' ? 'palavra neutra fica igual.' : 'esse tipo de palavra fica igual.'}`;
    case 'P': {
      const p = manda ? simples(manda.w).replace(/^со$/, 'с').replace(/^(во)$/, 'в').replace(/^ко$/, 'к').replace(/^обо?$/, 'о') : '';
      const s = PREP[`${p}:${t.papel}`] ?? (PREP_G.includes(p) && t.papel === 'g' ? `${mw} pede sempre esse final.` : p ? `Vem depois de ${mw}, que pede esse final.` : '');
      return A(s) + vira;
    }
    case 'N': return `É o que falta. Com нет, не` + '\u0301' + ` было e parecidos, quem falta ganha esse final.${vira}`;
    case 'Q': return `Vem depois de quantidade${mw ? ` (${mw})` : ''}, e por isso muda.${vira}`;
    case 'G': return `Mostra de quem ou de quê, sem precisar de "de".${vira}`;
    case 'D': return `É pra quem vai a ação.${vira}`;
    case 'E': return `Em russo quem sente não faz a ação: é "pra mim", "pra ele".${vira}`;
    case 'I': return `É com o quê se faz, sem precisar de "com".${vira}`;
    case 'B': return `É o que a pessoa ou a coisa é, foi ou vai virar.${mudou ? vira : ' Fica na forma de dicionário.'}`;
    case 'A': return `${l.cl === 'a' || l.cl === 'r' ? 'Copia o final de' : 'Combina com'} ${mw || 'a palavra ao lado'}.${vira}`;
    case 'T': return `Conta quando.${vira}`;
    case 'M': return `A ação foi negada com не, e quem receberia pode ganhar este final.${vira}`;
    case 'R': return `${mw || 'Este verbo'} pede sempre esse final.${vira}`;
    case 'C': return `É a comparação: "do que", sem precisar de чем.${vira}`;
    case 'J': return 'Está na forma de dicionário.';
  }
  if (l.cl === 'o' || l.cl === 'd') return 'Esta palavra não muda nunca.';
  return mudou ? `É outra forma de ${dic}.` : 'Está na forma de dicionário.';
}

const pt1 = (l?: Lema) => (l ? l.pt.split(/[;(]/)[0].trim() : '');
export function significado(w: string): string {
  const f = foraDoDicionario(w);
  return f ? f.pt : pt1(procurar(w)[0]?.lema);
}
const PREPOS = new Set(['в', 'во', 'на', 'с', 'со', 'к', 'ко', 'по', 'о', 'об', 'обо', 'у', 'из', 'от', 'до', 'для', 'без', 'за', 'под', 'над', 'при', 'про', 'через', 'перед', 'между', 'после', 'около', 'не', 'ни', 'из-за', 'против', 'кроме', 'вместо', 'ради', 'мимо']);
const LIGA = new Set(['и', 'а', 'но', 'или', 'что', 'чтобы', 'если', 'когда', 'потому', 'хотя', 'как', 'который', 'где', 'куда', 'пока', 'ли', 'то']);

/** A ordem que a pessoa montou também vale em russo? Só quando nada que anda colado se separou. */
export function ordemVale(resp: string[], alvo: string, ts = analisar(alvo)): boolean {
  const a = ts.map(t => normalizar(t.w)), r = resp.map(normalizar);
  if (a.length !== r.length || [...a].sort().join(' ') !== [...r].sort().join(' ') || new Set(a).size !== a.length || a.length > 7) return false;
  if (/[,:;—-]\s/.test(alvo) || a.some(w => LIGA.has(w)) || /\?\s*$/.test(alvo)) return false;
  const pos = new Map(r.map((w, i) => [w, i]));
  for (let i = 0; i < a.length; i++) {
    const p = pos.get(a[i])!;
    if (PREPOS.has(a[i]) && a[i + 1] !== r[p + 1]) return false;
    const t = ts[i], m = t.manda;
    // adjetivo, possessivo, número e "de quem" continuam grudados na palavra deles
    if (m !== undefined && (t.motivo === 'A' || t.motivo === 'G' || t.motivo === 'Q') && pos.get(a[m])! - p !== m - i) return false;
  }
  return true;
}

export type Porque = { texto: string; certaPalavra?: string; papel?: Papel };

/** Compara o que foi montado com a frase certa e aponta a primeira coisa que mudou o sentido. */
export function porqueMontar(resp: string[], alvo: string): Porque {
  const ts = analisar(alvo), certas = ts.map(baixa), r = resp.map(limpa);
  const cn = certas.map(normalizar), rn = r.map(normalizar);
  const falta = cn.map((w, i) => (rn.includes(w) ? -1 : i)).filter(i => i >= 0), sobra = rn.map((w, i) => (cn.includes(w) ? -1 : i)).filter(i => i >= 0);
  for (const i of falta) {
    const l = ts[i].lema;
    if (!l) continue;
    const j = sobra.find(s => l.formas.some(f => f && normalizar(f) === rn[s]) || procurar(r[s]).some(x => x.lema.i === l.i));
    if (j !== undefined) return { texto: `${A(r[j])} é a mesma palavra em outra forma. ${explicaForma(ts, i)}`, certaPalavra: A(certas[i]), papel: ts[i].papel };
    const par = l.par && sobra.find(s => procurar(r[s]).some(x => x.lema.cl === 'v' && x.lema.dic === l.par));
    if (l.cl === 'v' && par !== undefined && par !== '') return { texto: l.aspecto === 'p' ? `${A(r[par])} mostra a ação correndo ou repetida. Aqui ela terminou: ${A(certas[i])}.` : `${A(r[par])} mostra a ação terminada. Aqui ela corre ou se repete: ${A(certas[i])}.`, certaPalavra: A(certas[i]) };
  }
  if (falta.length && sobra.length) {
    const a = significado(r[sobra[0]]), b = pt1(ts[falta[0]].lema);
    return { texto: `${A(r[sobra[0]])}${a ? ` é "${a}"` : ' não entra aqui'}. Aqui precisa de ${A(certas[falta[0]])}${b ? `, "${b}"` : ''}.`, certaPalavra: A(certas[falta[0]]) };
  }
  if (falta.length) { const b = pt1(ts[falta[0]].lema); return { texto: `Faltou ${A(certas[falta[0]])}${b ? `, "${b}"` : ''}.`, certaPalavra: A(certas[falta[0]]) }; }
  if (sobra.length) { const a = significado(r[sobra[0]]); return { texto: `Sobrou ${A(r[sobra[0]])}${a ? `, "${a}"` : ''}.` }; }
  // só a ordem mudou
  for (let i = 0; i < cn.length; i++) if (PREPOS.has(cn[i]) && cn[i + 1] && rn[rn.indexOf(cn[i]) + 1] !== cn[i + 1]) return { texto: `As palavras estão certas, mas ${A(certas[i])} fica colado em ${A(certas[i + 1])}.` };
  return { texto: 'As palavras estão certas. A ordem é que separou coisas que andam juntas.' };
}

/** Tradução palavra por palavra, para quando a frase em português saiu errada. */
export function palavraPorPalavra(ru: string, max = 6): string {
  return analisar(ru).filter(t => t.lema && t.lema.pt).slice(0, max).map(t => `${A(limpa(t.w))}: ${pt1(t.lema)}`).join('; ') + '.';
}

const PAR_VOZ: Record<string, string> = { б: 'п', в: 'ф', г: 'к', д: 'т', ж: 'ш', з: 'с' };
/** Escreveu diferente do que ouviu: explica o som que enganou. */
export function porqueOuvir(dito: string, certo: string): string {
  const c = analisar(certo).map(baixa).filter(Boolean), d = dito.trim().split(/\s+/).map(w => w.replace(/[^а-яёА-ЯЁ-]/g, ''));
  if (d.length < c.length) { const i = c.findIndex((w, k) => normalizar(d[k] ?? '') !== normalizar(w)); return `Faltou uma palavra perto de ${A(c[i < 0 ? c.length - 1 : i])}. Escute devagar.`; }
  const i = c.findIndex((w, k) => normalizar(d[k] ?? '') !== normalizar(w));
  if (i < 0) return '';
  const alvo = letras(c[i]), t = [...(d[i] ?? '').toLowerCase()], w = alvo.map(l => l.c).join(''), dica = `${A(c[i])} soa "${soa(c[i])}".`;
  if (/(тся|ться)$/.test(w) && /ца$/.test(t.join(''))) return `-тся e -ться soam "tsa", mas se escrevem assim. ${dica}`;
  if (/[ое]го$/.test(w) && /[ое]во$/.test(t.join(''))) return `No final -ого e -его o Г soa "v". ${dica}`;
  if (/сч|зч/.test(w) && t.includes('щ')) return `СЧ soa igual a Щ. ${dica}`;
  for (let k = 0, j = 0; k < alvo.length; k++, j++) {
    const a = alvo[k], b = t[j];
    if (a.c === b || (a.c === 'ё' && b === 'е')) continue;
    const fim = k === alvo.length - 1 || (k === alvo.length - 2 && alvo[k + 1].c === 'ь');
    if (a.c === 'ь' || a.c === 'ъ') return `Faltou o ${a.c.toUpperCase()}. Ele não tem som: só ${a.c === 'ь' ? 'amolece a letra de antes' : 'separa os dois pedaços'}. ${dica}`;
    if (a.c === 'о' && b === 'а' && !a.forte) return `O О sem força soa "a", mas se escreve О. ${dica}`;
    if ((a.c === 'е' || a.c === 'я') && b === 'и' && !a.forte) return `${a.c.toUpperCase()} sem força soa quase "i", mas se escreve ${a.c.toUpperCase()}. ${dica}`;
    if (PAR_VOZ[a.c] === b) return fim ? `No fim da palavra ${a.c.toUpperCase()} soa como ${b.toUpperCase()}. A escrita não muda. ${dica}` : `${a.c.toUpperCase()} perde a voz perto de ${alvo[k + 1]?.c.toUpperCase() ?? 'outra letra'} e soa como ${b.toUpperCase()}. ${dica}`;
    if (PAR_VOZ[b] === a.c) return `${a.c.toUpperCase()} ganha voz perto da letra seguinte e soa como ${b.toUpperCase()}. ${dica}`;
    if (a.c === 'ы' && b === 'и') return `É Ы: a língua recua e o som fica mais fundo que И. ${dica}`;
    if (a.c === 'и' && b === 'ы') return `É И: a língua vai pra frente e o som fica fino. ${dica}`;
    if ((a.c === 'ш' && b === 'щ') || (a.c === 'щ' && b === 'ш')) return `Ш é duro, como em "chuva". Щ é mais longo e mole. ${dica}`;
    if (a.c === 'й' && b === 'и') return `É Й, bem curtinho, como o "i" de "pai". ${dica}`;
    if ((a.c === 'э' && b === 'е') || (a.c === 'е' && b === 'э')) return `Э é "é" puro. Е tem um "i" antes: "ié". ${dica}`;
    if (k > 0 && alvo[k - 1].c === a.c) return `Tem letra dobrada: ${a.c}${a.c}. ${dica}`;
    return `Confira a letra ${a.c.toUpperCase()}. ${dica}`;
  }
  return dica;
}

/** Marcou o significado errado: diz o que a opção marcada quer dizer de verdade. */
export const porqueEscolha = (ru: string, pt: string) => `"${pt}" é ${A(ru)}.`;
export { lema };
