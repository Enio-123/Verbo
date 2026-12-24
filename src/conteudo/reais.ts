import { comCrase } from '../metodo/ler';

// Frases, palavras e sons ditos por gente de verdade, cortados dos 4 vídeos que o Enio mandou.
// As gravações são dos canais: servem só para este app, que é dele e da irmã. Se um dia o app for publicado, elas saem.
// Cada linha: russo | português | quem fala | vídeo | gravação normal | gravação devagar
export const VIDEOS: Record<string, string> = {"f1": "Frases úteis em russo com pronúncia nativa", "f2": "25 frases essenciais em russo para iniciantes", "a1": "Letras russas, aula 1", "a2": "Letras russas, aula 2"};
export const PESSOAS: Record<string, string> = { ana: 'Anastasía', dmi: 'Dmitri' };

const frases = `
@Cumprimentar
Приве'т | Oi | ana | f1 | 2575910bc012af6b | 9767c4c5f94a8a4c
До'брое у'тро | Bom dia (de manhã) | ana | f1 | db976e0049d545b6 | 4fa1d2b11fb4388d
До'брый день | Boa tarde (do meio-dia até umas 5) | ana | f1 | 87f2dbca4cf3e11f | 80db9dfa018e042e
До'брый ве'чер | Boa noite (quando você chega) | ana | f1 | 1491446851f61342 | 33d7326dbf8d20e7
@Se despedir
До'брой но'чи | Boa noite (na hora de dormir) | ana | f1 | b9528488d067f2f3 | 2bc3f56829d754fd
Споко'йной но'чи | Boa noite, durma bem | ana | f1 | 57ffe3c758bf5fa2 | d3c681b1f4b6c84b
Пока' | Tchau | ana | f1 | 4a0f4a9a92b1d651 | 04aca55cdd12a1ba
Уви'димся | A gente se vê | ana | f1 | bcec5385ff9054be | 2aa3681aa198c830
До ско'рого | Até logo | ana | f1 | e4a54a3ee1bcbb06 | ca97ebcf86a5d1b7
До свида'ния | Até logo (respeitoso) | ana | f1 | fab3a4d7aef36d3f | 4cb4eac8da29d110
До за'втра | Até amanhã | ana | f1 | 7a1bb9543bad7cea | cdd43370b16879c4
@Perguntar como vai
Как дела'? | Como vai? | ana | f1 | daab498fceca549c | 253520af6cd596e8
Хорошо' | Bem | ana | f1 | b202d18e2f804ad3 | bd8ea8699d420960
Пло'хо | Mal | ana | f1 | 429e9fb4f493358c | c5ddc165e37aa936
О'чень хорошо' | Muito bem | ana | f1 | 0dfa4fc6794e1618 | 143f6ba3f92bb227
О'чень пло'хо | Muito mal | ana | f1 | 825c748588a64486 | 7cbc76ddf519d17d
Бо'лее и'ли ме'нее | Mais ou menos | ana | f1 | cdb24737573383fc | 8168dff80a3b10ec
А у тебя'? | E você? | ana | f1 | 37a29bd172b6d860 | 35395de819d47efd
А у вас? | E o senhor? E a senhora? | ana | f1 | da35d322bdaa71a7 | acaf541418c5f61a
@Falar e entender
Вы говори'те по-португа'льски? | O senhor fala português? | ana | f1 | a9355b4772a4365c | 6146f37df9bdfd59
Ты говори'шь по-португа'льски? | Você fala português? | ana | f1 | 00d551940ba306a9 | 956f713f0fefcec5
Вы говори'те по-англи'йски? | O senhor fala inglês? | ana | f1 | 454bc19e80aac20f | 03ce31249605145a
Ты говори'шь по-англи'йски? | Você fala inglês? | ana | f1 | 94768e65f5480b3b | c26edd5e82f5e729
Да | Sim | ana | f1 | e30d3715a0646836 | 28ae8a71090870dc
Нет | Não | ana | f1 | 518d07b025b7baa5 | a87f508749b76de5
Я говорю' по-португа'льски | Eu falo português | ana | f1 | d2e98b523d6e35d6 | bc7fe5cd7248a79f
Я не говорю' по-ру'сски | Eu não falo russo | ana | f1 | 98a5c3cb93bdf5a6 | 7f7d18367f68662d
Я не понима'ю | Não entendo | ana | f1 | eacacf83fa24b1af | 9de49c601ff09e6f
Мо'жешь повтори'ть, пожа'луйста? | Você pode repetir, por favor? | ana | f1 | 185d660f9dad7360 | 6d9725cf780d5906
Мо'жете повтори'ть, пожа'луйста? | O senhor pode repetir, por favor? | ana | f1 | b57b5edd589c5164 | 41ce0228cf667a0c
Что зна'чит? | O que quer dizer? | ana | f1 | 1d5cdf31590869ad | 2834694e02855e31
Что? | O quê? | ana | f1 | 38dfd6de3fcdb4be | 9e77a0ebb6de5932
Я зна'ю | Eu sei | ana | f1 | a2bfe623c7284964 | 5abc883fe93c2f9b
Я не зна'ю | Eu não sei | ana | f1 | e34a57c03f67688d | 738785e618e7950e
@Educação
Извини'те | Desculpe (respeitoso) | ana | f1 | 6ca64aa59cd43104 | 42c666d71e919beb
Извини' | Desculpa (entre amigos) | ana | f1 | de8a950a8dacbafc | 62a3a8db8bb7d967
Пожа'луйста | Por favor | ana | f1 | de9d4f5b559a4313 | e1d80ea81ffa2f8c
Спаси'бо | Obrigado, obrigada | ana | f1 | 4bcbb0db1115fb92 | 001f119e3da6a55c
Не' за что | De nada | ana | f1 | 6ef473447b6e1ba0 | 5f8df7c2ce0a19d4
@Se apresentar
Как вас зову'т? | Como o senhor se chama? | ana | f1 | e4ee093f759d93fd | 9b1cbcaf91f145df
Как тебя' зову'т? | Como você se chama? | ana | f1 | 61317cb236481e13 | db854c866f704a11
Меня' зову'т | Eu me chamo | ana | f1 | 976e5c25ac555a7b | 0930e24b6397daf0
О'чень прия'тно | Muito prazer | ana | f1 | 114a3a2e67cc33cf | c06d6035f2d06333
Ско'лько тебе' лет? | Quantos anos você tem? | ana | f1 | 78085fa5ad7c7caf | 28f6b075a94da0be
Ско'лько вам лет? | Quantos anos o senhor tem? | ana | f1 | 94ac684ec9d79005 | 7cc5ef02b4d27f64
Мне два'дцать оди'н год | Eu tenho vinte e um anos | ana | f1 | c7f80e9a3b10f6ff | 
Мне три'дцать оди'н год | Eu tenho trinta e um anos | ana | f1 | bb647b1fbda139a9 | 
Мне со'рок оди'н год | Eu tenho quarenta e um anos | ana | f1 | 06aae17d1ec8ae29 | 
Мне шестьдеся'т два го'да | Eu tenho sessenta e dois anos | ana | f1 | f4f58f3b1a0f7fe2 | 
Мне пятьдеся'т три го'да | Eu tenho cinquenta e três anos | ana | f1 | 6e711a1682bb441e | 
Мне со'рок четы'ре го'да | Eu tenho quarenta e quatro anos | ana | f1 | 3440341d3a28d80f | 
@Mostrar e perguntar
Вот ваш ко'фе | Aqui está o seu café | ana | f1 | d1ef283dbd035efc | a4ac7cd6fafe6f33
Вот мой па'спорт | Aqui está o meu passaporte | ana | f1 | de8dbeaaad9c2299 | 94c704fd0258fb7d
Вот мои' докуме'нты | Aqui estão os meus documentos | ana | f1 | bd12f76f76ee0dbd | 8c806ba43c6d1e02
Что э'то? | O que é isso? | ana | f1 | b0c13962931d4fb4 | bdc02086a37fb3a5
Кто э'то? | Quem é? | ana | f1 | cb33809bd55f2328 | c669a40998658192
Как э'то называ'ется? | Como se chama isso? | ana | f1 | 4f49f0f418908143 | 680b8267675d1a32
Как сказа'ть по-ру'сски? | Como se diz em russo? | ana | f1 | 02953969dee21238 | f289c7c49d4f2cca
Как по-ру'сски бу'дет? | Como fica em russo? | ana | f1 | b59c835ba7ff584e | b490ca59ea10a759
Ско'лько сто'ит? | Quanto custa? | ana | f1 | 6c4a7aec3924366c | 90e58b5b8f7d9752
@Pedir ajuda e se achar
Мо'жешь мне помо'чь? | Você pode me ajudar? | ana | f1 | bc96cecda4fc0e3a | 49fcfda501fd9e3a
Мо'жете мне помо'чь? | O senhor pode me ajudar? | ana | f1 | fe6c0869b7790757 | 3fbfb4d45f92e754
Помоги'те! | Socorro! Me ajudem! | ana | f1 | ffae8c0fdf7b3c84 | d62bf338cd1dd24a
Где нахо'дится? | Onde fica? | ana | f1 | eab10e5547b32b77 | 244acc9c975c421b
Где? | Onde? | ana | f1 | a0efedfb22e064c8 | ff04d1c79b968c6e
Где мой ко'фе? | Cadê o meu café? | ana | f1 | 53eabdac359f027b | febf8ae80fde6d07
Где моё такси'? | Cadê o meu táxi? | ana | f1 | 5a7a72650263c02d | e6e9c7c4f12c5944
Где ты? | Cadê você? | ana | f1 | 15b85632007c5ea4 | 427895d5193b2c74
Где я? | Onde eu estou? | ana | f1 | da086acdf58df53e | 
@Outra pessoa falando
Приве'т | Oi | dmi | f2 | 448b64c4b16967df | 
До'брое у'тро | Bom dia (de manhã) | dmi | f2 | 3c071be1a93a4f91 | 
До'брый ве'чер | Boa noite (quando você chega) | dmi | f2 | 4142625053ed8be3 | 
Меня' зову'т Дми'трий | Eu me chamo Dmitri | dmi | f2 | 9c5c8d4b0f996405 | 
О'чень прия'тно | Muito prazer | dmi | f2 | f580fbc64681ba8a | 
Большо'е спаси'бо | Muito obrigado, muito obrigada | dmi | f2 | 1c98bfae4e2e19cd | 
Ско'лько э'то сто'ит? | Quanto custa isso? | dmi | f2 | 81153ccd585cb988 | 
Как дела'? | Como vai? | dmi | f2 | 29a46c2d4938f773 | 
Норма'льно | Normal, tudo certo | dmi | f2 | 1d0fa9465cf5288d | 
Пока' | Tchau | dmi | f2 | 6fab68c6e6a5e80a | 
До свида'ния | Até logo (respeitoso) | dmi | f2 | 0840230b8d9b9b85 | 
@Só com a voz do app
Здра'вствуйте | Olá (respeitoso) | - | - |  | 
Отку'да вы? | De onde o senhor é? | - | - |  | 
Я из Брази'лии | Eu sou do Brasil | - | - |  | 
Говори'те ме'дленнее, пожа'луйста | Fale mais devagar, por favor | - | - |  | 
`;

