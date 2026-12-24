// Diz um lance de xadrez em russo.
import type { Quem } from '../audio/indice';
import { lanceRu } from '../conteudo/xadrez';
import { falarAteOFim } from '../telas/papo';

/** Texto do lance sem xeque nem mate, que são ditos à parte. */
export const textoLance = (san: string) => lanceRu(san.replace(/[+#]$/, ''));
export async function dizerLance(san: string, quem: Quem = 'gota', aoPalavra?: (i: number) => void) {
  await falarAteOFim(textoLance(san), { quem, aoPalavra });
  if (san.endsWith('#')) await falarAteOFim('Мат!', { quem: 'gota' }); else if (san.endsWith('+')) await falarAteOFim('Шах!', { quem: 'gota' });
}
