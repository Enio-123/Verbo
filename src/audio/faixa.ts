// Monta uma faixa longa com várias falas do pacote e os silêncios entre elas.
import type { Clipe } from './indice';
import { duracaoDoPacote, escreverOgg, lerOgg, SILENCIO, type Ogg } from './ogg';
import { bytesDe, guardarFaixa } from './tocar';

/** Uma fala do pacote ou um silêncio em milissegundos. */
export type Parte = Clipe | number;
export type Faixa = { uri: string; ms: number; /** Em que milissegundo começa cada parte. */ ini: number[] };

export async function montarFaixa(nome: string, partes: Parte[]): Promise<Faixa> {
  const lidos = new Map<string, Ogg>(), pacotes: Uint8Array[] = [], ini: number[] = [];
  let amostras = 0, cabeca: Uint8Array | null = null, n = 0;
  for (const p of partes) {
    ini.push(amostras / 48);
    if (typeof p === 'number') { for (let i = Math.round(p / 20); i > 0; i--) { pacotes.push(SILENCIO); amostras += 960; } continue; }
    let o = lidos.get(p.id);
    if (!o) { o = lerOgg(await bytesDe(p)); lidos.set(p.id, o); if (++n % 12 === 0) await new Promise(ok => setTimeout(ok, 0)); }
    cabeca ??= o.cabeca;
    for (const x of o.pacotes) { pacotes.push(x); amostras += duracaoDoPacote(x); }
  }
  if (!cabeca) throw new Error('faixa vazia');
  return { uri: await guardarFaixa(nome, escreverOgg(cabeca, pacotes)), ms: amostras / 48, ini };
}
