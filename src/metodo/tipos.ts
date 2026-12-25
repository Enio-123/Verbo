// O método: cada unidade tem uma regra que a pessoa descobre sozinha (Decifrar), treina pelo sentido
// (O final decide), entende em cada erro (Por que errei) e prova em frases que nunca viu (Frase inédita).

// Papel de uma palavra na frase, usado para dar cor ao final.
// russo: quem faz, quem recebe, onde, de quem/falta, pra quem, com quem/com quê
// inglês: -s de he, she e it, passado, -ing, mais de um, comparação
export type Papel = 'q' | 'r' | 'o' | 'g' | 'd' | 'c' | 's' | 'v' | 'i' | 'm' | 'k';
export type Pedaco = { t: string; papel?: Papel; destaque?: boolean };

export type Par = { a: Pedaco[]; aPt: string; b: Pedaco[]; bPt: string };
export type Errada = { op: string; porque: string };
export type Sentido = { q: string; ru: Pedaco[]; certo: string; errado: string; porque: string; cenas?: [string, string] };
export type Inedita = { ru: string; pt: string; certa: string; erradas: Errada[] };
export type Leitura = { ru: string; certa: string; erradas: Errada[] };

export type Metodo = {
  id: string;
  pares: Par[];
  pergunta: string;
  certa: string;
  erradas: Errada[];
  dica: string;
  regra: string;
  ponte: string;
  sentidos: Sentido[];
  ineditas: Inedita[];
  leituras: Leitura[];
  porques: string[][]; // porques[lacuna][opção errada]
};
