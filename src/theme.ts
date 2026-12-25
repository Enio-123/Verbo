// As cores, a letra e o jeito das peças do app inteiro. Quem precisa de uma cor pega daqui, nunca escreve o número.
const ESCURO = {
  fundo: '#1B1410',
  fundo2: '#241B15',
  cartao: '#291F18',
  cartao2: '#352920',
  borda: '#4A3B2F',
  linha: '#3E3128',
  texto: '#FFF5E6',
  mudo: '#C4B4A3',
  fraco: '#8E7C6B',
  desligado: '#3B3027',
  desligadoBeira: '#2A221B',
  ambar: '#FFB020',
  ambarBeira: '#CC7F00',
  ambarEscuro: '#4A3414',
  ambarTexto: '#3A2300',
  destaque: '#FFB020',
  certo: '#5BD08A',
  certoBeira: '#2F9A5C',
  certoFundo: '#1E3A2A',
  certoTexto: '#04170C',
  quase: '#FFD166',
  quaseBeira: '#C99A2C',
  quaseFundo: '#43361A',
  quaseTexto: '#3A2B00',
  errado: '#FF7B6E',
  erradoBeira: '#C74A3D',
  erradoFundo: '#45241F',
  erradoTexto: '#2B0805',
  novo: '#C79BFF',
  veu: 'rgba(0,0,0,0.6)',
};
export type Cores = typeof ESCURO;
export const cor: Cores = { ...ESCURO };

/** Cor de cada parada e de cada atividade: a cor, a beirada de baixo e o que vai escrito em cima. */
export const tons = {
  ambar: ['#FFB020', '#CC7F00', '#3A2300'],
  coral: ['#F4604F', '#BE3D2F', '#FFFFFF'],
  menta: ['#16AE82', '#0B7F5D', '#FFFFFF'],
  ceu: ['#2B9FE6', '#1874B0', '#FFFFFF'],
  uva: ['#9468EC', '#6B43BC', '#FFFFFF'],
  rosa: ['#E8649F', '#B43F75', '#FFFFFF'],
  lima: ['#6FAE1C', '#4F8010', '#FFFFFF'],
} as const;
export type NomeTom = keyof typeof tons;
export type Tom = readonly [string, string, string];
const RODA: NomeTom[] = ['menta', 'ceu', 'uva', 'rosa', 'coral', 'lima'];
export const tomDa = (i: number): Tom => tons[RODA[((i % RODA.length) + RODA.length) % RODA.length]];

/** Mistura duas cores #RRGGBB: `f` é quanto entra da primeira. */
export function mistura(a: string, b: string, f: number) {
  const n = (s: string, i: number) => parseInt(s.slice(1 + i * 2, 3 + i * 2), 16);
  return '#' + [0, 1, 2].map(i => Math.round(n(a, i) * f + n(b, i) * (1 - f)).toString(16).padStart(2, '0')).join('');
}

// Nunito redonda, com o acento russo no meio da vogal (ferramentas: fontes_novas.py)
export const LETRAS = {
  Letra_r: require('../assets/fontes/Nunito_600SemiBold.ttf'),
  Letra_m: require('../assets/fontes/Nunito_700Bold.ttf'),
  Letra_s: require('../assets/fontes/Nunito_800ExtraBold.ttf'),
  Letra_b: require('../assets/fontes/Nunito_900Black.ttf'),
};
export const fonte = { r: 'Letra_r', m: 'Letra_m', s: 'Letra_s', b: 'Letra_b' };
export const raio = { p: 14, m: 18, g: 24, total: 999 };
export const esp = (n: number) => n * 4;

/** Altura da beirada de baixo das peças que afundam. */
export const BEIRA = 4;
const TRACO = 2;
/** Cartão: canto redondo, contorno e a beirada de baixo mais grossa. */
export const peca = (o: { fundo?: string; borda?: string; raio?: number } = {}) => ({
  borderRadius: o.raio ?? raio.g,
  backgroundColor: o.fundo ?? cor.cartao,
  borderWidth: TRACO,
  borderBottomWidth: TRACO + BEIRA,
  borderColor: o.borda ?? cor.borda,
}) as const;
/** O mesmo cartão com o dedo em cima: desce até encostar na beirada, sem empurrar o que está em volta. */
export const afunda = (pressed: boolean) => (pressed ? { transform: [{ translateY: BEIRA }], borderBottomWidth: TRACO, marginBottom: BEIRA } as const : null);
/** Cartão pintado com a cor de uma atividade. */
export const pecaTom = (t: Tom) => peca({ fundo: mistura(t[0], cor.cartao, 0.17), borda: mistura(t[0], cor.cartao, 0.45) });
