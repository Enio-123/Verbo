// Os arquivos de voz do app numa fila só: primeiro os do russo (com o português e os sons), depois os do inglês, depois as palavras russas ditas por gente de verdade.
import { ARQUIVOS_VOZES, TAMANHO_VOZES, VERSAO_VOZES } from '../dados/vozes';
import { ARQUIVOS_EN, TAMANHO_EN, VERSAO_EN } from '../dados/vozesEn';
import { ARQUIVOS_GENTE, TAMANHO_GENTE, VERSAO_GENTE } from '../dados/vozesGente';

export const ARQUIVOS = [...ARQUIVOS_VOZES, ...ARQUIVOS_EN, ...ARQUIVOS_GENTE];
export const TAMANHO = [...TAMANHO_VOZES, ...TAMANHO_EN, ...TAMANHO_GENTE];
/** Em que posição da fila começam os do inglês e os de gente de verdade: o índice de cada um conta a partir do zero. */
export const INICIO_EN = ARQUIVOS_VOZES.length, INICIO_GENTE = INICIO_EN + ARQUIVOS_EN.length;
/** O nome de cada arquivo no aparelho. Muda junto com o pacote, e assim o velho não é confundido com o novo. */
export const NOMES = [...ARQUIVOS_VOZES.map((_, i) => `${VERSAO_VOZES}-${i}`), ...ARQUIVOS_EN.map((_, i) => `${VERSAO_EN}-e${i}`), ...ARQUIVOS_GENTE.map((_, i) => `${VERSAO_GENTE}-g${i}`)];
