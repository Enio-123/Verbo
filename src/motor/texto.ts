import { ingles } from '../lingua';
import { normalizar as normalizarEn } from '../ingles/texto';

const ACENTO = '\u0301';
export const comAcento = (s: string) => s.replace(/`/g, ACENTO);
export const semAcento = (s: string) => s.replace(/[`\u0301]/g, '');

// Normaliza para comparar respostas: sem acento tônico, ё = е, sem pontuação, minúsculas.
function limpar(s: string) {
  return semAcento(s.normalize('NFC'))
    .replace(/[\u0300-\u036f]/g, m => (m === '\u0308' ? '' : m))
    .replace(/['´’]/g, '')
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[.,!?;:«»"“”—–\-()…]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
/** O texto da língua estudada, pronto pra comparar. Em inglês I'm vale I am. */
export const normalizar = (s: string) => (ingles() ? normalizarEn(s) : limpar(s));
// Português: também ignora acentos gráficos para não punir digitação no teclado.
// Formas faladas do Brasil contam como as escritas: pra/pro = para (o/a), tá = está, tô = estou, cê = você, esse = este, do que = que.
// O que o português deixa cair sem mudar o sentido também cai: "o meu carro" vale "meu carro".
const FALADO: [RegExp, string][] = [
  [/\b(pra|pro|pras|pros)\b/g, 'para'],
  [/\bpara (o|a|os|as)\b/g, 'para'],
  [/\bta\b/g, 'esta'], [/\bto\b/g, 'estou'], [/\btava\b/g, 'estava'], [/\btavam\b/g, 'estavam'], [/\bce\b/g, 'voce'], [/\bces\b/g, 'voces'],
  [/\b(n|d)?esse(s?)\b/g, '$1este$2'], [/\b(n|d)?essa(s?)\b/g, '$1esta$2'], [/\b(n|d)?isso\b/g, '$1isto'],
  [/\b(o|a|os|as) (?=(meu|minha|meus|minhas|seu|sua|seus|suas|teu|tua|nosso|nossa|nossos|nossas)\b)/g, ''],
  [/\b(no|na|nos|nas) (?=(meu|minha|meus|minhas|seu|sua|seus|suas|teu|tua|nosso|nossa|nossos|nossas)\b)/g, 'em '],
  [/\b(do|da|dos|das) (?=(meu|minha|meus|minhas|seu|sua|seus|suas|teu|tua|nosso|nossa|nossos|nossas)\b)/g, 'de '],
  [/\b(mais|menos|melhor|pior|maior|menor)( \w+)? do que\b/g, '$1$2 que'],
  [/\beu (?=\w)/g, ''], [/^nos /, ''], // o verbo já diz quem é
];
export function normalizarPt(s: string) {
  let t = limpar(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  for (const [r, v] of FALADO) t = t.replace(r, v);
  return t.replace(/\s+/g, ' ').trim();
}

export function distancia(a: string, b: string) {
  const m = a.length, n = b.length;
  const d = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]);
  for (let j = 1; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++)
    for (let j = 1; j <= n; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[m][n];
}

export type Veredito = 'certo' | 'quase' | 'errado';

// Digitação: aceita 1 erro por palavra de 5+ letras, nunca em palavras curtas.
export function conferirDigitado(resposta: string, aceitas: string[], pt = false): Veredito {
  const norm = pt ? normalizarPt : normalizar;
  const r = norm(resposta);
  if (!r) return 'errado';
  let quase = false;
  for (const a of aceitas) {
    const c = norm(a);
    if (r === c) return 'certo';
    const rw = r.split(' '), cw = c.split(' ');
    if (rw.length === cw.length && rw.every((w, i) => w === cw[i] || (cw[i].length >= 5 && distancia(w, cw[i]) <= 1))) quase = true;
  }
  return quase ? 'quase' : 'errado';
}

export const palavrasDe = (s: string) => semAcento(s).replace(/[.,!?;:«»"“”—…]/g, '').split(/\s+/).filter(Boolean);

export function embaralhar<T>(a: T[]): T[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
}
export const maiuscula = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
/** Junta título e detalhe pro leitor de tela, sem dobrar o ponto de quem já termina em pontuação. */
export const frases = (a: string, b?: string) => b ? `${a}${/[.!?…]$/.test(a) ? '' : '.'} ${b}` : a;
