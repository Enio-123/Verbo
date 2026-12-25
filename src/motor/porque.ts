// Por que errei: transforma cada erro numa frase curta em português que explica o motivo.
import type { Papel } from '../metodo/tipos';
import * as en from '../ingles/porque';
import { ingles } from '../lingua';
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
  s: { nome: 'he, she ou it faz', caso: 'ganha -s' },
  v: { nome: 'já passou', caso: 'passado' },
  i: { nome: 'acontecendo', caso: '-ing' },
  m: { nome: 'mais de um', caso: 'plural' },
  k: { nome: 'compara', caso: '-er e -est' },
};
export const ORDEM_PAPEL: Papel[] = ['q', 'g', 'd', 'r', 'c', 'o']; // ordem das formas no dicionário
const GLOSA = [...ORDEM_PAPEL.map(p => PAPEL[p]), { nome: 'a areia, ação que corre', caso: 'imperfectivo' }, { nome: 'a pedra, ação que acabou', caso: 'perfectivo' }];
/** O nome que a gramática usa vem junto do nome que o app usa: "genitivo (de quem, de quê)". Só na primeira vez. */
export const glosarCasos = (s: string) => GLOSA.reduce((x, { nome, caso }) => x.replace(new RegExp(`\\b${caso}\\b`, 'i'), (m, i: number) => {
  const antes = x.slice(0, i);
  return antes.split('(').length > antes.split(')').length ? `${m}, "${nome}"` : `${m} (${nome})`;
}), s);
const PESSOA = ['', 'eu (я)', 'você (ты)', 'ele ou ela (он, она`)', 'nós (мы)', 'vocês, o senhor (вы)', 'eles (они`)'];

const A = (s: string) => comAcento(s);
const limpa = (w: string) => nucleo(w).replace(/\u0301/g, '`');
/** A primeira palavra da frase volta para minúscula, a não ser que seja nome próprio. */
// No meio da explicação a palavra aparece como no dicionário: só nome próprio fica com maiúscula.
const baixa = (t: Token, i: number) => { const w = limpa(t.w), nome = t.lema && t.lema.dic[0] !== t.lema.dic[0].toLowerCase(); return nome || (!t.lema && i > 0) ? w : w.toLowerCase(); };

// O que cada preposição quer dizer com cada final.
const PREP: Record<string, string> = {
  'в:o': 'в com esse final diz onde está (dentro de algum lugar) ou em que mês é.', 'в:r': 'в com esse final diz pra onde vai, ou quando acontece.', 'на:o': 'на com esse final diz onde está: em cima de algo, na rua, no trabalho.', 'на:r': 'на com esse final diz pra onde vai.',
  'о:o': 'о (sobre) pede sempre esse final.', 'при:o': 'при (na presença de) pede esse final.', 'по:d': 'по (por, pelo) pede esse final.', 'к:d': 'к (pra perto de, em direção a) pede sempre esse final.', 'благодаря:d': 'благодаря` (graças a) pede esse final.',
  'с:c': 'с com esse final é "com", "junto com".', 'с:g': 'с com esse final é "de cima de" ou "desde".', 'за:c': 'за com esse final é "atrás de" ou "ir buscar".', 'за:r': 'за com esse final é "por" ou "pra trás de".', 'под:c': 'под com esse final diz onde está: embaixo.', 'под:r': 'под com esse final diz pra onde vai: pra baixo.',
  'над:c': 'над (acima de) pede esse final.', 'перед:c': 'пе`ред (na frente de, antes de) pede esse final.', 'между:c': 'ме`жду (entre) pede esse final.', 'через:r': 'че`рез (através de, daqui a) pede esse final.', 'про:r': 'про (sobre) pede esse final.',
};
const PREP_G = 'из у без для до от после около против кроме среди вместо ради из-за из-под вокруг мимо напротив возле'.split(' ');
const preposicao = (t?: Token) => (t ? simples(limpa(t.w)).replace(/^со$/, 'с').replace(/^во$/, 'в').replace(/^ко$/, 'к').replace(/^обо?$/, 'о') : '');

