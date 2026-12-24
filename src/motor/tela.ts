// O app vira russo aos poucos. Aqui um texto da tela em português acha o russo dele e a parada em que troca.
import { TELA } from '../dados/telaRu';
import { comAcento } from './texto';

/** # número, @ nível (A1), * texto livre, & texto livre que também pode virar russo. */
export type LinhaTela = { u: number; pt: string; ru: string };
export type Virou = { pt: string; ru: string; /** russo sem número nem nome: tem voz gravada */ fala?: string };
type Achado = { l: LinhaTela; v: string[] };

const VALOR = /\b[ABC][12]\b|\d+(?:[.,:]\d+)*/g, SINAL = /[#@*&]/g, SO_FALA = /^[^#@*&\n]+$/;
let linhas: LinhaTela[] | null = null;
const exatas = new Map<string, LinhaTela>();
const livres: { re: RegExp; l: LinhaTela }[] = [];

export function linhasDaTela(): LinhaTela[] {
  if (linhas) return linhas;
  // o russo pode ter | dentro de [урок|урока|уроков], então só as duas primeiras barras separam
  linhas = TELA.split('\n').map(s => { const [u, pt, ...ru] = s.replace(/⏎/g, '\n').split('|'); return { u: +u, pt, ru: ru.join('|') }; });
  for (const l of linhas) {
    if (!/[*&]/.test(l.pt)) { exatas.set(l.pt, l); continue; }
    const re = l.pt.replace(/[.?+^$()[\]{}|\\]/g, '\\$&').replace(SINAL, s => (s === '#' ? '(\\d+(?:[.,:]\\d+)*)' : s === '@' ? '([ABC][12])' : '([\\s\\S]+?)'));
    livres.push({ re: new RegExp(`^${re}$`), l });
  }
  return linhas;
}

const vistos = new Map<string, Achado | null>();
/** livre: também tenta os textos com nome no meio. Só vale para texto de interface, nunca para conteúdo. */
function procura(pt: string, livre: boolean): Achado | null {
  linhasDaTela();
  const k = (livre ? '*' : ' ') + pt, ja = vistos.get(k);
  if (ja !== undefined) return ja;
  const v: string[] = [], chave = pt.replace(VALOR, m => { v.push(m); return /[A-C]/.test(m) ? '@' : '#'; });
  const l = exatas.get(pt) ?? exatas.get(chave);
  let r: Achado | null = l ? { l, v } : null;
  if (!r && livre) for (const x of livres) { const m = pt.match(x.re); if (m) { r = { l: x.l, v: m.slice(1) }; break; } }
  if (vistos.size > 4000) vistos.clear();
  vistos.set(k, r);
  return r;
}

const um = (n: number) => n % 10 === 1 && n % 100 !== 11;
const forma = (n: number) => (um(n) ? 0 : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 1 : 2);
/** Em russo o milhar se separa com espaço: 9 288. */
const numeroRu = (s: string) => (/^\d{1,3}(\.\d{3})+$/.test(s) ? s.replace(/\./g, '\u00A0') : s);

function monta({ l, v }: Achado, aberta: (u: number) => boolean): string {
  const tipos = l.pt.match(SINAL) ?? [], usados = new Set<number>();
  let ult = 0;
  const pega = (s: string) => { const i = tipos.findIndex((t, k) => !usados.has(k) && t === s); usados.add(i); return v[i] ?? ''; };
  return comAcento(l.ru.replace(/\[([^\]]+)\]|[#@*&]/g, (m, formas?: string) => {
    if (formas) { const f = formas.split('|'); return f.length === 2 ? f[um(ult) ? 0 : 1] : f[forma(ult)]; }
    const s = pega(m);
    if (m === '#') { ult = parseInt(s.replace(/\D/g, ''), 10); return numeroRu(s); }
    return m === '&' ? virar(s, aberta, true)?.ru ?? s : s;
  }));
}

/** O texto em russo, se a pessoa já passou pela parada dele. Texto com várias frases só troca quando todas já podem. */
export function virar(pt: string, aberta: (u: number) => boolean, livre = false): Virou | null {
  const a = procura(pt, livre);
  if (a) return aberta(a.l.u) ? { pt, ru: monta(a, aberta), ...(SO_FALA.test(a.l.ru) ? { fala: a.l.ru } : {}) } : null;
  const fs = pt.match(/[^.!?…]+[.!?…]+["»)]*\s*|[^.!?…]+$/g)?.map(s => s.trim()).filter(Boolean);
  if (!fs || fs.length < 2) return null;
  const rs = fs.map(f => { const x = procura(f, livre); return x && aberta(x.l.u) ? monta(x, aberta) : null; });
  return rs.every(Boolean) ? { pt, ru: rs.join(' ') } : null;
}
/** Texto ainda em português que cita outro da tela entre «»: mostra o nome que está na tela agora. */
export const comNomes = (pt: string, aberta: (u: number) => boolean) => pt.replace(/«([^»]+)»/g, (m, x: string) => { const r = virar(x, aberta); return r ? `«${r.ru}»` : m; });

/** Os textos que trocam quando esta parada termina, para mostrar no fim da lição. Só os que dá pra mostrar sozinhos. */
export const novosNaTela = (u: number) => linhasDaTela().filter(l => l.u === u && SO_FALA.test(l.pt)).map(l => ({ pt: l.pt, ru: l.ru }));