const palavras = `
такт | compasso | ana | a1 | 0c8a64623e693c5a | 
те'ма | tema | ana | a1 | ec0291888b3fe105 | cafa26d07252647c
коме'та | cometa | ana | a1 | 908a45631cc2dd4b | a1bfc127c7f610cf
кот | gato | ana | a1 | 73f344912cefdac9 | ccf8a9f303712fb4
кака'о | cacau | ana | a1 | 0a6f60ed100fd550 | af49a0119634a3a7
тома'т | tomate | ana | a1 | b5d33de772d03217 | 5b66e840058c4e22
мака'ка | macaco | ana | a1 | ce1b1d26c7e69f75 | 1f9a995f89695301
ата'ка | ataque | ana | a1 | be183773cbb0267b | 7c30e7ccaa8323d3
ко'ма | coma | ana | a1 | 1a242751e593980e | 24cf781fcfe66289
ра'ма | moldura | ana | a1 | e7187cd328e206cc | 
ром | rum | ana | a1 | 313bf6cd39676897 | 
мо'ре | mar | ana | a1 | 720b5690ec7e903d | 0674622764c5861e
рок | rock | ana | a1 | f2a7bf132bb8e10c | 4b4496482aa6e0f9
кора' | casca de árvore | ana | a1 | 2f9e694d294183a3 | c243e2585142184c
мото'р | motor | ana | a1 | 95b4e5e69063f243 | 98bcd2ae5fb0d552
метро' | metrô | ana | a1 | d5d25707d45ec877 | b467056c7f39a1fa
ка'рта | mapa | ana | a1 | 559679a71ce8f49b | 43bf4e6161ecc909
ма'рка | selo; marca | ana | a1 | e89891f76272d719 | aad85c34ee0daa4a
теа'тр | teatro | ana | a1 | 5f3764e9b202b04e | d99373234014d98b
ра'са | raça | ana | a1 | b948b07fe1dae302 | b167e2c6257cc2c5
тест | teste | ana | a1 | 44c441e9b9daf2e0 | cc3ae1ce6b8bc571
текст | texto | ana | a1 | afefaf902d732c6d | 79b3f17ce80d45e0
се'кта | seita | ana | a1 | 80ec0d0c328dfc6c | bd2cf9a8056c2a2b
секре'т | segredo | ana | a1 | 686324619b7e6cd9 | 6f254b9c3987248e
но'та | nota musical | ana | a1 | be8e7c40af3c201e | 5cafb6e1648d111a
моме'нт | momento | ana | a1 | 9a09d2d7336aef38 | 2cd6e4e7fcaf33f0
сона'та | sonata | ana | a1 | 98ad9d066ead3237 | bd9c8401d69c7ce5
танк | tanque de guerra | ana | a1 | 5fdf4b528cda549e | 8f00721de26a0eb0
рестора'н | restaurante | ana | a1 | 1604ad945383eed7 | 6f866c229bd5b680
но'рма | norma | ana | a1 | 97d47b3001bfd23f | 7f9cedf224874414
ка'ктус | cacto | ana | a1 | 2a10936430aa2d53 | 0b502921009af0ec
Ура'н | Urano | ana | a1 | fef2971c939254a7 | be36ef2ed57325e4
комму'на | comuna | ana | a1 | ac9c8178c6a38239 | 9b7356235bfa6ce0
мута'нт | mutante | ana | a1 | 63f5515634320109 | fe978cb25cf5df55
ро'утер | roteador | ana | a1 | 44dcaa4b156e43a9 | 
такси' | táxi | ana | a1 | 1bf056136d8fb8b5 | eb5ba630fd2949b9
Аме'рика | América | ana | a1 | 8af91bf9d3178d11 | a4ff2c10f5130218
систе'ма | sistema | ana | a1 | 226a801ebf4481b1 | 689f52268c0dd424
То'кио | Tóquio | ana | a1 | c15e4c2475b704b7 | 96dcdbf1b0b636d5
ми'стер | mister (senhor) | ana | a1 | 9fd93456e1f84c21 | b0f033f22596690f
Ме'ксика | México | ana | a1 | 7366e3a58cdf0955 | 0fd8b834f30c7332
моти'в | motivo | ana | a1 | 852f12eaee691e69 | 
витри'на | vitrine | ana | a1 | 63ff4322586856c5 | 4512d1148a9248d2
вино' | vinho | ana | a1 | 559b31da834598fb | 2a7707a359ab307d
ви'рус | vírus | ana | a1 | e35d04efd3969421 | a03ecf9968fa8e99
ки'ви | kiwi | ana | a1 | 5d18bbbfea68a42f | f407c2ff212c51c5
Москва' | Moscou | ana | a1 | ddfe76d6881da3a8 | acbc51721e4376b7
хара'ктер | temperamento | ana | a1 | de1b957beff137f3 | 905fa79e7764e256
мона'рх | monarca | ana | a1 | 1825202a2f8aee4d | 11f1b1ce9bac0890
ха'ос | caos | ana | a1 | 5be90dc85b3a3cc9 | 474780a2da9a1496
Хироси'ма | Hiroshima | ana | a1 | c2918cc3e55f86ad | aad08bdce2561d85
те'хника | técnica; aparelhos | ana | a1 | c86fa6bcbc8c70a0 | e0de5afd7e6ec4de
Интерне'т | internet | ana | a2 | 5a3207ba35b991e8 | 
карто'н | papelão | ana | a2 | 5a6fe65b71f60add | 
карикату'ра | caricatura | ana | a2 | 483be5bf457e3bb7 | 
ко'смос | cosmos | ana | a2 | b668d72ff059c6d4 | 
хор | coral (de cantores) | ana | a2 | 8115976ccdfdeed0 | 
ми'нимум | mínimo | ana | a2 | a4da69e3f0d87c67 | 
Веро'на | Verona | ana | a2 | 6c5bd988103c6599 | 
ма'ксимум | máximo | ana | a2 | 7d62d278f5fb598b | 
Мари'я | Maria | ana | a2 | 278d61fd57e687a7 | 
ма'ния | mania | ana | a2 | 62d8f76b9d580de4 | 42eca10fb599a561
На'рния | Nárnia | ana | a2 | c21842805830d518 | 82fd2d54ba72298e
Росси'я | Rússia | ana | a2 | ff7151aabb8013a1 | 2395c0751e65d8c7
Яку'тия | Iacútia (região da Rússia) | ana | a2 | f49129a220d28e7e | c2ed97f70d7cc907
ю'мор | humor | ana | a2 | 72d9e6f42a9e048d | bb94bb3b1d67b109
юри'ст | advogado | ana | a2 | f666caf8395651e2 | 3587014780760fb9
Мю'нхен | Munique | ana | a2 | 7b8c8800fef3b307 | fe7e48b8281b9f3d
э'ра | era | ana | a2 | 3341b21b27b2f6eb | 80aa9b868ba7b990
кано'э | canoa | ana | a2 | 0bee1c7ae313b206 | e397818572a3704b
эконо'мика | economia | ana | a2 | f626d27a65229aa1 | de3ea589c1c8c58c
экономи'ст | economista | ana | a2 | ce980eb85e75118d | a97ded4321e6f264
э'хо | eco | ana | a2 | a086d53e973dc409 | 291bd88cf0448445
актёр | ator | ana | a2 | d6aa4b2c094b3b5c | 25d898b731d3368a
стартёр | motor de arranque | ana | a2 | aab4146ddf7f05b7 | 9c4a7398bf4cceb2
тётя | tia | ana | a2 | 2ff81ec309000f74 | bfce090b9d51e275
моё | meu (coisa neutra) | ana | a2 | aed0de530009c703 | 
её | dela | ana | a2 | 072da8517f044546 | 00b79cd9f49280dd
`;