const NUMERO = new Set('ноль два три четыре пять шесть семь восемь девять десять одиннадцать двенадцать тринадцать четырнадцать пятнадцать шестнадцать семнадцать восемнадцать девятнадцать двадцать тридцать сорок пятьдесят шестьдесят семьдесят восемьдесят девяносто сто двести триста четыреста пятьсот шестьсот семьсот восемьсот девятьсот сколько несколько'.split(' '));
/** Número ou palavra de quantidade, na forma de dicionário. */
export const ehNumero = (dic: string) => NUMERO.has(simples(dic)) || /^(оба|обе|полтора|тысяча|миллион|двое|трое|четверо|много|мало)$/.test(simples(dic));
const PRECISA = /^(можно|нужно|надо|нельзя|нужен|нужна|нужны|нужное)$/;
const DEVE = /^(должен|должна|должны|должно|рад|рада|рады|готов|готова|готовы)$/;
const PEDIDO = /^(мне|нам|можно|пожалуйста|дай|дайте|нужно|надо)$/;
const DE_QUEM: Record<string, string> = { его: 'dele', ее: 'dela', их: 'deles ou delas' };
/** Sem saber quem manda na palavra, o final sozinho já diz o papel dela. */
const PELO_FINAL: Partial<Record<Papel, string>> = { g: 'Mostra de quem, de quê, ou o que falta.', d: 'É pra quem.', r: 'É quem recebe a ação.', c: 'É com quem, ou com o quê.', o: 'É onde está, ou sobre o que se fala.' };
const BLOCO = ['masculina', 'feminina', 'neutra'];
/** De quem o adjetivo está falando: a palavra mais próxima, na forma de dicionário, com o mesmo gênero e número. */
function deQuemFala(ts: Token[], k: number, bloco: number): Token | undefined {
  // кото`рый fala de quem veio antes dele, em qualquer final
  const relativo = simples(ts[k].lema!.dic) === 'который';
  const serve = (t: Token) => {
    const l = t.lema, f = t.forma ?? 0;
    if (!l || (t.papel !== 'q' && !l.naoMuda && !relativo)) return simples(limpa(t.w)) === 'спасибо' && bloco === 2;
    if (l.cl === 'n') return f >= 6 ? bloco === 3 : bloco === 'mfn'.indexOf(l.genero ?? 'm');
    return l.cl === 'r' && ({ он: 0, она: 1, оно: 2, это: 2, они: 3, мы: 3, вы: 3 } as Record<string, number>)[simples(l.dic)] === bloco;
  };
  return ts.map((t, i) => ({ t, i, d: Math.abs(i - k) })).filter(x => x.d && (!relativo || x.i < k) && serve(x.t)).sort((a, b) => a.d - b.d)[0]?.t;
}

/** «Как вас зову`т, до`ктор?», «Ма`ша, иди` сюда`!»: a pessoa com quem se fala, separada por vírgula. */
function ehChamado(ts: Token[], k: number): boolean {
  if (!ts[k].lema?.vivo) return false;
  const solto = (k === 0 || /,$/.test(ts[k - 1].w) || /[.!?]$/.test(ts[k - 1].w)) && /[,.!?»]+$/.test(ts[k].w);
  return solto && ts.some((t, i) => i !== k && (/^(ты|вы|тебя|тебе|вас|вам|привет|пока|спасибо|пожалуйста|свидания|добрый|доброе|давай|давайте)$/.test(simples(limpa(t.w))) || (t.lema?.cl === 'v' && [2, 5, 11, 12].includes(t.forma ?? -1))));
}

