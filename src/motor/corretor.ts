// Corretor de russo que funciona sem internet: só aponta o que as formas do dicionário provam que está errado.
import { comumEn, type Tema } from '../ingles/corretor';
import type { Papel } from '../metodo/tipos';
import { procurar, simples, type Lema } from './lexico';
import { comAcento } from './texto';

/** Uma troca na fala: posição da palavra, o que saiu, o certo, o motivo e o final envolvido. */
export type Conserto = { i: number; de: string; para: string; porque: string; papel?: Papel; /** em inglês, o tipo do erro */ tema?: Tema };
type Leitura = { lema: Lema; forma: number };
type Palavra = { w: string; ls: Leitura[]; nome: Leitura[]; adj: Leitura[]; verbo: Leitura[]; /** nome de gente ou de lugar */ proprio: boolean; talvez: boolean };

const NOM = 0, GEN = 1, DAT = 2, ACC = 3, INS = 4, LOC = 5;
const CASO: Papel[] = ['q', 'g', 'd', 'r', 'c', 'o'];
const PREP: Record<string, number[]> = {
  в: [LOC, ACC], во: [LOC, ACC], на: [LOC, ACC], с: [INS, GEN, ACC], со: [INS, GEN, ACC], у: [GEN], из: [GEN], изо: [GEN], от: [GEN], до: [GEN], для: [GEN], без: [GEN], после: [GEN], около: [GEN], кроме: [GEN], вместо: [GEN], против: [GEN],
  к: [DAT], ко: [DAT], о: [LOC, ACC], об: [LOC, ACC], обо: [LOC, ACC], при: [LOC], над: [INS], перед: [INS], между: [INS, GEN], за: [ACC, INS], под: [ACC, INS], через: [ACC], про: [ACC],
};
const MOVE = new Set('идти ехать ходить ездить пойти поехать прийти приехать лететь полететь бежать побежать войти зайти сходить съездить вернуться положить поставить повесить переехать заехать выйти отправиться прилететь'.split(' '));
const ATINGE = new Set('любить читать видеть хотеть пить есть купить покупать знать смотреть слушать писать делать брать взять дать учить изучать понимать помнить искать найти готовить открыть открывать закрыть закрывать ждать спросить встретить встречать забыть выучить прочитать написать сделать приготовить посмотреть послушать увидеть съесть выпить мыть чистить рисовать продавать продать потерять носить держать строить получить получать заказать включить выключить'.split(' '));
const PESSOA: Record<string, number> = { я: 1, ты: 2, он: 3, она: 3, оно: 3, мы: 4, вы: 5, они: 6 };
const NO_MEIO = new Set('не тоже очень уже ещё еще всегда часто иногда редко обычно никогда сейчас сегодня завтра вчера хорошо плохо немного чуть-чуть там тут здесь только просто много мало'.split(' '));
const DOIS = new Set(['два', 'две', 'три', 'четыре']);
const CINCO = new Set('пять шесть семь восемь девять десять одиннадцать двенадцать тринадцать четырнадцать пятнадцать шестнадцать семнадцать восемнадцать девятнадцать двадцать тридцать сорок пятьдесят шестьдесят семьдесят восемьдесят девяносто сто много мало сколько несколько'.split(' '));
const BASE = { m: 0, f: 6, n: 12 } as const;
const VERBO_ESTADO = new Set(['быть']);
const FICA = new Set('жить работать учиться сидеть лежать стоять отдыхать находиться быть'.split(' '));
const VAI = new Set('идти пойти поехать ехать прийти приехать'.split(' '));
// «на» com o final de onde está também é o veículo (е`ду на авто`бусе), então só vale com quem vai a pé, e não com chuva, filme ou aula, que também «идут»
const A_PE = new Set('идти пойти прийти'.split(' ')), ANDA_SOZINHO = new Set('снег дождь фильм урок спектакль концерт игра матч'.split(' '));
const TEMPO = new Set('понедельник вторник среда четверг пятница суббота воскресенье час раз день год неделя минута утро вечер время месяц зима лето осень весна ночь секунда праздник выходной начало конец свадьба убыток'.split(' '));
const DENTRO = new Set('поезд машина автобус вагон метро такси самолёт трамвай троллейбус время лес дождь снег'.split(' '));
const MEU = /^(мо|тво|сво)(й|я|е|и|его|ей|ему|ю|ем|им|их|ими)$/; // мой também é "lave", do verbo мыть
const FORA_NUMERO = new Set(['плюс', 'минус', 'килограмм', 'грамм', 'раз', 'человек', 'тысяча', 'миллион', 'сто', 'шах', 'мат']);
/** «ваго`н пять, ме`сто трина`дцать»: aqui o número dá nome à coisa de antes, não conta a de depois. */
const NUMERADO = /^(вагон|место|дом|квартира|комната|номер|автобус|трамвай|кабинет|урок|этаж|платформа|путь|поезд|рейс|выход|билет|страница|глава|класс|группа|зал|ряд)$/;