// Pares de sílabas da aula de letras: som duro e som mole, Ы e И.
const pares = `
а я ana 7a92500f79d0e784 67dcca05e92137bb
ам ям ana ee9d52f36384b8aa e4a5f93961dfef92
ан ян ana 4871217abe22e1d4 fcfbcda4061572ef
ас яс ana d7015f30f67ee7bd 1a282eafd736cf9b
ар яр ana 937f39437b2954c3 876ccbc35d77339a
ма мя ana f4b0fed26fe4626a dff7e6f12c67767a
та тя ana d11587279ffa034c 96a1950aec026cb0
на ня ana 5c3525b51a1ea044 e1fe3f0c47042708
ра ря ana 98e0e1a7b533214b 6f7d6e3ec643c870
у ю ana db9894e7dbd09b22 ad305389e1be25ca
ум юм ana 3f231320cc7e1ff4 7f3752e13be8191f
ун юн ana 40fd0f4179a2767d 42116eab4d108e09
ус юс ana d3bb95a5aabdf4d0 8b4866aa8637f9e5
му мю ana 1f377ead18e03d34 fb12d55b534a014a
ну ню ana 725afdaa3c97f597 4bd239e8be683a38
ту тю ana ab75e5b671c98838 73e7a4999bc51b16
су сю ana 35a36407ec78caa8 db243576f78393a1
ру рю ana 0fa97fc4cde4fd1a 828f46c8e18c3f0f
эм ем ana ee76f7b8edc257f8 c434f2472385d783
эс ес ana e4b5ddb4ec50e059 46baca6db323b28e
мэ ме ana 11e1f51add0d10c3 c428a9470b3c08bd
тэ те ana c8ea75f17959ed55 2fa7f46144e7463d
сэ се ana 7655c98b40a8b713 5505ab15396826f6
рэ ре ana dc472fce986b0e62 e6e7612a6fd9a749
о ё ana 59937f3204039fd9 113e03e3195846b0
мо мё ana a959eeac0889303c 9252df8537753b69
но нё ana 4cc8c1dbeefe3139 51203248f5f93ce7
то тё ana 616d518ab5177895 e1e27e6a86d93f9c
со сё ana a940db48fcd4099e 07d7c2e7e0f8452f
ро рё ana ca9cbbb1b8a64ea3 5f3e4901374b5a69
ы и ana fda34f553b970efa 38dfb7a14f53e8ae
мы ми ana 964a6d70b56fb0a7 4fa0ddf0f0ddb7fd
ны ни ana 301b0ada1519b912 13348999a3e2663e
ты ти ana f98f845a5938ee79 b7f413961261aa43
сы си ana 932005a118232f1a 4b7a2ebee6c7be69
ры ри ana 5f62b61538e496a2 f50929c02c616fd1
`;

export type Real = { ru: string; pt: string; v: string; f: string; normal?: string; lento?: string };
export type GrupoReal = { id: string; titulo: string; itens: Real[] };
export type ParReal = { a: string; b: string; v: string; ha: string; hb: string };

const le = (l: string): Real => { const [ru, pt, v, f, n, d] = l.split(' | '); return { ru, pt, v, f, normal: n?.trim() || undefined, lento: d?.trim() || undefined }; };

export const gruposReais: GrupoReal[] = [];
for (const l of comCrase(frases).trim().split('\n')) {
  if (l[0] === '@') gruposReais.push({ id: `r${gruposReais.length + 1}`, titulo: l.slice(1), itens: [] });
  else gruposReais[gruposReais.length - 1].itens.push(le(l + ' '));
}
export const palavrasReais: Real[] = comCrase(palavras).trim().split('\n').map(l => le(l + ' '));
export const paresReais: ParReal[] = pares.trim().split('\n').map(l => { const [a, b, v, ha, hb] = l.split(' '); return { a, b, v, ha, hb }; });
