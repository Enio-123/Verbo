// Formato do curso. Acento tônico: escreva ` logo depois da vogal tônica (молоко` -> молоко́).
export type Nivel = 'Alfabeto' | 'A1' | 'A2' | 'B1' | 'B2' | 'C1';

export type Letra = { l: string; som: string; nota?: string; ex: string; exPt: string };
export type Palavra = { ru: string; pt: string; img?: string; alt?: string[] };
export type Frase = { ru: string; pt: string; ruAlt?: string[]; ptAlt?: string[] };
// Lacuna: use ___ no lugar da palavra. A primeira opção é a certa.
export type Lacuna = { ru: string; pt: string; op: string[] };

export type Unidade = {
  id: string;
  nivel: Nivel;
  titulo: string;
  dica: string; // explicação curta de gramática/pronúncia em português
  letras?: Letra[];
  palavras: Palavra[];
  frases: Frase[];
  lacunas?: Lacuna[];
};
