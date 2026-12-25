// As cores, a letra e o jeito das peças do app inteiro. Quem precisa de uma cor pega daqui, nunca escreve o número.
import { Platform } from 'react-native';

const NOITE = {
  fundo: '#1B1410',
  fundo2: '#241B15',
  cartao: '#2B2019',
  cartao2: '#372A21',
  borda: '#4A3B2F',
  linha: '#3E3128',
  texto: '#FFF5E6',
  mudo: '#C4B4A3',
  fraco: '#8E7C6B',
  desligado: '#3B3027',
  trancado: '#231B15',
  certo: '#5BD08A',
  certoFundo: '#1E3A2A',
  certoTexto: '#04170C',
  quase: '#FFD166',
  quaseFundo: '#43361A',
  quaseTexto: '#3A2B00',
  errado: '#FF7B6E',
  erradoFundo: '#45241F',
  erradoTexto: '#2B0805',
  novo: '#C79BFF',
  veu: 'rgba(0,0,0,0.6)',
  // sombras das peças: um brilho por dentro em cima, uma sombra por dentro embaixo e a sombra macia no chão
  sombra: 'inset 0px 2px 2px rgba(255,255,255,0.13), inset 0px -7px 12px rgba(0,0,0,0.2), 0px 7px 16px rgba(0,0,0,0.3)',
  sombraFunda: 'inset 0px 3px 7px rgba(0,0,0,0.38), inset 0px -1px 1px rgba(255,255,255,0.08)',
};
export type Cores = typeof NOITE & typeof RUSSO_NOITE;
const DIA: typeof NOITE = {
  fundo: '#FFFFFF',
  fundo2: '#FFFFFF',
  cartao: '#FFFFFF',
  cartao2: '#F8F1E7',
  borda: '#E6DCCF',
  linha: '#EDE5DA',
  texto: '#41342A',
  mudo: '#7B6C5D',
  fraco: '#A29382',
  desligado: '#ECE4D9',
  trancado: '#F1EBE2',
  certo: '#1E9E5A',
  certoFundo: '#DDF6E6',
  certoTexto: '#FFFFFF',
  quase: '#B07B00',
  quaseFundo: '#FFF1CC',
  quaseTexto: '#FFFFFF',
  errado: '#D9473A',
  erradoFundo: '#FFE5E1',
  erradoTexto: '#FFFFFF',
  novo: '#8A45E0',
  veu: 'rgba(52,38,26,0.5)',
  sombra: 'inset 0px 2px 2px rgba(255,255,255,0.95), inset 0px -7px 12px rgba(122,84,40,0.09), 0px 6px 16px rgba(110,76,38,0.19)',
  sombraFunda: 'inset 0px 3px 7px rgba(110,76,38,0.2), inset 0px -1px 1px rgba(255,255,255,0.9)',
};
// Cada língua tem a sua cor: russo laranja, inglês azul.
const RUSSO_NOITE = { marca: '#FFB020', marcaBeira: '#CC7F00', marcaFundo: '#4A3414', marcaTexto: '#3A2300', destaque: '#FFB020', sombraCheia: 'inset 0px 3px 3px rgba(255,255,255,0.5), inset 0px -8px 12px rgba(120,50,0,0.28), 0px 8px 16px rgba(0,0,0,0.3)' };
const RUSSO_DIA: typeof RUSSO_NOITE = { marca: '#FFB020', marcaBeira: '#E59A0C', marcaFundo: '#FFF0D2', marcaTexto: '#3A2300', destaque: '#A66300', sombraCheia: 'inset 0px 3px 3px rgba(255,255,255,0.55), inset 0px -8px 12px rgba(150,70,0,0.24), 0px 7px 15px rgba(150,90,10,0.3)' };
const INGLES_NOITE: typeof RUSSO_NOITE = { marca: '#2096DF', marcaBeira: '#1874B0', marcaFundo: '#17364B', marcaTexto: '#FFFFFF', destaque: '#5FBBF3', sombraCheia: 'inset 0px 3px 3px rgba(255,255,255,0.42), inset 0px -8px 12px rgba(0,42,92,0.3), 0px 8px 16px rgba(0,0,0,0.3)' };
const INGLES_DIA: typeof RUSSO_NOITE = { marca: '#2096DF', marcaBeira: '#2B8FCB', marcaFundo: '#DDF0FC', marcaTexto: '#FFFFFF', destaque: '#1273AD', sombraCheia: 'inset 0px 3px 3px rgba(255,255,255,0.5), inset 0px -8px 12px rgba(0,52,112,0.24), 0px 7px 15px rgba(18,90,140,0.3)' };

export type Lingua = 'ru' | 'en';
export const cor: Cores = { ...NOITE, ...RUSSO_NOITE };
export const tema = { claro: false, lingua: 'ru' as Lingua };
/** Troca o fundo e a cor da língua. Quem chama desenha o app de novo do zero. */
export function vestir(claro: boolean, lingua: Lingua) {
  tema.claro = claro; tema.lingua = lingua;
  Object.assign(cor, claro ? DIA : NOITE, lingua === 'en' ? (claro ? INGLES_DIA : INGLES_NOITE) : claro ? RUSSO_DIA : RUSSO_NOITE);
}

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
export const raio = { p: 17, m: 22, g: 26, total: 999 };
export const esp = (n: number) => n * 4;

// O Android 8 não desenha sombra colorida: lá a peça ganha um contorno, senão some no fundo claro.
const SEM_SOMBRA = Platform.OS === 'android' && Number(Platform.Version) < 28;
const contorno = () => (SEM_SOMBRA ? { borderWidth: 2, borderColor: cor.borda } : null);
/** Cartão estufado, de sombra macia. */
export const peca = (o: { fundo?: string; raio?: number } = {}) => ({ borderRadius: o.raio ?? raio.g, backgroundColor: o.fundo ?? cor.cartao, boxShadow: cor.sombra, ...contorno() }) as const;
/** Peça cheia de cor: botão, pedra da trilha, faixa da parada. */
export const pecaCheia = (o: { fundo?: string; raio?: number } = {}) => ({ borderRadius: o.raio ?? raio.g, backgroundColor: o.fundo ?? cor.marca, boxShadow: cor.sombraCheia }) as const;
/** Lugar fundo, onde a pessoa escreve ou põe alguma coisa. */
export const pecaFunda = (o: { fundo?: string; raio?: number } = {}) => ({ borderRadius: o.raio ?? raio.m, backgroundColor: o.fundo ?? cor.cartao2, boxShadow: cor.sombraFunda, ...contorno() }) as const;
/** Anel por dentro da peça marcada, sem mudar o tamanho dela. */
export const anel = (c: string, grosso = 3) => ({ outlineWidth: grosso, outlineColor: c, outlineStyle: 'solid', outlineOffset: -grosso }) as const;
/** A peça com o dedo em cima encolhe um pouco, feito massinha. */
export const afunda = (pressed: boolean, quanto = 0.96) => (pressed ? ({ transform: [{ scale: quanto }] } as const) : null);