// Nomes que não estão no dicionário do app e que um brasileiro diz o tempo todo. Mudam como qualquer palavra: Форталеза, в Форталезе.
const LUGARES = 'форталеза сальвадор куритиба манаус натал терезина белен гояния флорианополис кампинас сантос сантус сеара параиба парана собрал амазонас гояс токантинс рондония рорайма катарина нитерой аргентина уругвай парагвай боливия колумбия мексика канада италия испания франция германия англия япония китай португалия польша греция турция египет индия австралия америка европа африка азия украина париж лондон лиссабон рим берлин мадрид владивосток петербург'.split(' ');
const PESSOAS = 'мариана марина фернанда камила летисия бруна аманда габриэла рафаэла лариса патрисия бианка карла паула сандра луана клара луиза алисия жулия виктория витория лаура софия изабелла валентина алиса эдуарда карина лукас карлос карлус маркос маркус матеус рафаэл габриэл артур луис луиз даниэл самуэл мигел давид'.split(' ');
/** Terminam em vogal que não muda: Рио, Ресифи, Педро. */
const NAO_MUDA = new Set('рио ресифи масейо аракажу паулу пернамбуку сержипи акри амапа пара песоа порту алегри белу оризонти чили перу сша педро бруно диего энио жозе фелипе густаво тьяго родриго сан жуан'.split(' '));
const MODELO: Lema = { i: -1, cl: 'n', dic: '', pt: '', formas: [] };
function declinar(w: string, vivo?: boolean): Lema {
  const c = w.slice(0, -1), u = w[w.length - 1], i = /[гкхжшщч]$/.test(c) ? 'и' : 'ы';
  const f = u === 'а' ? [w, c + i, c + 'е', c + 'у', c + (/[жшщчц]$/.test(c) ? 'ей' : 'ой'), c + 'е']
    : u === 'я' ? (c.endsWith('и') ? [w, c + 'и', c + 'и', c + 'ю', c + 'ей', c + 'и'] : [w, c + 'и', c + 'е', c + 'ю', c + 'ей', c + 'е'])
    : u === 'й' ? [w, c + 'я', c + 'ю', vivo ? c + 'я' : w, c + 'ем', c + 'е']
    : [w, w + 'а', w + 'у', vivo ? w + 'а' : w, w + 'ом', w + 'е'];
  return { ...MODELO, dic: w, formas: f, genero: u === 'а' || u === 'я' ? 'f' : 'm', vivo };
}
let proprios: Map<string, Leitura[]> | null = null;
function nomeConhecido(w: string): Leitura[] {
  if (!proprios) {
    proprios = new Map();
    for (const [lista, vivo] of [[LUGARES, false], [PESSOAS, true]] as const) for (const n of lista) { const lema = declinar(n, vivo); lema.formas.forEach((f, forma) => proprios!.set(f, [...(proprios!.get(f) ?? []), { lema, forma }])); }
  }
  return proprios.get(w) ?? [];
}
export const ehNome = (w: string) => NAO_MUDA.has(w) || nomeConhecido(w).length > 0;
/** `nome`: o reconhecedor escreveu com letra maiúscula no meio da frase. */
function ler(w: string, nome?: boolean): Palavra {
  const s = simples(w), achadas = procurar(w), conhecido = achadas.length || NAO_MUDA.has(s) ? [] : nomeConhecido(s);
  // nome que o app não conhece: se termina em -а ou -я, dá pra saber que está errado depois de в, на e о, e só ali
  const talvez = !achadas.length && !conhecido.length && !NAO_MUDA.has(s) && !!nome && s.length > 3 && /[ая]$/.test(s);
  const todas = achadas.length ? achadas : conhecido.length ? conhecido : talvez ? [{ lema: declinar(s), forma: 0 }] : [], ls = MEU.test(s) ? todas.filter(l => l.lema.cl === 'a') : todas;
  return { w: s, ls, proprio: talvez || conhecido.length > 0, talvez, nome: ls.filter(l => l.lema.cl === 'n'), adj: ls.filter(l => l.lema.cl === 'a' && l.forma < 24), verbo: ls.filter(l => l.lema.cl === 'v') };
}
const caso = (l: Leitura) => l.forma % 6;
const plural = (l: Leitura) => l.forma >= 6;
/** O substantivo serve nesse caso? Conta também o -у de на углу`, в саду`, e o -у de "um pouco de": чаю, из до`му. */
const serve = (p: Palavra, casos: number[]) => p.nome.some(l => casos.includes(caso(l)) || (l.lema.genero === 'm' && /[ую]$/.test(p.w) && (casos.includes(LOC) || casos.includes(GEN)) && caso(l) === DAT));
/** A palavra só pode ser substantivo (não é também verbo, advérbio ou palavra pequena). */
const soNome = (p: Palavra) => !p.talvez && p.nome.length > 0 && p.ls.every(l => l.lema.cl === 'n');