/** Por que esta palavra está nesta forma, nesta frase. */
export function explicaForma(ts: Token[], k: number): string {
  if (ingles()) return en.explicaForma(ts, k);
  const t = ts[k], l = t.lema;
  if (!l) return '';
  const w = A(limpa(t.w)), s = simples(limpa(t.w)), dic = A(l.dic), base = simples(l.dic), f = t.forma ?? -1, mudou = s !== base;
  const manda = t.manda !== undefined && t.manda !== k ? ts[t.manda] : undefined, mw = manda ? A(baixa(manda, t.manda!)) : '', verbo = !!manda && (manda.lema && simples(mw) !== 'сложа' ? manda.lema.cl === 'v' : /(л|ла|ло|ли|ть|ться|лся|лась|ет|ит|ут|ют|ат|ят|ешь|ишь|йте?|ите|сложа)$/.test(simples(mw)));
  const vira = mudou && l.cl !== 'v' ? ` ${dic} vira ${A(baixa(t, k))}.` : '';
  if (l.cl === 'v') return explicaVerbo(ts, k);
  if (s === 'норм') return `É ${A('норма`льно')} encurtado, do jeito que se fala e se escreve em mensagem.`;
  if (s === 'ничего') return /[,.!]$/.test(t.w) && !ts.some(x => simples(limpa(x.w)) === 'не') ? 'Sozinha, quer dizer "não faz mal", "tudo bem". Assim não muda.' : `Quer dizer "nada". A forma de dicionário é ${A('ничто`')}, que quase ninguém fala sozinha.`;
  if (base === 'наличный' && t.papel === 'c') return `É "com dinheiro vivo": ${A('деньга`ми')}, "com dinheiro", fica escondido. наличный vira ${w}.`.replace('наличный', dic);
  if (base === 'друг') {
    const outro = ts.findIndex((x, i) => i !== k && Math.abs(i - k) <= 2 && x.lema?.dic === l.dic && !/[.,!?]$/.test(ts[Math.min(i, k)].w));
    if (outro > k) return `${A('друг дру`га')} é "um ao outro": este primeiro nunca muda.`;
    if (outro >= 0) return `${A('друг дру`га')} é "um ao outro": o primeiro fica parado e só este segundo muda.${vira}`;
  }
  if (NUMERO.has(base) && t.motivo === 'P' && manda && t.papel !== 'q') return `Diz quantos, depois de ${mw}.${vira || ` ${A(baixa(t, k))} fica igual.`}`;
  if (NUMERO.has(base)) return base === 'сколько' ? 'Pergunta a quantidade, e aqui fica na forma de dicionário.' : mudou ? `A quantidade também muda de final.${vira}` : 'Diz quantos, e aqui fica na forma de dicionário.';
  if (DE_QUEM[s] && ts[k + 1] && (!t.motivo || t.motivo === 'G') && (ts[k + 1].lema?.cl === 'n' || ts[k + 1].lema?.cl === 'a')) return `Diz de quem é: ${DE_QUEM[s]}. Não muda nunca.`;
  if (l.cl === 'a' && f >= 24) return explicaCurto(ts, k, vira);
  const plural = l.cl === 'n' ? f >= 6 : l.cl === 'a' ? f >= 18 : false, bloco = l.cl === 'a' && f >= 0 ? Math.floor(f / 6) : 0;
  const igual = l.genero === 'm' ? 'coisa masculina fica igual, só gente e bicho mudam.' : l.genero === 'n' ? 'palavra neutra fica igual.' : 'esse tipo de palavra fica igual.';
  // adjetivo: de quem ele copia
  const copia = () => {
    if (base === 'ванный') return `É ${A('ва`нная ко`мната')}, "cômodo de banho": ${A('ко`мната')} quase nunca se fala, mas continua mandando no final.`;
    const d = deQuemFala(ts, k, bloco);
    if (d) return `Combina com ${d.papel === 'q' ? A(baixa(d, ts.indexOf(d))) : A(d.lema!.dic)}${plural ? ', que é mais de um' : `, palavra ${BLOCO[bloco]}`}.${vira}`;
    return plural ? `Aqui fala de mais de um.${vira}` : `${['Aqui fala de homem ou de palavra masculina.', 'Aqui fala de mulher ou de palavra feminina.', 'Aqui fala de "isso", ou de palavra neutra.'][bloco]}${vira}`;
  };
  const comPreposicao = (p: Token) => {
    const x = preposicao(p), pw = A(baixa(p, ts.indexOf(p)));
    if ((x === 'в' || x === 'на') && f % 6 === 2) return `${pw} aqui diz onde está. Algumas palavras curtas fazem isso com -у${'\u0301'} no fim.${vira}`;
    const e = PREP[`${x}:${t.papel}`] ?? (PREP_G.includes(x) && t.papel === 'g' ? `${pw} pede sempre esse final.` : `Vem depois de ${pw}, que pede esse final.`);
    return A(e) + (vira || (t.papel === 'r' && (l.cl === 'n' || l.cl === 'a') ? ` ${A(baixa(t, k))} fica igual.` : ''));
  };
  const semMotivo = () => {
    // preposição: não muda, mas é ela que muda a palavra seguinte
    const j = l.cl === 'o' ? ts.findIndex(x => x.motivo === 'P' && x.manda === k && x.lema && x.lema.cl !== 'a' && x.papel && x.papel !== 'q') : -1;
    if (j > 0) {
      const x = ts[j], dela = A(baixa(x, j));
      return simples(limpa(x.w)) === simples(x.lema!.dic) ? `Não muda, mas manda: pede o final de "${PAPEL[x.papel as Papel].nome}", que em ${dela} é igual ao do dicionário.` : `Não muda, mas manda: é por causa dela que ${A(x.lema!.dic)} virou ${dela}.`;
    }
    if (l.cl === 'o' || l.cl === 'd' || l.naoMuda) return 'Esta palavra não muda nunca.';
    if (!mudou) return pedida(ts, k) ? `É o que alguém pede, mas não muda: ${igual}` : 'Está na forma de dicionário.';
    const antes = ts.slice(0, k).reverse().find(x => x.lema?.cl !== 'a');
    if (antes && t.papel && t.papel !== 'q' && (PREP[`${preposicao(antes)}:${t.papel}`] || PREP_G.includes(preposicao(antes)))) return comPreposicao(antes);
    if (l.cl === 'a') return f % 6 === 0 ? copia() : `Copia o final da palavra dele.${vira}`;
    if (s === 'гости' && k && preposicao(ts[k - 1]) === 'в') return `${A('в го`сти')} é jeito fixo de dizer "fazer visita, ir pra casa de alguém".${vira}`;
    if (l.cl === 'n' && f === 6) return `É mais de um.${vira}`;
    return `${(t.papel && PELO_FINAL[t.papel]) ?? 'É outra forma da mesma palavra.'}${vira}`;
  };
  if (t.papel === 'q' && l.cl === 'n' && !plural && !mudou) {
    if (manda && simples(manda.lema?.dic ?? '') === 'звать') return `É o nome. Depois de ${mw} ele fica na forma de dicionário.`;
    if (ehChamado(ts, k)) return 'É com quem se fala, e nome de quem é chamado fica na forma de dicionário.';
  }
  switch (t.motivo) {
    case 'S': {
      if (l.cl === 'a' && mudou) return copia();
      if (mudou && !plural) return semMotivo();
      const fim = plural ? `, e aqui é mais de um.${vira}` : ', por isso fica na forma de dicionário.', mb = manda?.lema ? simples(manda.lema.dic) : '';
      if (verbo && /^(по)?нравиться$/.test(mb)) return `É o que agrada${fim}`;
      if (manda && simples(limpa(manda.w)) === 'есть') return `É o que alguém tem, ou o que existe${fim}`;
      if (verbo && manda!.forma === 35) return `É quem ou o que recebeu a ação já feita${fim}`;
      if (mb === 'быть') return `É de quem ou do que se fala${fim}`;
      if (verbo) return `É ${l.cl === 'n' && !l.vivo || /^(что|это|то|все|что-то|что-нибудь|ничто|который)$/.test(base) ? 'o que' : 'quem'} faz a ação de ${mw}${fim}`;
      const p = manda && simples(limpa(manda.w));
      return p && /^нуж/.test(p) ? `É do que se precisa${fim}` : p === 'можно' && l.cl === 'n' ? `É o que alguém pede${fim}` : `É de quem ou do que se fala${fim}`;
    }
    case 'O': {
      if (l.cl === 'a' && bloco > 0 && bloco < 3) return bloco === 1 ? `Fala de palavra feminina que recebe a ação.${vira}` : copia();
      if (verbo) return mudou ? `Recebe a ação de ${mw}.${vira}` : `Recebe a ação de ${mw}, mas não muda: ${igual}`;
      if (!mudou && !ts.some(x => PEDIDO.test(simples(limpa(x.w))))) return semMotivo();
      return mudou ? `É o que alguém pede, quer ou recebe.${vira}` : `É o que alguém pede, quer ou recebe, mas não muda: ${igual}`;
    }
    case 'P': return !manda || t.papel === 'q' ? semMotivo() : l.naoMuda ? `Esta palavra não muda nunca, nem depois de ${mw}.` : comPreposicao(manda);
    case 'N': return `É o que falta. Com нет, не` + '\u0301' + ` было e parecidos, quem falta ganha esse final.${vira}`;
    case 'Q': return `Vem depois de quantidade${mw ? ` (${mw})` : ''}, e por isso muda.${vira}`;
    case 'G': if (k && /^(приятного|спокойной|удачного|хорошего|доброго|счастливого|удачной|хорошей|счастливой|приятной|всего)$/.test(simples(limpa(ts[k - 1].w))) && (!manda || manda.papel !== 'q')) return `É um desejo: no fundo é "eu desejo", e ${A('жела`ть')} pede esse final.${vira}`;
      return `Mostra de quem ou de quê, sem precisar de "de".${vira}`;
    case 'D': if (!manda) return `É pra quem vai isso, mesmo sem o verbo aparecer.${vira}`;
      return /^(по)?нравиться$/.test(simples(manda?.lema?.dic ?? '')) ? `Em russo quem gosta não faz a ação: é "agrada pra mim", "agrada pra ela".${vira}` : `É pra quem vai a ação.${vira}`;
    case 'E': {
      if (ts.some(x => /^(год|года|лет)$/.test(simples(limpa(x.w)))) && !verbo) return `Idade em russo é "pra mim, vinte anos", por isso esse final.${vira}`;
      if (ts.some(x => PRECISA.test(simples(limpa(x.w))))) return `Quem precisa ou pode ganha esse final: "pra mim é preciso", "pra mim dá".${vira}`;
      if (/^(по)?нравиться$/.test(simples(manda?.lema?.dic ?? ''))) return `Em russo quem gosta não faz a ação: é "agrada pra mim", "agrada pra ela".${vira}`;
      return `Em russo quem sente não faz a ação: é "pra mim", "pra ele".${vira}`;
    }
    case 'I':
      if (l.cl === 'a') return `Diz como alguém é, está ou fica.${vira}`;
      if (manda?.lema?.cl === 'v' && (manda.forma ?? 0) >= 31) return `É quem fez: depois de "feito", "escrito" e parecidos, quem fez ganha esse final.${vira}`;
      return `Diz com o que ou de que jeito se faz a ação, sem precisar de "com".${vira}`;
    case 'B': return l.cl === 'a' ? `Diz como alguém ou alguma coisa é, foi ou ficou.${vira}` : `É o que a pessoa ou a coisa é, foi ou vai virar.${mudou ? vira : ' Fica na forma de dicionário.'}`;
    case 'A': return `${l.cl === 'a' || l.cl === 'r' ? 'Copia o final de' : 'Combina com'} ${mw || 'a palavra ao lado'}.${vira}`;
    case 'T': return `${base === 'раз' ? 'Diz quantas vezes.' : 'Diz quando acontece, ou quanto tempo leva.'}${vira || ` ${A(baixa(t, k))} fica igual.`}`;
    case 'M': return `A ação foi negada com не, e quem receberia pode ganhar este final.${vira}`;
    case 'R': return `${mw || 'Este verbo'} pede sempre esse final.${vira}`;
    case 'C': return `É a comparação: "do que", sem precisar de чем.${vira}`;
    case 'Y': return t.papel === 'q' ? `É o dia do mês. Combina com ${A('число`')}, "dia", que não se fala.${vira}` : `É "no dia tal": a data ganha esse final.${vira}`;
  }
  return semMotivo();
}
/** «Да`йте, пожа`луйста, хлеб и сыр»: a coisa vem depois do pedido, na mesma frase. */
function pedida(ts: Token[], k: number): boolean {
  if (ts[k].lema?.cl !== 'n' || ts[k].lema?.vivo || (k > 0 && /^[А-ЯЁ]/.test(ts[k].w))) return false;
  for (let i = k - 1; i >= 0 && !/[.!?]»?$/.test(ts[i].w); i--) if (/^(дай|дайте|можно)$/.test(simples(limpa(ts[i].w)))) return true;
  return false;
}
/** Forma curta, -о que não muda e comparação. */
function explicaCurto(ts: Token[], k: number, vira: string): string {
  const t = ts[k], f = t.forma!, precisa = simples(t.lema!.dic) === 'нужный', achou = deQuemFala(ts, k, f === 27 ? 3 : f - 24), d = f !== 26 || achou?.motivo === 'S' ? achou : undefined;
  if (f === 28) return `Compara: é "mais" numa palavra só.${vira}`;
  if (precisa && f === 26 && !d) return 'Com -о no fim quer dizer "é preciso", e não muda.';
  if (precisa) return `Combina com aquilo de que se precisa${d ? `: ${A(baixa(d, ts.indexOf(d)))}` : ''}.${vira}`;
  if (/^долж/.test(simples(t.lema!.dic))) return `Quer dizer "tem que", e combina com quem tem que fazer.${vira}`;
  if (f === 26 && !d) return 'Com -о no fim diz como está ou como se faz, e não muda.';
  return `É a forma curta do adjetivo: diz como alguém ou alguma coisa está. ${['Aqui é homem ou palavra masculina, então não ganha nada no fim.', 'Aqui é mulher ou palavra feminina, então termina em -а.', 'Aqui é palavra neutra, então termina em -о.', `Aqui é mais de um, ou é вы, então termina em -ы ou -и.`][f - 24]}`;
}
function explicaVerbo(ts: Token[], k: number): string {
  const t = ts[k], l = t.lema!, f = t.forma ?? -1, s = simples(limpa(t.w)), ser = simples(l.dic) === 'быть';
  const antes = ts.slice(0, k).reverse().find(x => (x.lema?.cl === 'v' && x.forma !== 0) || /^(чтобы|чтоб|как|где|куда|что|чем|зачем)$/.test(simples(limpa(x.w))) || DEVE.test(simples(limpa(x.w))) || PRECISA.test(simples(limpa(x.w))));
  if (/^здравствуй(те)?$/.test(s)) return `É cumprimento: antigamente era "tenha saúde".${s.endsWith('те') ? ' O -те é pra várias pessoas, ou com respeito.' : ' Assim é pra uma pessoa que você chama de ты.'}`;
  if (s === 'есть' && !antes) return 'Diz que alguém tem, ou que existe. Assim não muda.';
  if (f === 0) return antes ? `Fica na forma de dicionário porque vem depois de ${A(baixa(antes, ts.indexOf(antes)))}.` : 'Está na forma de dicionário, o nome do verbo.';
  if (f >= 1 && f <= 6) return `${ser ? 'É futuro: ainda vai ser' : l.aspecto === 'p' ? 'É ação que vai terminar, por isso vale como futuro' : 'É agora ou de costume'}. O final é o de ${A(PESSOA[f])}.`;
  if (f >= 7 && f <= 10) return `Passado: -л. ${['Quem fez é homem ou palavra masculina, então para no -л.', 'Quem fez é mulher ou palavra feminina, então ganha -а.', 'Quem fez é palavra neutra, ou não tem quem faça, então ganha -о.', 'Foi mais de um, ou é вы, então ganha -и.'][f - 7]}`;
  if (f === 11) return 'É ordem ou pedido pra uma pessoa que você chama de ты.';
  if (f === 12) return 'É ordem ou pedido pra várias pessoas, ou com respeito: ganha -те.';
  if (f === 30) return 'É "fazendo": outra ação da mesma pessoa, ao mesmo tempo ou logo antes.';
  if (f >= 31 && f <= 34) return 'O verbo virou adjetivo: "que faz", "que fez" ou "feito".';
  if (f === 35) return 'É "foi feito": o resultado da ação.';
  return '';
}

