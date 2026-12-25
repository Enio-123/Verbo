// Deixa duas frases em inglês comparáveis: I'm vale I am, 7:15 vale seven fifteen, colour vale color.
import { procurar } from './lexico';

const UNI = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ');
const DEZENAS = ['', '', ...'twenty thirty forty fifty sixty seventy eighty ninety'.split(' ')];
/** 45 = forty five. O reconhecedor escreve o algarismo onde a pessoa disse a palavra. */
export function porExtenso(n: number): string[] {
  if (n < 20) return [UNI[n]];
  if (n < 100) return [DEZENAS[Math.floor(n / 10)], ...(n % 10 ? [UNI[n % 10]] : [])];
  if (n < 1000) return [UNI[Math.floor(n / 100)], 'hundred', ...(n % 100 ? porExtenso(n % 100) : [])];
  if (n < 1000000) return [...porExtenso(Math.floor(n / 1000)), 'thousand', ...(n % 1000 ? porExtenso(n % 1000) : [])];
  if (n < 1000000000) return [...porExtenso(Math.floor(n / 1000000)), 'million', ...(n % 1000000 ? porExtenso(n % 1000000) : [])];
  return [String(n)];
}
/** Ano se lê em dois pedaços: 1932 é nineteen thirty two. */
function ano(n: number): string[] {
  const a = Math.floor(n / 100), b = n % 100;
  if (n >= 2000 && n < 2010) return porExtenso(n);
  return b === 0 ? [...porExtenso(a), 'hundred'] : [...porExtenso(a), ...(b < 10 ? ['oh'] : []), ...porExtenso(b)];
}
const ORDINAL: Record<string, string> = { one: 'first', two: 'second', three: 'third', five: 'fifth', eight: 'eighth', nine: 'ninth', twelve: 'twelfth' };
const ordinal = (n: number) => { const r = porExtenso(n), u = r.pop()!; return [...r, ORDINAL[u] ?? (u.endsWith('y') ? `${u.slice(0, -1)}ieth` : `${u}th`)]; };
export function numeros(t: string): string {
  return t.replace(/\b(\d{1,2}):(\d\d)\b/g, (_, h, m) => [...porExtenso(+h), ...(+m === 0 ? [] : +m < 10 ? ['oh', ...porExtenso(+m)] : porExtenso(+m))].join(' '))
    .replace(/(\d),(?=\d{3}\b)/g, '$1')
    .replace(/\$\s?(\d+)(?:\.(\d\d))?/g, (_, d, c) => `${porExtenso(+d).join(' ')} dollar${+d === 1 ? '' : 's'}${c ? ` ${porExtenso(+c).join(' ')}` : ''}`)
    .replace(/\b(\d+)(?:st|nd|rd|th)\b/g, (_, n) => ordinal(+n).join(' '))
    .replace(/\b(1[1-9]|20)\d\d\b/g, n => ano(+n).join(' '))
    .replace(/\d+/g, n => porExtenso(+n).join(' '));
}