/** O adjetivo combina com o substantivo nesta leitura? */
function combina(a: Leitura, n: Leitura): boolean {
  const c = caso(n), base = plural(n) ? 18 : n.lema.genero ? BASE[n.lema.genero] : -1;
  if (base < 0) return true;
  const ga = a.forma - (a.forma % 6), ca = a.forma % 6;
  if (ga !== base) return false;
  if (ca === c) return true;
  // acusativo masculino e plural é igual ao nominativo (coisa) ou ao genitivo (gente e bicho)
  return c === ACC && (base === 0 || base === 18) && (ca === NOM || ca === GEN || ca === ACC);
}

/** `nomes`: palavras que vieram com letra maiúscula no meio da frase. */
export function corrigir(frase: string[], fem?: boolean, nomes?: Set<string>): Conserto[] {
  const ps = frase.map(w => ler(w, nomes?.has(simples(w)))), r: Conserto[] = [];
  const poe = (i: number, para: string | undefined, porque: string, papel?: Papel) => {
    if (!para || simples(para) === ps[i].w || r.some(x => x.i === i)) return;
    let m = comAcento(porque);
    if (ps[i].proprio) { const grande = para[0].toUpperCase() + para.slice(1); m = m.split(para).join(grande); para = grande; }
    r.push({ i, de: frase[i], para, porque: m.charAt(0).toUpperCase() + m.slice(1), papel });
  };
  const forma = (l: Leitura, c: number) => l.lema.formas[(plural(l) ? 6 : 0) + c];

  /** Os adjetivos entre a preposição (ou o verbo) e o substantivo copiam o final dele. */
  function arrumarAdjetivos(de: number, ate: number, n: Leitura, c: number) {
    if (!n.lema.genero && !plural(n)) return;
    const base = plural(n) ? 18 : BASE[n.lema.genero!], vivo = !!n.lema.vivo, fc = c === ACC && (base === 0 || base === 18) ? (vivo ? GEN : NOM) : c;
    for (let k = de; k < ate; k++) { const a = ps[k].adj; if (a.length && !a.some(x => x.forma === base + fc || (x.forma === base + c && !vivo))) poe(k, a[0].lema.formas[base + fc], `Copia o final de ${frase[ate]}: ${a[0].lema.formas[base + fc]}.`); }
  }

  for (let i = 0; i < ps.length; i++) {
    const p = ps[i], ant = ps[i - 1];

    // 1. мне зовут, я зовут
    if (/^(мне|я)$/.test(p.w) && ps[i + 1]?.w === 'зовут') poe(i, 'меня`', 'Меня` зову`т é "me chamam". Quem recebe a ação é меня`.', 'r');

    // 2. preposição pede um final
    const pede = (p.w === 'за' || p.w === 'под') && ant?.w === 'из' ? [GEN] : PREP[p.w];
    if (pede && ps[i + 1] && !/^(первых|вторых|третьих)$/.test(ps[i + 1].w) && !(p.w === 'за' && ps.slice(0, i).some(x => x.w === 'что'))) {
      let j = i + 1;
      while (j < i + 3 && ps[j] && ps[j].adj.length && !ps[j].nome.length) j++;
      const n = ps[j];
      if (n && (soNome(n) || (n.talvez && pede.includes(LOC))) && !['гости', 'друг'].includes(n.w) && !FORA_NUMERO.has(n.w) && !n.nome.some(l => l.lema.naoMuda) && !serve(n, pede)) {
        const l = n.nome[0], vai = ps.slice(0, i).some(x => x.verbo.some(v => MOVE.has(simples(v.lema.dic))));
        const c = pede.length === 1 ? pede[0] : /^(в|во|на)$/.test(p.w) ? (vai ? ACC : LOC) : /^(о|об|обо)$/.test(p.w) ? LOC : INS;
        const f = forma(l, c), mot = /^(в|во|на)$/.test(p.w) ? (c === ACC ? `Com ${frase[i]}, pra dizer pra onde vai, o final é o de quem recebe a ação` : `Com ${frase[i]}, pra dizer onde está, o final é -е (ou -и)`) : `${frase[i]} pede outro final`;
        poe(j, f, `${mot}: ${f}, não ${n.w}.`, CASO[c]);
        arrumarAdjetivos(i + 1, j, l, c);
      } else if (n && soNome(n) && /^(в|во|на)$/.test(p.w) && n.nome.every(l => !TEMPO.has(simples(l.lema.dic)) && !DENTRO.has(simples(l.lema.dic)) && !l.lema.naoMuda) && !ps.slice(0, i).some(x => x.w === 'что')) {
        // я живу` в дом, я иду` в шко`ле: o final contradiz o verbo
        const antes = ps.slice(0, i).flatMap(x => x.verbo).map(x => simples(x.lema.dic)), fica = antes.some(x => FICA.has(x)), vai = antes.some(x => VAI.has(x)), l = n.nome[0];
        if (fica && !vai && !antes.some(x => MOVE.has(x)) && !serve(n, [LOC])) { const f = forma(l, LOC); poe(j, f, `É onde está, não pra onde vai: ${f}.`, 'o'); arrumarAdjetivos(i + 1, j, l, LOC); }
        else if (vai && !fica && (p.w !== 'на' || (ps[i - 1]?.verbo.some(x => A_PE.has(simples(x.lema.dic))) && !ps.slice(0, i).some(x => ANDA_SOZINHO.has(x.w)))) && ps[i - 1]?.verbo.some(x => VAI.has(simples(x.lema.dic))) && !n.nome.some(x => caso(x) === ACC)) { const f = forma(l, ACC); poe(j, f, `É pra onde vai, não onde está: ${f}.`, 'r'); arrumarAdjetivos(i + 1, j, l, ACC); }
      }
      if (n && soNome(n) && j > i + 1 && !r.some(x => x.i === j)) { const l = n.nome.find(x => pede.includes(caso(x))); if (l && !n.nome.some(x => ps.slice(i + 1, j).every(a => a.adj.some(y => combina(y, x))))) arrumarAdjetivos(i + 1, j, l, caso(l)); }
    }

    // 3. verbo que passa a ação pra alguma coisa: quem recebe muda de final
    const v = p.verbo.find(l => ATINGE.has(simples(l.lema.dic)) && l.forma <= 10);
    if (v && p.w !== 'есть') {
      const temQuem = [1, 2, 4, 5].includes(v.forma) || ps.slice(Math.max(0, i - 3), i).some(x => PESSOA[x.w]);
      let j = i + 1;
      while (j < i + 3 && ps[j] && ps[j].adj.length && !ps[j].nome.length) j++;
      const n = ps[j];
      if (temQuem && n && !/^(как(ой|ая|ое|ие)|которы?[йяе]|котор(ая|ое)|чей|чья|чьё|чьи)$/.test(ps[i + 1].w) && soNome(n) && n.w !== 'друг' && !PREP[ps[j - 1].w] && n.nome.every(l => caso(l) === NOM) && !n.nome.some(l => l.lema.naoMuda)) {
        const f = forma(n.nome[0], ACC);
        poe(j, f, `Recebe a ação de ${frase[i]}, então muda: ${f}.`, 'r');
        arrumarAdjetivos(i + 1, j, n.nome[0], ACC);
      }
    }

    // я есть студент: "ser" no presente não se fala
    if (PESSOA[p.w] && ps[i + 1]?.w === 'есть' && ps[i + 2] && !PREP[ant?.w ?? ''] && (ps[i + 2].nome.some(l => caso(l) === NOM) || ps[i + 2].adj.some(l => caso(l) === NOM)) && !ps[i + 2].verbo.length) r.push({ i: i + 1, de: frase[i + 1], para: '', porque: 'No presente o russo não fala "sou" nem "é". Basta tirar есть.' });

    // 4. я говорит: o verbo combina com quem faz
    const eu = PESSOA[p.w];
    if (eu && !PREP[ant?.w ?? '']) {
      let j = i + 1;
      while (ps[j] && NO_MEIO.has(ps[j].w) && j < i + 4) j++;
      const w = ps[j];
      if (w && w.verbo.length && w.ls.every(l => l.lema.cl === 'v') && !w.verbo.some(l => VERBO_ESTADO.has(simples(l.lema.dic)))) {
        const presente = w.verbo.filter(l => l.forma >= 1 && l.forma <= 6), passado = w.verbo.filter(l => l.forma >= 7 && l.forma <= 10), l = w.verbo[0];
        if (presente.length && !presente.some(x => x.forma === eu) && !passado.length) poe(j, presence(presente[0], eu), `Com ${p.w} o final do verbo é outro: ${presence(presente[0], eu)}.`);
        else if (!presente.length && passado.length && !w.verbo.some(x => x.forma === 0)) {
          const quer = p.w === 'он' ? 7 : p.w === 'она' ? 8 : p.w === 'оно' ? 9 : eu >= 4 ? 10 : fem === undefined ? 0 : p.w === 'я' ? (fem ? 8 : 7) : 0;
          if (quer && !passado.some(x => x.forma === quer)) poe(j, passado[0].lema.formas[quer], `No passado o final mostra quem fez: ${passado[0].lema.formas[quer]}.`);
        } else if (w.verbo.every(x => x.forma === 0) && l.lema.aspecto !== 'p') poe(j, l.lema.formas[eu], `Está na forma de dicionário. Com ${p.w} fica ${l.lema.formas[eu]}.`);
      }
    }

    // 5. мой сестра, красивый девушка: copia o gênero
    if (p.adj.length && p.ls.every(l => l.lema.cl === 'a') && ps[i + 1] && soNome(ps[i + 1]) && !r.some(x => x.i === i + 1)) {
      const n = ps[i + 1];
      if (p.adj.some(a => caso(a) === NOM) && n.nome.some(l => caso(l) === NOM && !plural(l)) && n.nome.every(l => l.lema.genero && !l.lema.naoMuda && !l.lema.soPlural) && !n.nome.some(l => p.adj.some(a => combina(a, l)))) {
        const l = n.nome.find(x => caso(x) === caso(p.adj[0])) ?? n.nome[0], a = p.adj[0], base = plural(l) ? 18 : BASE[l.lema.genero!];
        const f = a.lema.formas[base + caso(l)] || a.lema.formas[base];
        if (!DOIS.has(ant?.w ?? '') && !CINCO.has(ant?.w ?? '')) poe(i, f, `Copia o final de ${frase[i + 1]}: ${f}.`);
      }
    }

    // 6. два брат, пять рубль: depois de número muda
    if ((DOIS.has(p.w) || CINCO.has(p.w)) && !NUMERADO.test(ant?.w ?? '') && ps[i + 1] && soNome(ps[i + 1]) && !(DOIS.has(p.w) && CINCO.has(ps[i + 2]?.w ?? ''))) {
      const n = ps[i + 1], quer = DOIS.has(p.w) ? GEN : 6 + GEN;
      if (!FORA_NUMERO.has(n.w) && !n.nome.some(l => l.lema.naoMuda || l.lema.soPlural) && n.nome.every(l => caso(l) === NOM || (caso(l) === ACC && !l.lema.vivo))) {
        const f = n.nome[0].lema.formas[quer];
        poe(i + 1, f, `Depois de ${p.w} fica ${f}.`, 'g');
      }
    }

    // 7. у меня нет брат: quem falta ganha outro final
    if (p.w === 'нет' && ps[i + 1] && ps.slice(0, i).some(x => x.w === 'у')) {
      let j = i + 1;
      while (j < i + 3 && ps[j] && ps[j].adj.length && !ps[j].nome.length) j++;
      const n = ps[j];
      if (n && soNome(n) && !n.nome.some(l => l.lema.naoMuda) && n.nome.every(l => caso(l) === NOM || caso(l) === ACC)) { const f = forma(n.nome[0], GEN); poe(j, f, `Com нет, quem falta muda de final: ${f}.`, 'g'); arrumarAdjetivos(i + 1, j, n.nome[0], GEN); }
    }

    // 8. мне нравится музыку: quem agrada fica na forma de dicionário
    if (/^(нравится|нравятся|понравился|понравилась)$/.test(p.w) && ps[i + 1] && soNome(ps[i + 1]) && ps[i + 1].nome.every(l => caso(l) === ACC)) { const f = forma(ps[i + 1].nome[0], NOM); poe(i + 1, f, `Com нра\`виться, a coisa é que agrada, então fica na forma de dicionário: ${f}.`, 'q'); }
  }
  return r.sort((a, b) => a.i - b.i);
}
const presence = (l: Leitura, pessoa: number) => l.lema.formas[pessoa];

const COMUM: Partial<Record<Papel, string>> = {
  r: 'Quem recebe a ação e pra onde se vai trocam -а por -у e -я por -ю.',
  g: 'Falta, quantidade e "de quem" pedem o mesmo final: -а, -ы ou -ов.',
  o: 'Pra dizer onde está, o final quase sempre é -е.',
  c: 'Pra dizer com quem ou com o quê, o final é -ом, -ем ou -ой.',
  d: 'Pra dizer pra quem é, o final é -у nos masculinos e -е nos femininos.',
};
/** Quando o mesmo tipo de erro se repete, uma frase diz o que eles têm em comum. */
export function causaComum(cs: { papel?: Papel; tema?: Tema }[]): string | undefined {
  const n = new Map<string, number>();
  for (const c of cs) { const k = c.tema ?? c.papel; if (k) n.set(k, (n.get(k) ?? 0) + 1); }
  const [p, q] = [...n].sort((a, b) => b[1] - a[1])[0] ?? [];
  const texto = !p ? undefined : cs.some(c => c.tema === p) ? comumEn(p as Tema) : COMUM[p as Papel];
  return texto && q! >= 2 ? `Foi o mesmo erro ${q === 2 ? 'duas' : q} vezes. ${texto}` : undefined;
}
