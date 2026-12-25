// Falas curtas que a Gota repete em qualquer conversa, em cada língua.
import { ingles } from '../lingua';

const FALAS = {
  denovo: { ru: ['Я не поняла`. Скажи` ещё раз!', 'Não entendi. Diga de novo!'], en: ["Sorry, I didn't get that. Can you say it again?", 'Desculpa, não entendi. Pode dizer de novo?'] },
  alo: { ru: ['Алло`!', 'Alô!'], en: ['Hello?', 'Alô?'] },
  sou: { ru: ['Приве`т! Э`то Го`та.', 'Oi! É a Gota.'], en: ["Hi! It's Gota.", 'Oi! É a Gota.'] },
  alto: { ru: ['Не слы`шу. Гро`мче!', 'Não estou ouvindo. Mais alto!'], en: ["I can't hear you. A little louder, please!", 'Não estou ouvindo. Um pouco mais alto, por favor!'] },
  perdaoEle: { ru: ['Прости`те, я не по`нял.', 'Desculpe, não entendi.'], en: ["Sorry, I didn't catch that.", 'Desculpe, não entendi.'] },
  perdaoEla: { ru: ['Прости`те, я не поняла`.', 'Desculpe, não entendi.'], en: ["Sorry, I didn't catch that.", 'Desculpe, não entendi.'] },
  vinheta: { ru: ['Ра`дио Го`та!', 'Rádio da Gota!'], en: ['Gota Radio!', 'Rádio da Gota!'] },
  fimradio: { ru: ['Ну, пока`!', 'Bom, tchau!'], en: ['See you on the road!', 'A gente se vê na estrada!'] },
  tchau: { ru: ['Ну, пока`!', 'Bom, tchau!'], en: ['Okay, talk to you later. Bye!', 'Tá, a gente se fala. Tchau!'] },
};
export const gotaDiz = (k: keyof typeof FALAS) => { const [ru, pt] = FALAS[k][ingles() ? 'en' : 'ru']; return { ru, pt }; };
export const FALAS_GOTA = FALAS;