const FALA: Record<string, string> = {
  gonna: 'going to', wanna: 'want to', gotta: 'got to', gimme: 'give me', lemme: 'let me', kinda: 'kind of', sorta: 'sort of', outta: 'out of', dunno: 'do not know', "'em": 'them', "'cause": 'because', cuz: 'because', "y'all": 'you all', yall: 'you all',
  coulda: 'could have', shoulda: 'should have', woulda: 'would have', whaddaya: 'what do you', "c'mon": 'come on', "d'you": 'do you', hafta: 'have to', gotcha: 'got you', whatcha: 'what are you', getcha: 'get you',
  ok: 'okay', cannot: 'can not', "can't": 'can not', "won't": 'will not', "shan't": 'shall not', "ain't": 'is not', "let's": 'let us', "o'clock": 'oclock', "ma'am": 'maam', til: 'until', "'til": 'until', till: 'until', alright: 'all right', mum: 'mom', tv: 'television', yeah: 'yes', yep: 'yes', nope: 'no',
  // sem o apóstrofo, do jeito que muita gente digita
  dont: 'do not', doesnt: 'does not', didnt: 'did not', isnt: 'is not', arent: 'are not', wasnt: 'was not', werent: 'were not', havent: 'have not', hasnt: 'has not', hadnt: 'had not', cant: 'can not', couldnt: 'could not', wouldnt: 'would not', shouldnt: 'should not', im: 'i am', ive: 'i have', youre: 'you are', youve: 'you have', youll: 'you will', hes: 'he is', shes: 'she is', thats: 'that is', whats: 'what is', theres: 'there is', theyre: 'they are', theyve: 'they have', theyll: 'they will', weve: 'we have',
  // o jeito britânico de escrever também está certo
  colour: 'color', colours: 'colors', favourite: 'favorite', favourites: 'favorites', centre: 'center', theatre: 'theater', grey: 'gray', metre: 'meter', neighbour: 'neighbor', neighbours: 'neighbors', neighbourhood: 'neighborhood', travelled: 'traveled', travelling: 'traveling', cancelled: 'canceled', cancelling: 'canceling', realise: 'realize', realised: 'realized', apologise: 'apologize', apologised: 'apologized', organise: 'organize', organised: 'organized', recognise: 'recognize', honour: 'honor', behaviour: 'behavior', flavour: 'flavor', humour: 'humor', labour: 'labor', jewellery: 'jewelry', programme: 'program', cheque: 'check', tyre: 'tire', tyres: 'tires', pyjamas: 'pajamas', practise: 'practice', judgement: 'judgment', learnt: 'learned', dreamt: 'dreamed', burnt: 'burned', spelt: 'spelled',
};
const QUEM_S = new Set('he she it that what who where when how why there here everybody everyone somebody someone nobody anyone something everything nothing'.split(' '));
const PULA = new Set('not never just already always only ever also really i you he she we they it probably definitely'.split(' '));
/** Particípios que também são adjetivo: he's tired é he is tired. */
const ESTADO = new Set('tired married closed broken worried scared called made done finished lost gone locked crowded interested bored excited surprised confused annoyed injured hurt stuck used born supposed known set based packed ready put read cut'.split(' '));
const participio = (w?: string) => !!w && procurar(w).some(x => x.lema.cl === 'v' && x.forma === 3 && x.lema.formas[0] !== w);
function depois(ws: string[], i: number): string | undefined { let j = i + 1; while (PULA.has(ws[j])) j++; return ws[j]; }

/** Uma lista por palavra escrita: I'll vira [i, will]. */
export function expandir(ws: string[]): string[][] {
  return ws.map((w, i) => {
    if (FALA[w]) return FALA[w].split(' ');
    const m = w.match(/^([a-z]+)(n't|'m|'re|'ve|'ll|'d|'s)$/);
    if (!m) return [w.replace(/'/g, '')].filter(Boolean);
    const [, b, f] = m;
    switch (f) {
      case "n't": return [b, 'not'];
      case "'m": return [b, 'am'];
      case "'re": return [b, 'are'];
      case "'ve": return [b, 'have'];
      case "'ll": return [b, 'will'];
      case "'d": { const p = depois(ws, i); return [b, ws[i + 1] === 'better' || participio(p) ? 'had' : 'would']; }
    }
    if (!QUEM_S.has(b)) return [`${b}s`];
    const p = depois(ws, i);
    return [b, p === 'been' || p === 'got' || (participio(p) && !ESTADO.has(p!)) ? 'has' : 'is'];
  });
}
/** Corta em palavras minúsculas, sem pontuação e com os números por extenso. */
export const cortar = (s: string) => numeros(s.normalize('NFC').replace(/[’‘´`]/g, "'").toLowerCase()).replace(/&/g, ' and ').replace(/\b([ap])\.\s?m\b\.?/g, '$1m').replace(/[^a-zà-ÿ0-9']+/g, ' ').split(' ').map(w => (/^'(em|cause|til)$/.test(w) ? w : w.replace(/^'+|'+$/g, ''))).filter(Boolean);
export function normalizar(s: string): string {
  return expandir(cortar(s)).flat().join(' ').replace(/\ba (hundred|thousand|million)\b/g, 'one $1').replace(/\bo clock\b/g, 'oclock');
}
