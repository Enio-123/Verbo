// Desenho da voz: as mesmas palavras, melodias diferentes. As curvas certas saem das gravações (src/dados/curvas.ts).
import { comCrase } from '../metodo/ler';

export type Frase = { id: string; desde: string; ru: string; /** palavra em que a voz muda na pergunta (0 = primeira) */ centro: number; afirma: string; pergunta: string };
export type ComPalavra = { id: string; desde: string; ru: string; centro: number; pt: string };
/** A mesma pergunta com a voz subindo em lugares diferentes. */
export type Foco = { id: string; desde: string; ru: string; pt: string; focos: { i: number; pt: string; ru: string; respPt: string }[] };

export const frasesCurva: Frase[] = ([
  ['a1u1', "Э'то ма'ма", 1, 'É a mamãe.', 'É a mamãe?'],
  ['a1u1', "Ты до'ма", 1, 'Você está em casa.', 'Você está em casa?'],
  ['a1u1', "Всё хорошо'", 1, 'Está tudo bem.', 'Está tudo bem?'],
  ['a1u2', "Э'то твой телефо'н", 1, 'É o seu telefone.', 'É o seu telefone?'],
  ['a1u2', "Он студе'нт", 1, 'Ele é estudante.', 'Ele é estudante?'],
  ['a1u3', "Э'то твоя' сестра'", 2, 'É a sua irmã.', 'É a sua irmã?'],
  ['a1u4', "Ты понима'ешь", 1, 'Você entende.', 'Você entende?'],
  ['a1u4', "Она' говори'т по-ру'сски", 1, 'Ela fala russo.', 'Ela fala russo?'],
  ['a1u5', "Ты сейча'с рабо'таешь", 2, 'Você está trabalhando agora.', 'Você está trabalhando agora?'],
  ['a1u7', "Ты хо'чешь чай", 1, 'Você quer chá.', 'Você quer chá?'],
  ['a1u8', "Вы живёте здесь", 1, 'Vocês moram aqui.', 'Vocês moram aqui?'],
  ['a1u9', "Ты лю'бишь футбо'л", 1, 'Você gosta de futebol.', 'Você gosta de futebol?'],
  ['a1u11', "У тебя' есть соба'ка", 2, 'Você tem cachorro.', 'Você tem cachorro?'],
  ['a1u12', "Сего'дня среда'", 1, 'Hoje é quarta.', 'Hoje é quarta?'],
  ['a1u14', "Ты зна'ешь Анто'на", 1, 'Você conhece o Anton.', 'Você conhece o Anton?'],
  ['a1u15', "Он был до'ма", 2, 'Ele estava em casa.', 'Ele estava em casa?'],
  ['a1u16', "Вы идёте домо'й", 2, 'Vocês estão indo pra casa.', 'Vocês estão indo pra casa?'],
  ['a1u17', "На у'лице хо'лодно", 2, 'Lá fora está frio.', 'Lá fora está frio?'],
  ['a1u19', "Ты обе'даешь до'ма", 2, 'Você almoça em casa.', 'Você almoça em casa?'],
  ['a1u20', "Тебе' нра'вится му'зыка", 1, 'Você gosta da música.', 'Você gosta da música?'],
  ['a1u23', "За'втра бу'дет дождь", 1, 'Amanhã vai chover.', 'Amanhã vai chover?'],
  ['a2u1', "Она' ду'мает о нём", 1, 'Ela pensa nele.', 'Ela pensa nele?'],
  ['a2u8', "Он хо'дит в бассе'йн", 1, 'Ele vai à piscina.', 'Ele vai à piscina?'],
  ['a2u10', "Ты купи'л биле'ты", 1, 'Você comprou as passagens.', 'Você comprou as passagens?'],
  ['a2u11', "Ты позвони'шь ма'ме", 1, 'Você vai ligar pra mamãe.', 'Você vai ligar pra mamãe?'],
  ['a2u13', "Здесь мо'жно фотографи'ровать", 1, 'Aqui pode tirar foto.', 'Aqui pode tirar foto?'],
  ['a2u15', "Апте'ка далеко'", 1, 'A farmácia é longe.', 'A farmácia é longe?'],
  ['b1u2', "Они' уже' ушли'", 2, 'Eles já foram embora.', 'Eles já foram embora?'],
  ['b1u10', "Ты сдал экза'мен", 1, 'Você passou na prova.', 'Você passou na prova?'],
  ['b1u16', "Вы смотре'ли но'вости", 1, 'Vocês viram o jornal.', 'Vocês viram o jornal?'],
] as const).map(([desde, ru, centro, afirma, pergunta], i) => ({ id: `f${i + 1}`, desde, ru: comCrase(ru), centro, afirma, pergunta }));