const pt1 = (l?: Lema) => (l ? l.pt.split(/[;(/]/)[0].trim() : '');
export function significado(w: string): string {
  const f = foraDoDicionario(w);
  return f ? f.pt : pt1(procurar(w)[0]?.lema);
}
const PREPOS = new Set(['в', 'во', 'на', 'с', 'со', 'к', 'ко', 'по', 'о', 'об', 'обо', 'у', 'из', 'от', 'до', 'для', 'без', 'за', 'под', 'над', 'при', 'про', 'через', 'перед', 'между', 'после', 'около', 'не', 'ни', 'из-за', 'против', 'кроме', 'вместо', 'ради', 'мимо']);
const LIGA = new Set(['и', 'а', 'но', 'или', 'что', 'чтобы', 'если', 'когда', 'потому', 'хотя', 'как', 'который', 'где', 'куда', 'пока', 'ли', 'то']);

/** A ordem que a pessoa montou também vale em russo? Só quando nada que anda colado se separou. */
export function ordemVale(resp: string[], alvo: string, ts = analisar(alvo)): boolean {
  if (ingles()) return en.ordemVale(resp, alvo);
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
  if (ingles()) return en.porqueMontar(resp, alvo);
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
  if (ingles()) return en.porqueOuvir(dito, certo);
  if (/[a-z]/i.test(dito) && !/[а-яё]/i.test(dito)) return 'Escreva com as letras russas, no teclado que aparece aqui embaixo.';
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
    if (b === undefined) return k === 0 ? `Faltou escrever ${A(c[i])}. ${dica}` : fim ? `Faltou o ${a.c.toUpperCase()} no fim. ${dica}` : `A palavra continua depois de "${t.join('')}". ${dica}`;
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
  if (t.length > alvo.length) return `Sobrou letra no fim. ${dica}`;
  return dica;
}

/** Marcou o significado errado: diz o que a opção marcada quer dizer de verdade. */
export const porqueEscolha = (ru: string, pt: string) => `"${pt}" é ${A(ru)}.`;
export { lema };
