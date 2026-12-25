// IA que já vem no celular (Gemini Nano, pelo ML Kit). Nada sai do aparelho. Onde não existe, a conversa é a guiada.
import { requireOptionalNativeModule } from 'expo';
import { ingles } from './lingua';

export type EstadoIA = 'pronta' | 'baixar' | 'baixando' | 'nao';
type Modulo = { estado(): Promise<EstadoIA>; preparar(): Promise<boolean>; gerar(texto: string): Promise<string> };
const M = requireOptionalNativeModule<Modulo>('VerboIA');

export async function estadoIA(): Promise<EstadoIA> { try { return M ? await M.estado() : 'nao'; } catch { return 'nao'; } }
export async function prepararIA(): Promise<boolean> { try { return M ? await M.preparar() : false; } catch { return false; } }

const comPrazo = <T,>(p: Promise<T>, ms: number) => new Promise<T>((ok, no) => { const t = setTimeout(() => no(new Error('demorou')), ms); p.then(v => { clearTimeout(t); ok(v); }, e => { clearTimeout(t); no(e); }); });
/** Aceita só a língua estudada, curta e limpa. Devolve null quando a resposta não serve. */
export function limparResposta(s: string): string | null {
  const t = s.replace(/^\s*(Го́?та|Gota|Ответ|Answer)\s*:\s*/i, '').replace(/["«»*_#]/g, '').split('\n').map(l => l.trim()).filter(Boolean)[0] ?? '';
  const letras = t.match(/\p{L}/gu)?.length ?? 0, certas = t.match(ingles() ? /[A-Za-z]/g : /[А-Яа-яЁё]/g)?.length ?? 0;
  if (letras < 2 || certas / letras < 0.97) return null;
  const frases = t.match(/[^.!?]+[.!?]*/g) ?? [t];
  let r = '';
  for (const f of frases) { if ((r + f).split(/\s+/).length > 22) break; r += f; }
  return r.trim() || null;
}
export type Dito = { de: 'gota' | 'eu'; ru: string };
/** Próxima fala da Gota numa conversa livre. */
export async function falaDaGota(tema: string, nivel: string, palavras: string[], conversa: Dito[], fem: boolean): Promise<string | null> {
  if (!M) return null;
  const pedido = (ingles() ? [
    `You are Gota, a cheerful little drop. You are chatting in American English with a student from Brazil. The student's level is ${nivel}.`,
    'Rules: answer only in English. One or two short sentences, twelve words at most. Use simple words. End with one simple question. Never repeat a question.',
    `Topic: ${tema}.`,
    palavras.length ? `The student knows these words, so use them: ${palavras.join(', ')}.` : '',
    ...conversa.slice(-8).map(d => `${d.de === 'gota' ? 'Gota' : 'Student'}: ${d.ru}`),
    'Gota:',
  ] : [
    `Ты — Го́та, весёлая капля. Ты разговариваешь по-русски с учеником из Бразилии. Уровень ученика: ${nivel}.`,
    `Правила: отвечай только по-русски. Одно или два коротких предложения, не больше двенадцати слов. Простые слова. В конце задай один простой вопрос. Не повторяй вопросы. Ученик — ${fem ? 'девушка' : 'парень'}.`,
    `Тема: ${tema}.`,
    palavras.length ? `Ученик знает эти слова, используй их: ${palavras.join(', ')}.` : '',
    ...conversa.slice(-8).map(d => `${d.de === 'gota' ? 'Гота' : 'Ученик'}: ${d.ru}`),
    'Гота:',
  ]).filter(Boolean).join('\n').replace(/\u0301/g, '');
  for (let k = 0; k < 2; k++) {
    try { const r = limparResposta(await comPrazo(M.gerar(pedido), 20000)); if (r && !conversa.some(d => d.ru === r)) return r; } catch { return null; }
  }
  return null;
}
/** Tradução de uma fala que a própria IA inventou. */
export async function traduzirIA(ru: string): Promise<string | null> {
  if (!M) return null;
  try {
    const r = (await comPrazo(M.gerar(`Traduza para o português do Brasil, só a tradução, sem comentários: ${ru.replace(/\u0301/g, '')}`), 15000)).replace(/["«»*]/g, '').split('\n').map(l => l.trim()).filter(Boolean)[0];
    return r && !/[А-Яа-яЁё]/.test(r) && r.toLowerCase() !== ru.toLowerCase() ? r : null;
  } catch { return null; }
}