export const comPalavra: ComPalavra[] = ([
  ['alf3', "Где па'па?", 0, 'Onde está o papai?'],
  ['a1u1', "Как дела'?", 0, 'Como vão as coisas?'],
  ['a1u1', "Как тебя' зову'т?", 0, 'Como você se chama?'],
  ['a1u2', "Что э'то?", 0, 'O que é isto?'],
  ['a1u6', "Ско'лько э'то сто'ит?", 0, 'Quanto custa isto?'],
  ['a1u8', "Где ты живёшь?", 0, 'Onde você mora?'],
  ['a1u16', "Куда' ты идёшь?", 0, 'Pra onde você está indo?'],
  ['a1u19', "Во ско'лько ты встаёшь?", 1, 'A que horas você acorda?'],
  ['a2u7', "Кем ты рабо'таешь?", 0, 'Você trabalha com o quê?'],
  ['a2u9', "Отку'да ты?", 0, 'De onde você é?'],
  ['a2u10', "Что ты де'лал вчера'?", 0, 'O que você fez ontem?'],
  ['a2u12', "Почему' ты смеёшься?", 0, 'Por que você está rindo?'],
  ['b1u2', "Когда' ты придёшь?", 0, 'Quando você chega?'],
] as const).map(([desde, ru, centro, pt], i) => ({ id: `q${i + 1}`, desde, ru: comCrase(ru), centro, pt }));

export const focos: Foco[] = ([
  ['a1u4', "А'нна говори'т по-ру'сски", 'A Anna fala russo', [[0, 'Se é a Anna', "Нет, Ни'на.", 'Não, a Nina.'], [1, 'Se ela fala mesmo', "Да, говори'т.", 'Fala, sim.'], [2, 'Se a língua é russo', "Нет, по-англи'йски.", 'Não, inglês.']]],
  ['a1u9', "Ма'ма лю'бит чай", 'A mamãe gosta de chá', [[0, 'Se é a mamãe', "Нет, па'па.", 'Não, o papai.'], [1, 'Se ela gosta mesmo', "Да, о'чень.", 'Sim, muito.'], [2, 'Se é de chá', "Нет, ко'фе.", 'Não, de café.']]],
  ['a1u15', "Он вчера' был до'ма", 'Ele ontem estava em casa', [[0, 'Se era ele', "Нет, она'.", 'Não, ela.'], [1, 'Se foi ontem', "Нет, сего'дня.", 'Não, hoje.'], [3, 'Se era em casa', "Нет, на рабо'те.", 'Não, no trabalho.']]],
  ['a1u16', "Ты за'втра идёшь на рабо'ту", 'Você amanhã vai pro trabalho', [[0, 'Se é você', "Нет, не я.", 'Não, não sou eu.'], [1, 'Se é amanhã', "Нет, сего'дня.", 'Não, hoje.'], [4, 'Se é pro trabalho', "Нет, в шко'лу.", 'Não, pra escola.']]],
  ['a2u10', "Ни'на купи'ла биле'ты", 'A Nina comprou as passagens', [[0, 'Se foi a Nina', "Нет, Па'вел.", 'Não, o Pavel.'], [1, 'Se ela já comprou', "Да, купи'ла.", 'Comprou, sim.'], [2, 'Se foram as passagens', "Нет, кни'ги.", 'Não, os livros.']]],
  ['b1u2', "Брат прие'хал вчера'", 'O irmão chegou ontem', [[0, 'Se foi o irmão', "Нет, друг.", 'Não, um amigo.'], [1, 'Se ele chegou mesmo', "Да, прие'хал.", 'Chegou, sim.'], [2, 'Se foi ontem', "Нет, сего'дня.", 'Não, hoje.']]],
] as const).map(([desde, ru, pt, fs], i) => ({ id: `o${i + 1}`, desde, ru: comCrase(ru), pt, focos: fs.map(([k, p, r, rp]) => ({ i: k, pt: p, ru: comCrase(r), respPt: rp })) }));

/** Todas as gravações com melodia marcada: chave do clipe, texto, palavra do centro e tipo. */
export type Tom = 'afirma' | 'pergunta' | 'palavra';
export const gravacoes = (): { k: string; ru: string; tom: Tom; centro: number }[] => [
  ...frasesCurva.flatMap(f => [{ k: `${f.id}a`, ru: `${f.ru}.`, tom: 'afirma' as Tom, centro: f.ru.split(' ').length - 1 }, { k: `${f.id}p`, ru: `${f.ru}?`, tom: 'pergunta' as Tom, centro: f.centro }]),
  ...comPalavra.map(f => ({ k: f.id, ru: f.ru, tom: 'palavra' as Tom, centro: f.centro })),
  ...focos.flatMap(f => f.focos.map((x, j) => ({ k: `${f.id}${'abc'[j]}`, ru: `${f.ru}?`, tom: 'pergunta' as Tom, centro: x.i }))),
];
