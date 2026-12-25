// Aula no fone: dez minutos sem olhar pra tela. Pergunta em português, espera, e só depois a resposta na língua estudada.
// Cada frase volta em intervalos que vão crescendo, como na lembrança em intervalos do método Pimsleur.
import { acharClipe, type Clipe } from '../audio/indice';
import type { Parte } from '../audio/faixa';
import { AVISOS } from '../conteudo/avisosFone';
import { curso } from '../curso';
import { ingles } from '../lingua';
import type { Estado } from '../store';
import { noSeuGenero } from './genero';
import { indiceUnidade, unidadeAtual } from './progresso';

export type ItemFone = { id: string; ru: string; pt: string; nova: boolean; cr: Clipe; cp: Clipe };
/** O que está acontecendo em cada pedaço da faixa. `i` é a parte da faixa em que ele começa. */
export type Passo = { t: 'aviso' | 'pede' | 'espera' | 'ru' | 'entende' | 'pt'; i: number; item: number; texto?: string };
export type Aula = { itens: ItemFone[]; partes: Parte[]; passos: Passo[]; ms: number };

const clipePt = (t: string) => { const c = acharClipe(`pt ${t}`, 'p'); return c?.voz === 'p' ? c : undefined; };
const palavras = (t: string) => t.split(/\s+/).filter(w => /\p{L}/u.test(w)).length;

/** Frases e palavras das unidades já abertas: primeiro o que venceu na revisão, depois o que é mais recente. */
export function itensDoFone(e: Estado, quantos = 16, agora = Date.now(), sorte = Math.random): ItemFone[] {
  const ate = Math.max(unidadeAtual(e), 0), usadas = new Set(Object.keys(e.feitas).map(k => indiceUnidade(k.split('#')[0])));
  const todos: { x: Omit<ItemFone, 'cr' | 'cp' | 'nova'>; peso: number }[] = [];
  curso.slice(0, ate + 1).forEach((u, k) => {
    if (usadas.size && !usadas.has(k) && k !== ate) return;
    const poe = (id: string, ru: string, pt: string, base: number) => {
      const c = e.cartoes[id], n = palavras(ru);
      // só de ouvido, uma letra solta ("e", "a") não dá pra entender como pergunta
      if (n > 8 || /[()\/]/.test(pt) || pt.replace(/[^\p{L}]/gu, '').length < 2) return;
      const venceu = c && c.vence <= agora ? 60 + Math.min(20, (agora - c.vence) / 86400000) : 0;
      const firme = c && !venceu ? -Math.min(30, c.n * 8) : 0;
      todos.push({ x: { id, ru, pt }, peso: base + venceu + firme + Math.max(0, 40 - (ate - k) * 4) + sorte() * 25 });
    };
    u.frases.forEach((f, i) => { const x = noSeuGenero(f.ru, f.pt, e.ajustes.falo); poe(`${u.id}:f${i}`, x.ru, x.pt, 20); });
    u.palavras.forEach((p, i) => poe(`${u.id}:p${i}`, p.ru, p.pt, u.nivel === 'Alfabeto' ? 16 : 0));
  });
  todos.sort((a, b) => b.peso - a.peso);
  const r: ItemFone[] = [], vistos = new Set<string>();
  for (const { x } of todos) {
    if (r.length >= quantos) break;
    if (vistos.has(x.ru) || vistos.has(x.pt)) continue;
    const cr = acharClipe(x.ru), cp = clipePt(x.pt);
    if (!cr || !cp) continue;
    vistos.add(x.ru); vistos.add(x.pt);
    r.push({ ...x, cr, cp, nova: !e.cartoes[x.id]?.n });
  }
  // das mais curtas para as mais longas, para a aula crescer
  return r.sort((a, b) => a.cr.ms - b.cr.ms);
}

// segundos até a frase voltar depois da 1ª, 2ª, 3ª e 4ª vez
const VOLTA = [22, 60, 150, 260];
export function montarAula(itens: ItemFone[], minutos = 10): Aula {
  const partes: Parte[] = [], passos: Passo[] = [], alvo = minutos * 60000;
  let ms = 0;
  const poe = (p: Parte) => { partes.push(p); ms += typeof p === 'number' ? Math.round(p / 20) * 20 : p.ms; };
  const passo = (t: Passo['t'], item: number, p: Parte, texto?: string) => { passos.push({ t, i: partes.length, item, texto }); poe(p); };
  const aviso = (k: keyof typeof AVISOS, depois: number) => { const c = clipePt(AVISOS[k]); if (c) { passo('aviso', -1, c, AVISOS[k]); poe(depois); } };
  const pensar = (x: ItemFone) => Math.min(6500, Math.round(x.cr.ms * 1.35) + 1700), repetir = (x: ItemFone) => Math.round(x.cr.ms * 1.25) + 700;
  const vezes = itens.map(() => 0), volta = itens.map(() => 0);
  let proximo = 0, meio = false, alterna = 0;
  const apresentar = (k: number) => {
    const x = itens[k];
    passo('pt', k, x.cp); poe(450); passo('ru', k, x.cr); passo('espera', k, repetir(x), 'Repita'); passo('ru', k, x.cr); passo('espera', k, repetir(x), 'Repita'); poe(300);
  };
  const lembrar = (k: number, curto = false) => {
    const x = itens[k], c = clipePt(AVISOS[(['como', 'lembra', 'agora'] as const)[alterna++ % 3]]);
    if (!curto && c) { passo('pede', k, c); poe(120); }
    passo('pede', k, x.cp); passo('espera', k, curto ? Math.round(pensar(x) * 0.8) : pensar(x), 'Sua vez'); passo('ru', k, x.cr);
    if (!curto) passo('espera', k, repetir(x), 'Repita'); else poe(700);
  };
  const entender = (k: number) => {
    const x = itens[k], c = clipePt(AVISOS.significa);
    if (c) { passo('entende', k, c); poe(150); }
    passo('entende', k, x.cr); passo('espera', k, Math.min(5000, x.cp.ms + 1600), 'O que quer dizer?'); passo('pt', k, x.cp); poe(800);
  };
  poe(300); aviso(ingles() ? 'comecoEn' : 'comeco', 900);
  if (itens.some(x => x.nova)) aviso('escute', 500);
  const reserva = Math.min(alvo * 0.16, itens.length * 7500); // a última volta
  while (ms < alvo - reserva) {
    if (!meio && ms > alvo * 0.48) { meio = true; aviso('metade', 700); }
    let k = -1;
    for (let i = 0; i < proximo; i++) if (vezes[i] < 5 && volta[i] <= ms && (k < 0 || volta[i] < volta[k])) k = i;
    if (k < 0 && proximo < itens.length) k = proximo++;
    if (k < 0) { for (let i = 0; i < proximo; i++) if (k < 0 || volta[i] < volta[k]) k = i; if (k < 0) break; }
    const n = vezes[k]++;
    if (n === 0 && itens[k].nova) apresentar(k); else if (n === 3) entender(k); else lembrar(k);
    volta[k] = ms + VOLTA[Math.min(n, VOLTA.length - 1)] * 1000;
  }
  aviso('final', 600);
  for (let i = 0; i < proximo && ms < alvo - 6000; i++) lembrar((i * 5) % proximo === i || proximo % 5 === 0 ? i : (i * 5) % proximo, true);
  aviso('fim', 400);
  return { itens: itens.slice(0, proximo), partes, passos, ms };
}
