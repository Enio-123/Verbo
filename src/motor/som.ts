// "Como soa": escreve o som de uma palavra russa do jeito que um brasileiro lê.
// х vira "rr" (carro), ж "j", ш "ch", щ "chch", ч "tch", ц "ts", ы "y". O acento gráfico marca a vogal forte.
const VOGAIS = 'аеёиоуыэюя';
const SURDA: Record<string, string> = { б: 'п', в: 'ф', г: 'к', д: 'т', ж: 'ш', з: 'с' };
const SONORA: Record<string, string> = { п: 'б', ф: 'в', к: 'г', т: 'д', ш: 'ж', с: 'з' };
const FORTE: Record<string, string> = { a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú', y: 'ý' };
const CONS: Record<string, string> = { б: 'b', в: 'v', г: 'g', д: 'd', ж: 'j', з: 'z', й: 'i', к: 'k', л: 'l', м: 'm', н: 'n', п: 'p', р: 'r', с: 's', т: 't', ф: 'f', х: 'rr', ц: 'ts', ч: 'tch', ш: 'ch', щ: 'chch' };
const COM_G = /^(не)?(много|строго|дорого|убого|отлого|полого|недорого|немного)$/;

export type Letra = { c: string; forte: boolean };

// Separa letras e marca a vogal forte (acento ` ou combinante; ё é sempre forte; palavra de uma vogal só também).
export function letras(palavra: string): Letra[] {
  const r: Letra[] = [];
  for (const c of palavra.toLowerCase().replace(/й/g, 'й')) {
    if (c === '`' || c === '\u0301') { if (r.length) r[r.length - 1].forte = true; } else r.push({ c, forte: false });
  }
  if (!r.some(l => l.forte)) {
    const yo = r.find(l => l.c === 'ё');
    const vs = r.filter(l => VOGAIS.includes(l.c));
    if (yo) yo.forte = true; else if (vs.length === 1) vs[0].forte = true;
  }
  return r;
}

const ehVogal = (c?: string) => !!c && VOGAIS.includes(c);

// Troca um trecho de letras, mantendo a vogal forte quando ela sobrevive.
function trocar(ls: Letra[], de: string, para: string, so?: (i: number, fim: number) => boolean) {
  for (let i = 0; i + de.length <= ls.length; i++) {
    if ([...de].every((c, k) => ls[i + k].c === c) && (!so || so(i, i + de.length === ls.length ? 1 : 0))) {
      const forte = ls.slice(i, i + de.length).some(l => l.forte);
      const novo = [...para].map(c => ({ c, forte: forte && ehVogal(c) }));
      ls.splice(i, de.length, ...novo);
      i += para.length - 1;
    }
  }
}

function ajustes(ls: Letra[]) {
  const w = ls.map(l => l.c).join('');
  if (/^(что|чтобы|чтоб|ничто)$/.test(w) || /^что-/.test(w)) trocar(ls, 'чт', 'шт');
  if (/^(конечн|скучн|нарочн|яичн)/.test(w)) trocar(ls, 'чн', 'шн');
  if (w === 'сегодня' || w === 'итого' || w === 'сегодняшний') trocar(ls, 'г', 'в');
  else if (/[ое]го(ся)?$/.test(w) && !COM_G.test(w)) {
    const i = ls.length - (/ся$/.test(w) ? 4 : 2);
    if (ls[i]?.c === 'г') ls[i].c = 'в';
  }
  if (/чувств|здравств/.test(w)) trocar(ls, 'вств', 'ств');
  if (/солнц/.test(w)) trocar(ls, 'лнц', 'нц');
  if (/сердц/.test(w)) trocar(ls, 'рдц', 'рц');
  if (/^пожалуйста$/.test(w)) trocar(ls, 'уй', 'у');
  if (/^сейчас$/.test(w)) trocar(ls, 'ейч', 'ич');
  trocar(ls, 'здн', 'зн'); trocar(ls, 'стн', 'сн'); trocar(ls, 'стл', 'сл');
  if (/[её]гк|ягк/.test(w)) trocar(ls, 'гк', 'хк');
  trocar(ls, 'сч', 'щ'); trocar(ls, 'зч', 'щ'); trocar(ls, 'жч', 'щ');
  trocar(ls, 'ться', 'ца', (_, fim) => fim === 1); trocar(ls, 'тся', 'ца', (_, fim) => fim === 1);
  trocar(ls, 'тц', 'ц'); trocar(ls, 'дц', 'ц');
}

function vozes(ls: Letra[]) {
  for (let i = ls.length - 1; i >= 0; i--) {
    const c = ls[i].c;
    if (!SURDA[c] && !SONORA[c]) continue;
    let j = i + 1;
    while (ls[j] && (ls[j].c === 'ь' || ls[j].c === 'ъ')) j++;
    const p = ls[j]?.c;
    if (!p) { if (SURDA[c]) ls[i].c = SURDA[c]; continue; }
    if ('пфктшсхцчщ'.includes(p)) { if (SURDA[c]) ls[i].c = SURDA[c]; }
    else if ('бгджз'.includes(p)) { if (SONORA[c]) ls[i].c = SONORA[c]; }
  }
}

function vogal(l: Letra, ant: string | undefined, prox: string | undefined, fim: boolean): string {
  const f = (s: string) => (l.forte ? s.replace(/[aeiouy](?!.*[aeiouy])/, m => FORTE[m]) : s);
  const dura = !!ant && 'жшц'.includes(ant);
  const chiado = !!ant && 'чщ'.includes(ant);
  const solta = !ant || ehVogal(ant) || ant === 'ь' || ant === 'ъ' || ant === 'й';
  switch (l.c) {
    case 'а': return !l.forte && chiado && !fim ? 'i' : f('a');
    case 'о': return l.forte ? 'ó' : 'a';
    case 'у': return f('u');
    case 'ы': return f('y');
    case 'и': return dura ? f('y') : f('i');
    case 'э': return f('e');
    case 'е':
      if (l.forte) return dura || chiado ? 'é' : 'ié';
      if (dura) return fim ? 'e' : 'y';
      return solta || fim ? 'ie' : 'i';
    case 'ё': return dura || chiado ? 'ô' : 'iô';
    case 'ю': return dura || chiado ? f('u') : f('iu');
    case 'я':
      if (l.forte) return chiado || dura ? 'á' : 'iá';
      return solta || fim || prox === undefined ? 'ia' : 'i';
  }
  return l.c;
}

export function soa(palavra: string): string {
  const ls = letras(palavra).filter(l => /[а-яё-]/.test(l.c));
  ajustes(ls); vozes(ls);
  // Consoante dobrada soa uma vez.
  for (let i = ls.length - 1; i > 0; i--) if (ls[i].c === ls[i - 1].c && !ehVogal(ls[i].c)) ls.splice(i, 1);
  let r = '';
  ls.forEach((l, i) => {
    const ant = ls[i - 1]?.c, prox = ls[i + 1]?.c;
    if (ehVogal(l.c)) { r += vogal(l, ant, prox, i === ls.length - 1); return; }
    if (l.c === 'ь') { if (ant && !'жшчщ'.includes(ant) && !ehVogal(prox)) r += '’'; return; }
    if (l.c === 'ъ') return;
    if (l.c === '-') { r += '-'; return; }
    if (l.c === 'г' && prox && 'иеёэюя'.includes(prox)) { r += 'gu'; return; }
    if (l.c === 'с' && ehVogal(ant) && ehVogal(prox)) { r += 'ss'; return; }
    r += CONS[l.c] ?? '';
  });
  return r;
}

export const soaFrase = (s: string) => s.split(/\s+/).map(p => soa(p.replace(/[.,!?;:«»"“”—–…()]/g, ''))).filter(Boolean).join(' ');

// Índices (na palavra sem marca) de cada vogal, para o jogo da Vogal forte.
export function vogaisDe(palavra: string) {
  const ls = letras(palavra);
  return { ls, forte: ls.findIndex(l => l.forte), vogais: ls.map((l, i) => (ehVogal(l.c) ? i : -1)).filter(i => i >= 0) };
}

// Uma frase curta em português sobre o que a força faz nessa palavra.
export function explicaForca(palavra: string): string {
  const { ls, forte } = vogaisDe(palavra);
  const som = `Soa "${soa(palavra)}".`;
  const fracaO = ls.some((l, i) => l.c === 'о' && i !== forte);
  const fracaE = ls.some((l, i) => l.c === 'е' && i !== forte && i > 0 && !ehVogal(ls[i - 1].c) && i < ls.length - 1);
  if (ls.some(l => l.c === 'ё')) return `${som} O Ё é sempre a vogal forte.`;
  const vogais = ls.filter(l => ehVogal(l.c)).length;
  if (!vogais) return `${som} Não tem vogal: diga grudado na palavra seguinte.`;
  if (fracaO) return `${som} Sem força, o О vira quase um "a".`;
  if (fracaE) return `${som} Sem força, o Е fica curto, quase um "i".`;
  if (vogais === 1) return `${som} Só tem uma vogal, e ela é a forte.`;
  return `${som} Só essa vogal é longa, as outras passam rápido.`;
}
