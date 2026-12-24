import { comCrase } from '../metodo/ler';
import { curso } from '../curso';

// A trilha é a Transiberiana: cada unidade é uma parada de verdade, na ordem do mapa.
// Quilômetros: os do trem Rossiya (Moscou a Vladivostok, 9.259 km), só onde achei a fonte:
// https://legendtour.mn/russia/transsib/trans-siberian-route.shtml
// nome km | fato curto (opcional)
const texto = `
Москва' 0 | A viagem começa na estação Iaroslavski.
Оре'хово-Зу'ево
Петушки' | O nome quer dizer "galinhos". É o destino de um romance famoso, «Москва' — Петушки'».
Влади'мир 209 | Guarda o Portão Dourado, de 1164.
Ковро'в
Вя'зники
Горохове'ц
Дзержи'нск
Ни'жний Но'вгород 461 | Aqui o rio Oká encontra o Volga.
Семёнов | Terra da khokhloma, a pintura dourada em madeira.
Уре'нь
Шаху'нья
Коте'льнич 830
Ки'ров 917 | Terra dos brinquedos de barro de Dymkovo.
Зу'евка
Яр | O nome quer dizer "barranco".
Гла'зов 1125 | O nome vem de глаз, "olho".
Балезино' 1154
Вереща'гино
Менделе'ево | Tem o nome do químico da tabela periódica.
Чайко'вская | Tem o nome do compositor de O Lago dos Cisnes.
Пермь 1397 | Deu nome a um período da história da Terra, o Permiano.
Кунгу'р | Famosa pela caverna de gelo.
Шаля'
Первоура'льск | Perto daqui fica o marco entre a Europa e a Ásia.
Екатеринбу'рг 1778 | A primeira cidade grande do lado asiático.
Богдано'вич
Камышло'в
Та'лица
Тюме'нь 2104 | A primeira cidade russa fundada na Sibéria, em 1586.
Ялу'торовск
Заводоуко'вск
Голышма'ново
Иши'м 2393
Называ'евск 2520 | Parece brincadeira: o nome lembra называ'ть, "dar nome".
Омск 2676 | O trem cruza o rio Irtych.
Кала'чинск
Тата'рск
Бара'бинск 3000 | Três mil quilômetros. Em volta, lagos e estepe.
Карга'т
Чулы'м
Коченёво
Новосиби'рск 3303 | A terceira maior cidade da Rússia, no rio Ob.
Боло'тное | O nome quer dizer "pantanoso".
Юрга'
Тайга' 3532 | O nome é o da própria floresta.
Анже'ро-Су'дженск
Марии'нск 3680
Богото'л 3813
А'чинск 3881
Козу'лька
Красноя'рск 4065 | No rio Ienissei, um dos maiores do mundo.
Уя'р
Заозёрный | O nome quer dizer "além do lago".
Канск
Ила'нский 4344
Ни'жняя По'йма
Тайше'т 4483 | Daqui sai a outra ferrovia gigante, a Baikal-Amur.
Нижнеу'динск 4647 | Aqui é a metade do caminho.
Тулу'н
Зима' 4902 | O nome é igual à palavra "inverno".
Залари'
Черемхо'во
Усо'лье-Сиби'рское
Анга'рск 5113
Ирку'тск 5153 | A última cidade grande antes do Baikal.
Ше'лехов
Слюдя'нка 5279 | A estação é de mármore e fica na beira do Baikal.
Байка'льск
Танхо'й
Ба'бушкин | Parece "da vovó", mas é o sobrenome de um revolucionário.
Ула'н-Удэ' 5609 | Tem a maior cabeça de Lênin do mundo.
Петро'вск-Забайка'льский
Хило'к
Могзо'н 6022
Чита' 6166
Кары'мская 6262
Ши'лка
Черныше'вск
Мого'ча 6876 | Um dos lugares mais frios da linha.
Ерофе'й Па'влович | A estação tem o nome e o patronímico do explorador Khabarov.
Сковородино' 7275
Магдага'чи
Шимано'вск
Свобо'дный | O nome quer dizer "livre".
Белого'рск 7835
Завити'нск
Буре'я
Архара'
Облу'чье
Биробиджа'н 8320 | As placas da estação são em russo e em iídiche.
Хаба'ровск 8493 | Tem o sobrenome do mesmo Khabarov. O trem cruza o rio Amur.
Вя'земский 8621
Бики'н
Лучего'рск
Дальнере'ченск
Лесозаво'дск
Спасск-Да'льний
Сиби'рцево
Уссури'йск 9147
У'гольная | O nome quer dizer "de carvão".
Владивосто'к 9259 | Fim da linha: o oceano Pacífico. O marco da plataforma diz 9288, a conta antiga.
`;

export type Parada = { nome: string; km?: number; fato?: string };
export const PARADAS: Parada[] = texto.trim().split('\n').map(l => {
  const [a, fato] = l.split(' | ');
  const m = a.match(/^(.*?)(?: (\d+))?$/)!;
  return { nome: comCrase(m[1].trim()), km: m[2] ? +m[2] : undefined, fato: fato && comCrase(fato) };
});
export const KM_TOTAL = 9259;
const ordem = new Map(curso.map((u, i) => [u.id, i]));
export const paradaDe = (uid: string): Parada => PARADAS[Math.min(ordem.get(uid) ?? 0, PARADAS.length - 1)];
/** Quilômetros já rodados: o da última parada conhecida até esta unidade. */
export function kmAte(i: number): number {
  for (let k = Math.min(i, PARADAS.length - 1); k >= 0; k--) if (PARADAS[k].km !== undefined) return PARADAS[k].km!;
  return 0;
}
