// Corretor de inglês que funciona sem internet. Cada linha é um erro que nasce do português: o que a pessoa diz, como fica e por quê.
// Só entra regra que não reprova frase boa: a lista é testada contra todas as frases do app (ferramentas-en/scripts/testa_corretor.ts).
import { PALAVRAS_EN } from '../dados/palavrasEn';
import type { Conserto } from '../motor/corretor';
import { foraDoDicionario, lema, procurar } from './lexico';
import { ehVogal, sons } from './som';

// ------------------------------------------------------------------ que palavra é
type L = { cl: string; f: number; i: number };
const lidas = new Map<string, L[]>();
const ls = (w: string) => { let r = lidas.get(w); if (!r) { r = w.endsWith("'") ? [] : procurar(w).map(x => ({ cl: x.lema.cl, f: x.forma, i: x.lema.i })); lidas.set(w, r); } return r; };
const v = (w: string, f: number) => ls(w).some(x => x.cl === 'v' && x.f === f);
const NUM = new Set('one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty thirty forty fifty sixty seventy eighty ninety hundred thousand million'.split(' '));
const SENTE: Record<string, string> = { hunger: 'hungry', hungry: 'hungry', thirst: 'thirsty', thirsty: 'thirsty', fear: 'afraid', afraid: 'afraid', sleep: 'sleepy', sleepy: 'sleepy', heat: 'hot', hot: 'hot', cold: 'cold', hurry: 'in a hurry', shame: 'embarrassed' };
/** Adjetivos curtos que só comparam com -er e -est. */
const CURTO: Record<string, [string, string]> = {};
for (const w of 'big:bigger:biggest small tall short old:older:oldest young new hot:hotter:hottest cold cheap fast slow long easy:easier:easiest happy:happier:happiest pretty:prettier:prettiest ugly:uglier:ugliest hard high low strong weak nice:nicer:nicest near dark thin:thinner:thinnest fat:fatter:fattest heavy:heavier:heaviest early:earlier:earliest late:later:latest large:larger:largest rich poor smart great clean warm cool deep loud wide:wider:widest busy:busier:busiest funny:funnier:funniest dirty:dirtier:dirtiest noisy:noisier:noisiest healthy:healthier:healthiest lazy:lazier:laziest soon'.split(' ')) { const [a, b, c] = w.split(':'); CURTO[a] = [b ?? `${a}er`, c ?? `${a}est`]; }
/** Palavrinhas que podem vir depois de "a" sem ser o nome que ele acompanha (plan A is). */
const MIUDAS = new Set('is are am was were and or in on at if of as us it i to'.split(' '));
const vogal = (w: string) => { const s = MIUDAS.has(w) ? undefined : sons(w)[0]?.c; return s ? ehVogal(s) : undefined; };
const plural = (w: string) => { const x = ls(w).find(y => y.cl === 'n' && y.f === 0), p = x && lema(x.i).formas[1]; return p && p !== w ? p : undefined; };
/** Palavras que podem vir depois de um nome sem formar outro nome com ele. */
const SOLTA = new Set('and or but in on at to for with from of by about after before because when that who which is are was were will can please here there now too today yesterday tomorrow'.split(' '));
const NAO_CONTA = new Set('mom dad percent dozen lot bit couple kind'.split(' '));

const CLASSES: Record<string, (w: string) => boolean> = {
  num: w => NUM.has(w),
  num2: w => NUM.has(w) && w !== 'one',
  ord: w => /^(first|second|third)$|(th)$/.test(w) && w !== 'with',
  /** só pode ser verbo, e está na forma de dicionário */
  vb: w => w !== 'be' && ls(w).length > 0 && ls(w).every(x => x.cl === 'v') && v(w, 0) && !v(w, 2) && !v(w, 3),
  /** pode ser verbo na forma de dicionário e não é passado de nenhum */
  v0: w => w !== 'be' && v(w, 0) && !v(w, 2),
  vs: w => v(w, 1) && !v(w, 0) && !['is', 'has', 'does'].includes(w),
  vso: w => CLASSES.vs(w) && ls(w).every(x => x.cl === 'v'),
  /** só passado: went, bought, worked */
  vp: w => (v(w, 2) || v(w, 3)) && !v(w, 0) && !['been', 'was', 'were', 'left', 'born'].includes(w) && ls(w).every(x => x.cl === 'v'),
  /** passado que não serve de particípio: went, saw, ate */
  vp2: w => v(w, 2) && !v(w, 3) && !v(w, 0) && !['was', 'were', 'got', 'broke'].includes(w),
  nome: w => ls(w).some(x => x.cl === 'n'),
  /** nome só no plural */
  npl: w => ls(w).length > 0 && ls(w).every(x => x.cl === 'n' && x.f === 1),
  /** nome no plural que também pode ser verbo: books, works */
  nplv: w => ls(w).some(x => x.cl === 'n' && x.f === 1) && ls(w).every(x => x.f === 1 && 'nv'.includes(x.cl)) && w !== 'costs',
  /** nome no singular que se conta e que não é outra coisa */
  nsg: w => !NAO_CONTA.has(w) && !NUM.has(w) && ls(w).length > 0 && ls(w).every(x => x.cl === 'n' && x.f === 0) && !!plural(w),
  curto: w => w in CURTO,
  sente: w => w in SENTE,
  adj: w => ls(w).some(x => x.cl === 'a' && x.f === 0),
  vogal: w => vogal(w) === true,
  consoante: w => vogal(w) === false,
};

// ------------------------------------------------------------------ as regras
// Padrão: palavras|separadas, <classe>, ? pode faltar, + uma ou mais, ... até quatro palavras quaisquer; ^ começo de oração, ^^ começo da frase,
// $ fim, $$ fim ou uma palavrinha que não estica o nome; !x a próxima não é x, ~x a de antes não é x.
// Conserto, uma parte por palavra: = fica, - sai, @conta muda a palavra, @2 é a palavra de número 2, _ é espaço. No motivo, {0} é a palavra dita e {0'} a nova.
const EU = 'i|you|he|she|it|we|they', ELE = 'he|she|it', NOS = 'i|you|we|they', MEU = 'my|your|his|her|our|their', BE = 'am|is|are|was|were', PODE = 'can|could|must|should|will|would|may|might', FAZ = 'make|makes|made|making';
const ADV = 'always|never|often|usually|sometimes|really|also|still|just|only|probably';
const DIAS = 'monday|tuesday|wednesday|thursday|friday|saturday|sunday|mondays|tuesdays|wednesdays|thursdays|fridays|saturdays|sundays', MESES = 'january|february|april|june|july|august|september|october|november|december';
const PROF = 'teacher|doctor|engineer|student|lawyer|nurse|driver|waiter|waitress|actor|actress|singer|writer|artist|dentist|farmer|photographer|journalist|programmer|mechanic|scientist|vet|architect|pilot|musician|painter|electrician|manager|chef|cashier|psychologist|pharmacist|accountant|designer|secretary|receptionist|firefighter|hairdresser|salesperson|coach|director|producer|researcher|intern|developer';
const GENTE = 'mother|father|brother|sister|mom|dad|son|daughter|uncle|aunt|cousin|friend|husband|wife|boyfriend|girlfriend|boss|grandmother|grandfather|neighbor';
type Tema = 'be' | 's' | 'do' | 'to' | 'ing' | 'prep' | 'mais' | 'artigo' | 'tempo' | 'troca' | 'sujeito';
const REGRAS: [Tema, string, string, string][] = [
  // idade e sensações: em inglês é "ser", não "ter"
  ['be', 'have|has|had <num>+ year|years old? !of|left|to|in|ago|more', '@be = years_old -', 'Idade em inglês é com ser, não com ter: {0\'}, e no fim years old.'],
  ['be', 'how many years do|does you|he|she|they have', '= old - @be = -', 'Idade se pergunta com how old: How old are you?'],
  ['be', 'how old do|does you|he|she|they have', '= = @be = -', 'Idade em inglês é com ser: How old are you?'],
  ['be', `${BE} not? with <sente> !of|and`, '= = - @sente', 'Fome, frio, medo e sono, em inglês, a pessoa é, não está com: {0} {3\'}.'],
  ['be', `${EU} have|has hunger|thirst|fear|hungry|thirsty|afraid|sleepy`, '= @be @sente', 'Com fome, sede, medo e sono o inglês usa be, não have: {0} {1\'} {2\'}.'],
  ['be', `${EU} have|has cold|hot|sleep $`, '= @be @sente', 'Com frio, calor e sono o inglês usa be, não have: {0} {1\'} {2\'}.'],
  ['be', `${EU} have|has reason $`, '= @be right', 'Ter razão é be right: {0} {1\'} right.'],
  ['troca', 'i am|was very|so|really? boring|exciting|confusing|tiring $', '= = = @ed', 'Quem sente leva -ed: I am {3\'}. Com -ing seria você que causa isso nos outros.'],
  ['troca', `${BE} not? very|so|really? interesting in`, '= = = interested =', 'Quem sente leva -ed: interested in.'],
  ['be', 'i am born', '= was =', 'Nascer já aconteceu, então o be vai pro passado: I was born.'],
  ['be', 'i|he|she|they born', '= @foi_=', 'Nascer em inglês é be born: {0} was born.'],
  ['troca', '^ he|she|you name is', '@posse = =', 'O nome é de alguém: {0\'} name is.'],
  // verbo com quem faz
  ['s', `^ ${ELE} do not`, '= does =', 'Com {0}, o do vira does: {0} doesn\'t.'],
  ['s', `^ ${MEU} ${GENTE} do not`, '= = does =', 'Uma pessoa só pede does: doesn\'t.'],
  ['s', '~and|or|let|make|for|does|did i|we|they does not', '= do =', 'Does é só pra he, she e it. Com {0} é don\'t.'],
  ['s', '^ you does not', '= do =', 'Does é só pra he, she e it. Com you é don\'t.'],
  ['s', `^ ${ELE} ${ADV}? have`, '= = has', 'Com {0}, have vira has.'],
  ['s', `^ ${MEU}|the ${GENTE} ${ADV}? have`, '= = = has', 'Uma pessoa só pede has.'],
  ['s', `^ i|we|they|you ${ADV}? has`, '= = have', 'Has é só pra he, she e it. Com {0} é have.'],
  ['s', `^ ${ELE} ${ADV}? <v0>`, '= = @s', 'Com he, she e it o verbo ganha -s: {0} {2\'}.'],
  ['s', `^ ${MEU} ${GENTE} ${ADV}? <vb>|like|love|work|live|play|study|need|want`, '= = = @s', 'Uma pessoa só pede -s no verbo: {3\'}.'],
  ['s', '~and|or i|we|they <vs> !is|are|was|were', '= @base', 'O -s é só pra he, she e it: {0} {1\'}.'],
  ['s', '^ you <vso> !is|are|was|were', '= @base', 'O -s é só pra he, she e it: you {1\'}.'],
  ['be', '~and|or|than|as i is|are', '= am', 'Com I o be é am.'],
  ['be', '~and|or we|they is', '= are', 'Com {0} o be é are.'],
  ['be', '~and|or we|they was', '= were', 'Com {0} o passado de be é were.'],
  ['be', '^ you is|was', '= @plural', 'Com you o be é {1\'}.'],
  ['be', `^ ${ELE} are`, '= is', 'Com {0} o be é is.'],
  ['be', '^ the|some|many|most|these|those|all? young|old|american|brazilian|other? people is|was|has', '= = = @plural', 'People já é plural (pessoas), então {2} {3\'}.'],
  ['s', '^ everybody|everyone|nobody|somebody|someone|anybody are|have|were', '= @singular', '{0} conta como uma pessoa só em inglês: {0} {1\'}.'],
  ['s', '^ everything|nothing|something are|have|were', '= @singular', '{0} conta como uma coisa só em inglês: {0} {1\'}.'],
  // negar e perguntar chamam o do
  ['do', `${NOS} no <v0>|have`, '= do_not =', 'Pra negar, o inglês chama o do: {0} don\'t {2}.'],
  ['do', `${ELE} no <v0>|<vs>|have|has`, '= does_not @base', 'Pra negar, o inglês chama o does: {0} doesn\'t {2\'}.'],
  ['do', `^ ${NOS} not <vb>|have|like|want|need|work|study|live`, '= do_not =', 'O not não anda sozinho, ele cola no do: {0} don\'t {2}.'],
  ['do', `^ ${ELE} not <vb>|have|like|want|need|work|study|live`, '= does_not =', 'O not não anda sozinho, ele cola no does: {0} doesn\'t {2}.'],
  ['do', 'did not <vp>', '= = @base', 'O did já é o passado, e o verbo volta pra forma de dicionário: didn\'t {2\'}.'],
  ['do', `did ${EU} <vp>`, '= = @base', 'O did já é o passado, e o verbo volta pra forma de dicionário: did {1} {2\'}.'],
  ['do', `~so|to|neither do ${NOS} <vp>`, 'did = @base', 'Pergunta sobre o passado abre com did, e o verbo volta pra forma de dicionário: did {1} {2\'}.'],
  ['do', 'does not <vs>|has', '= = @base', 'O does já levou o -s: doesn\'t {2\'}.'],
  ['do', `does ${ELE} <vs>|has`, '= = @base', 'O does já levou o -s: does {1} {2\'}.'],
  ['do', 'do not <vs>', '= = @base', 'Depois de don\'t o verbo fica na forma de dicionário: don\'t {2\'}.'],
  ['do', '~i|you|we|they|to|not do he|she|it <v0>|have', 'does = =', 'Com {1} a pergunta abre com does: does {1} {2}?'],
  ['do', '~he|she|it does i|you|we|they <v0>|have', 'do = =', 'Com {1} a pergunta abre com do: do {1} {2}?'],
  ['do', 'do|does not can', 'can = -', 'Can nega sozinho, sem do: can\'t.'],
  ['do', `do|does ${EU} can`, 'can = -', 'Can pergunta sozinho, sem do: Can {1}...?'],
  ['do', 'do|does not must|should', '@2 = -', 'Must e should negam sozinhos, sem do: {0\'} not.'],
  ['do', '^^ where|when|why|how you|they|we <vb>|live|work|study $', '= do_= =', 'A pergunta chama o do antes de quem faz: {0} do {1} {2}?'],
  ['do', '^^ what you do|think|want|like|need $', '= do_= =', 'A pergunta chama o do antes de quem faz: What do you {2}?'],
  ['do', '^^ are you <vb>|like|want|have|need !me|him|her|us|them|your|this|that', 'do = =', 'Pergunta com verbo abre com do, não com are: Do you {2}?'],
  ['do', '^^ is he|she <vb>|like|want|have|need !me|him|her|us|them|your|this|that', 'does = =', 'Pergunta com verbo abre com does, não com is: Does {1} {2}?'],
  ['ing', `what|where|why|who are|is ${EU} <vb>|do|watch|study|play !<vb>`, '= = = @ing', 'Depois do be o verbo leva -ing: {0} {1} {2} {3\'}?'],
  ['do', '^^ what means this|that|it $', '= does =_mean', 'O que isso significa é What does {2} mean? O does abre e o verbo vai pro fim.'],
  ['troca', 'how do you call this|that|it', 'what = = = =', 'Pra perguntar o nome de uma coisa é what: What do you call {4}?'],
  ['troca', 'what hours|hour is|are it|now', '= time is =', 'Que horas são é What time is it?'],
  ['do', '~is|was|am|are|be|been do|does|did|can|could|will|would not <v0>|have nothing|nobody|nowhere', '= = = @any', 'Uma negação só por frase: com not, {3} vira {3\'}.'],
  // be e verbo não andam juntos
  ['be', 'am|are agree|disagree', '- =', 'Agree já é "concordar" e não precisa do be: {1}.'],
  ['be', 'is agree|disagree', '- @s', 'Agree já é "concordar" e não precisa do be: {1\'}.'],
  ['be', 'am|are not agree|disagree', 'do = =', 'Agree já é "concordar" e nega com do: don\'t {2}.'],
  ['be', 'is not agree|disagree', 'does = =', 'Agree já é "concordar" e nega com does: doesn\'t {2}.'],
  ['ing', `~all|what ${EU} am|is|are <vb>`, '= = @ing', 'Depois do be o verbo leva -ing: {0} {1} {2\'}. Se é hábito, tire o {1}.'],
  ['be', `${EU} was|were <vb>`, '= - @past', 'O passado cabe no próprio verbo, sem was: {0} {2\'}.'],
  ['be', `${EU} am|is|are <vp2>`, '= - =', 'O passado cabe no próprio verbo, sem {1}: {0} {2}.'],
  // can, must, should, will: sem to, sem -s
  ['to', `~all|what|everything|much|as|best|whatever|that|hard|anything|way ${EU} ${PODE} not? to <v0>|be|have`, '= = = - =', '{1} vai direto no verbo, sem to: {1} {4}.'],
  ['to', `can|could|would|will|should ${EU} to <v0>|be|have`, '= = - =', '{0} vai direto no verbo, sem to: {0} {1} {3}...?'],
  ['s', `${EU} ${PODE} not? <vs>|has`, '= = = @base', 'Depois de {1} o verbo não leva -s: {1} {3\'}.'],
  ['s', `can|could|should|will|would ${EU} <vs>|has`, '= = @base', 'Depois de {0} o verbo não leva -s: {0} {1} {2\'}.'],
  ['tempo', `${EU} ${PODE} not? <vp>`, '= = = @base', 'Depois de {1} o verbo fica na forma de dicionário: {1} {3\'}.'],
  ['to', 'to can', '= be_able_to', 'Can não tem forma com to. No lugar entra be able to.'],
  ['to', 'will not? can', '= = be_able_to', 'Can não anda com will. No lugar entra be able to.'],
  // to antes do verbo
  ['to', 'want|wants|wanted|decided|hope|hoped|planned|learned|forgot|promised <vb>', '=_to =', '{0} pede to antes do verbo: {0} to {1}.'],
  ['to', 'i|you|we|they not? need|try|like|love <vb>', '= = =_to =', '{2} pede to antes do verbo: {2} to {3}.'],
  ['to', 'he|she|it needs|tries|likes|loves <vb>', '= =_to =', '{1} pede to antes do verbo: {1} to {2}.'],
  ['to', 'want|wants|wanted|need|needs|like|likes|love|loves play|watch|study|drink|cook soccer|games|chess|basketball|video|the|with|my|your|television|english|water|a|more|together', '=_to = =', '{0} pede to antes do verbo: {0} to {1}.'],
  ['to', 'want|wants|wanted|going to <vp>|<vs>', '= = @base', 'Depois de to o verbo fica na forma de dicionário: to {2\'}.'],
  ['to', 'want|wants|wanted that i|you|he|she|we|they <v0>|<vs>|<vp>|be|have|has', '= - @obj to_@base', 'Want não usa that: want + a pessoa + to. {0} {2\'} {3\'}.'],
  ['to', 'i|you|he|she|we|they not? know|knows to swim|drive|cook|dance|play|speak|read|write|use|ride|sing', '= = =_how = =', 'Saber fazer é know how to: {2} how to {4}.'],
  ['to', 'for to', '- =', 'Pra + verbo é só to, sem for.'],
  ['to', 'for <vb>|be', '- to_=', 'Pra + verbo, quando é a finalidade, é to: to {1}.'],
  ['ing', 'without|before|after|about|of <vb> !not|you|i', '= @ing', 'Depois de {0} o verbo leva -ing: {0} {1\'}.'],
  ['ing', 'enjoy|enjoys|enjoyed|avoid|avoided|finish|finished|finishes to <v0>', '= - @ing', '{0} pede o verbo com -ing, sem to: {0} {2\'}.'],
  ['ing', 'look|looking forward to <vb>', '= = = @ing', 'Look forward to pede -ing: look forward to {3\'}.'],
  ['to', 'go|goes|going|went to shopping|swimming|running|fishing|camping|dancing $$', '= - =', 'Com atividade o inglês diz go + -ing, sem to: {0} {2}.'],
  ['tempo', `have|has not|never|ever|already|just|always|${EU}? ever|already|never? <vp2>`, '= = = @part', 'Depois de have vem o particípio: {3\'}, não {3}.'],
  ['tempo', 'have|has never|ever|already <vb>', '= = @part', 'Depois de have vem o particípio: {2\'}.'],
  // comparar
  ['mais', '~no|any|some|the|one|two|three more <curto> than', '- @er =', 'Adjetivo curto não usa more, ganha -er: {1\'} than.'],
  ['mais', `${BE}|get|much|even|far|bit|little more <curto> $$`, '= - @er', 'Adjetivo curto não usa more, ganha -er: {2\'}.'],
  ['mais', '~no|any|some|the|one|two|three more early|late|fast|slow|soon|easy|cheap $$', '- @er', 'Palavra curta não usa more, ganha -er: {1\'}.'],
  ['mais', `${BE}|much more good|bad`, '= - @melhor', 'Mais bom não existe em inglês também: {2\'}.'],
  ['mais', 'more better|worse|bigger|smaller|easier|older|younger|cheaper|faster|taller|happier|harder', '- =', '{1} já quer dizer "mais". Não precisa de more.'],
  ['mais', 'the most <curto> !<curto>', '= - @est', 'Adjetivo curto não usa most, ganha -est: the {2\'}.'],
  ['prep', 'different|far of !course', '= from', '{0} pede from: {0} from.'],
  ['mais', 'the same that me|you|him|her|us|them|mine|yours|his|hers|my|your', '= = as =', 'O mesmo que é the same as.'],
  ['troca', 'i|we|they|you very like|love|want|enjoy|need', '= really =', 'Very não vai antes de verbo. No lugar entra really: {0} really {2}.'],
  // tempo
  ['prep', `in ${DIAS}`, 'on =', 'Dia da semana pede on: on {1}.'],
  ['prep', `at ${DIAS} $`, 'on =', 'Dia da semana pede on: on {1}.'],
  ['prep', `on|at ${MESES} !the|<num>|<ord>`, 'in =', 'Mês pede in: in {1}.'],
  ['prep', 'at the morning|afternoon|evening !<nome>', 'in = =', 'Parte do dia pede in the: in the {2}.'],
  ['prep', 'at morning|afternoon|evening', 'in_the =', 'Parte do dia pede in the: in the {1}.'],
  ['prep', 'in|on night !<num>', 'at =', 'À noite é at night.'],
  ['prep', 'in the weekend|weekends', 'on = =', 'Fim de semana pede on: on the weekend.'],
  ['prep', 'in|on <num>+ oclock|am|pm', 'at = =', 'Hora certa pede at: at {1} {2}.'],
  ['troca', 'at <num>+ hours|hour $$', '= = oclock', 'Hora do relógio é o\'clock: at {1} o\'clock. Hour é a duração.'],
  ['prep', 'in|on|at last|next|every week|month|year|day|night|summer|winter|weekend', '- = =', '{1} {2} vai sozinho, sem {0}.'],
  ['tempo', 'yesterday night', 'last =', 'Ontem à noite é last night.'],
  ['tempo', 'today night', '- tonight', 'Hoje à noite é uma palavra só: tonight.'],
  ['tempo', '~day after tomorrow', 'the_day_after =', 'Depois de amanhã é the day after tomorrow.'],
  ['tempo', 'since <num>+ years|months|weeks|days|hours|minutes !ago', 'for = =', 'Quanto tempo dura é com for. Since pede o ponto em que começou.'],
  ['tempo', 'since a|some|few|many|long few|long|short? time|years|months|weeks|days|hours|while !ago', 'for = = =', 'Quanto tempo dura é com for. Since pede o ponto em que começou.'],
  ['tempo', '~do|does|did|not|to i|you|we|they live|work|study|know ... since last|<num>|monday|january|the|childhood', '= have_@part = = =', 'Começou antes e continua até agora: have + particípio. {0} have {1\'} since...'],
  ['tempo', '~do|does|did|not|to he|she|it lives|works|studies|knows ... since last|<num>|monday|january|the|childhood', '= has_@part = = =', 'Começou antes e continua até agora: has + particípio. {0} has {1\'} since...'],
  ['tempo', '~do|does|did|not|to i|you|we|they live|work|study|know ... since i|we|they was|were|<vp>', '= have_@part = = = =', 'Começou antes e continua até agora: have + particípio. {0} have {1\'} since...'],
  ['tempo', '~do|does|did|not|to|can|could|would|will i|we|they live|work|study|know ... for <num>+ years|months $', '= have_@part = = = =', 'Começou antes e continua até agora: have + particípio. {0} have {1\'} for...'],
  ['tempo', 'i|we|you|they am|are here|there|sick|married|together since', '= have_been = =', 'Começou antes e continua até agora: {0} have been {2} since...'],
  ['tempo', 'he|she|it is here|there|sick|married since', '= has_been = =', 'Começou antes e continua até agora: {0} has been {2} since...'],
  ['tempo', 'yesterday i|we|you|they|he|she go|goes|eat|eats|buy|buys|see|sees|play|plays|work|works|study|studies|watch|watches|make|makes|come|comes|take|takes|sleep|sleeps|travel|travels|meet|meets|drink|drinks|talk|talks|speak|speaks|do|does|get|gets', '= = @past', 'Ontem já passou, então o verbo vai pro passado: {1} {2\'}.'],
  ['tempo', 'yesterday i|we|you|they|he|she have|has a|an|the|to|my|some|no|<num>', '= = @past =', 'Ontem já passou, então o verbo vai pro passado: {1} {2\'}.'],
  ['tempo', '^ i|we|they go|eat|buy|see|play|work|study|watch|make|come|take|sleep|travel|meet|drink|talk|speak ... yesterday $', '= @past = =', 'Yesterday já passou, então o verbo vai pro passado: {0} {1\'}.'],
  ['tempo', 'ago <num>+ years|months|weeks|days', '- = =_ago', 'Ago vem depois do tempo: {1} {2} ago.'],
  // preposição e verbo de cada um
  ['prep', `${EU} not? like|likes|liked|love|loves|need|needs|needed of !course`, '= = = -', 'Gostar e precisar pedem "de" em português. Em inglês {2} vai direto, sem of.'],
  ['prep', 'remember|remembers|remembered|forget|forgot of !course', '= -', 'Lembrar e esquecer vão direto em inglês: {0}, sem of.'],
  ['prep', 'participate|participated|participates of|from', '= in', 'Participar de é participate in.'],
  ['prep', 'listen|listens|listened|listening music|radio|songs|podcasts|me|him|them|us|my|this|that|these|the', '=_to =', 'Listen pede to: listen to {1}.'],
  ['prep', 'wait|waits|waited|waiting me|him|them|us|my|her !turn', '=_for =', 'Esperar alguém é wait for: wait for {1}.'],
  ['prep', 'wait|waits|waited|waiting the bus|train|plane|taxi|doctor|food|check|flight', '=_for = =', 'Esperar alguma coisa é wait for: wait for the {2}.'],
  ['prep', 'look|looks|looked|looking me|him|us|them !in', '=_at =', 'Olhar pra alguém é look at: look at {1}.'],
  ['prep', 'depend|depends|depended|depending of|from !course', '= on', 'Depender de é depend on.'],
  ['prep', 'married with !<num>|children|kids|a|no', '= to', 'Casado com é married to.'],
  ['prep', 'arrive|arrives|arrived|arriving to !find|see|hear|help', '= at', 'Arrive não usa to: é arrive at (lugar) ou arrive in (cidade).'],
  ['prep', 'think|thinks|thinking|thought in you|me|him|her|them|us|it|my|this|that', '= about =', 'Pensar em é think about.'],
  ['prep', 'interested on|for', '= in', 'Interested pede in: interested in.'],
  ['prep', 'good|bad|great|terrible in math|english|soccer|sports|chess|science|history|music|cooking|singing|dancing|drawing|swimming|basketball|volleyball $', '= at =', 'Ser bom em é good at: {0} at {2}.'],
  ['prep', 'similar with|of !course', '= to', 'Parecido com é similar to.'],
  ['prep', 'near of|from !course', '= -', 'Near já é "perto de". Não precisa de {1}.'],
  ['prep', 'behind of !course', '= -', 'Behind já é "atrás de". Não precisa de of.'],
  ['prep', 'in front my|the|your|his|our|their', '= =_of =', 'Na frente de é in front of.'],
  ['prep', `${BE}|sit|sits|live|lives|right next my|the|your|his|her|our`, '= =_to =', 'Ao lado de é next to.'],
  ['prep', 'go|goes|going|went|get|got|come|came|coming|back|drive|drove|walk|walked to home', '= - =', 'Home já é "pra casa" e não precisa de to: {0} home.'],
  ['prep', 'in home $', 'at =', 'Em casa é at home.'],
  ['prep', 'in the internet', 'on = =', 'Na internet é on the internet.'],
  ['prep', 'it|movie|show|news|game|that|this|him|her in the? television $', '= on - TV', 'Na TV é on TV.'],
  ['prep', 'in the beach !<nome>', 'at = =', 'Na praia é at the beach.'],
  ['prep', `${BE} of brazil|recife|fortaleza|bahia|minas`, '= from =', 'Ser de um lugar é be from: from {2}.'],
  ['artigo', 'in|from|to|love|like|visit|visited the brazil !<nome>', '= - =', 'País não leva the: {0} {2}.'],
  ['artigo', `play|plays|played|playing the soccer|basketball|volleyball|tennis|chess|football !<nome>`, '= - =', 'Jogo não leva the: {0} {2}.'],
  ['artigo', 'speak|speaks|study|learn|learning|studying the english|portuguese|spanish|russian $', '= - =', 'Língua não leva the: {0} {2}.'],
  ['prep', 'explain|explains|explained me|us|him', '=_to =', 'Explain pede to antes da pessoa: explain to {1}.'],
  ['troca', 'say|says|said me|us|him', '@tell =', 'Dizer a alguém é tell: {0\'} {1}. Say não leva a pessoa direto.'],
  ['prep', '~was|were|been|is|be tell|tells|told|ask|asks|asked to me|us|him|them', '= - =', '{0} leva a pessoa direto, sem to: {0} {2}.'],
  ['prep', 'discuss|discussed|discussing|discusses about', '= -', 'Discuss já é "conversar sobre". Não precisa de about.'],
  ['prep', 'enter|enters|entered|entering in the|my|a|this|our', '= - =', 'Enter já é "entrar em". Não precisa de in.'],
  ['prep', `${EU} call|calls|called to me|you|him|her|us|them|my`, '= = - =', 'Ligar pra alguém é call direto, sem to: {1} {3}.'],
  ['prep', 'happy birthday for you', '= = to =', 'Parabéns pra você é Happy birthday to you.'],
  ['troca', 'borrow me|us|him', 'lend =', 'Emprestar pra alguém é lend. Borrow é pegar emprestado.'],
  ['troca', 'learn|learned me|him|us', '@teach =', 'Ensinar é teach. Learn é aprender.'],
  ['troca', 'remember me of|to', 'remind = =', 'Fazer lembrar é remind. Remember é a própria pessoa lembrar.'],
  // verbo que o português junta e o inglês separa
  ['troca', `${FAZ} a|the|some? question|questions !mark|marks`, '@ask = =', 'Fazer pergunta é ask: {0\'} {2}.'],
  ['troca', `${FAZ} ${MEU}|the? homework`, '@do = =', 'Fazer o dever é do homework, não make.'],
  ['troca', `${FAZ} sport|sports|exercise|exercises|yoga`, '@do =', 'Fazer {1} é do, não make: {0\'} {1}.'],
  ['troca', 'do|does|did|doing a|many|some|this mistake|mistakes', '@make = =', 'Cometer erro é make: {0\'} {1} {2}.'],
  ['troca', `${FAZ} a|an|the|this english|computer|cooking? course`, '@take = = =', 'Fazer um curso é take a course.'],
  ['troca', `do|does|did|doing|${FAZ} a party`, '@have = =', 'Fazer uma festa é have a party.'],
  ['troca', `do|did|doing|${FAZ} a|some photo|photos|picture|pictures $$`, '@take = =', 'Tirar foto é take: {0\'} {1} {2}.'],
  ['troca', 'lose|loses|lost|losing the|my|a|our bus|train|flight|plane|class', '@miss = =', 'Perder {2} é miss. Lose é perder um objeto ou um jogo.'],
  ['troca', 'take|takes|took|taking breakfast|lunch|dinner !to', '@have =', 'Tomar café, almoçar e jantar vão com have: {0\'} {1}.'],
  ['troca', 'assist|assists|assisted|assisting a|the|to? television|movie|movies|film|series|game|soccer', '@watch - =', 'Assistir é watch. Assist é ajudar.'],
  ['troca', 'i pretend to travel|study|buy|learn|visit|go|get|live|move|marry', '= plan = =', 'Pretend é fingir. Pretender fazer é plan to ou intend to.'],
  ['troca', 'i|he|she|we|they stayed happy|sad|angry|nervous|sick|tired|excited|worried|surprised|rich', '= got =', 'Ficar, quando muda de estado, é get: {0} got {2}. Stay é continuar.'],
  ['troca', 'it makes|made|does hot|cold|heat $$', '= is @quente', 'O tempo não "faz" calor em inglês, ele é quente: it is {2\'}.'],
  ['troca', 'have a|one doubt $', '= = question', 'Ter uma dúvida, na hora de perguntar, é have a question.'],
  ['troca', 'i call me', 'my name is', 'Eu me chamo é My name is...'],
  ['troca', `^ me ${GENTE}|name|house|family|dog|cat`, 'my =', '"Meu" é my. Me é quem recebe a ação.'],
  ['troca', `with|and|of|love|like me ${GENTE}|house|family|dog|cat|friends|parents`, '= my =', '"Meu" é my. Me é quem recebe a ação.'],
  ['troca', '^ me like|want|go|have|need|love', 'i =', 'Quem faz a ação é I. Me é quem recebe.'],
  // frase sem quem faz
  ['sujeito', '^^ is raining|snowing|windy|sunny|cloudy|late|early|cold|hot $', 'it_is =', 'Em inglês toda frase precisa de quem faz, até a chuva: It is {1}.'],
  ['sujeito', '^^ is good|bad|important|easy|difficult|hard|possible|impossible|necessary|better|nice to|that|for', 'it_is = =', 'Em inglês a frase não começa no verbo: It is {1} {2}...'],
  ['sujeito', '^^ is very|too|so <adj> $', 'it_is = =', 'Em inglês a frase não começa no verbo: It is {1} {2}.'],
  ['sujeito', '^^ have|has many|much people|things|places|cars|restaurants|beaches|parks|trees|problems|students|dogs|children in|here|there|at|on', 'there_are = = =', 'Existir não é have em inglês: é there is ou there are.'],
  ['sujeito', '^^ have|has a lot of people|things|places|cars|restaurants|beaches|parks|trees|problems|students|dogs|children in|here|there|at|on', 'there_are = = = = =', 'Existir não é have em inglês: é there is ou there are.'],
  ['sujeito', '^^ in the|my|our|this|that <nome> have|has', '= = = there_is', 'Existir não é have em inglês: é there is ou there are.'],
  ['mais', '~do|does|did there is <num2>|many|several|few <nome> $$', '= are = =', 'Mais de um pede there are.'],
  ['mais', 'there is people|children', '= are =', 'Mais de um pede there are: there are {2}.'],
  ['mais', 'there are a|an|one <nsg> !of|<nome>', '= is = =', 'Um só pede there is.'],
  ['sujeito', '^^ yes|yeah|no? i do? not? really? like|love $', '= = = = = =_it', '{5} precisa do que você gosta: I {5} it.'],
  // singular, plural e quantidade
  ['mais', 'informations|advices|homeworks|furnitures|equipments|luggages|baggages|knowledges|moneys|traffics|softwares|musics', '@conta', 'Em inglês isso não se conta, então não tem plural: {0\'}.'],
  ['mais', 'childrens|peoples|womans|mans|foots|tooths|mouses|wifes|sheeps|persons', '@irregular', 'O plural é irregular: {0\'}.'],
  ['mais', 'a|an information|advice|homework|news|furniture|luggage|money|music $$', 'some =', '{1} não se conta em inglês: some {1}.'],
  ['mais', 'news are|were|have', '= @singular', 'News parece plural, mas é singular: the news {1\'}.'],
  ['mais', 'how many money|water|milk|rice|bread|homework|information|food|sugar|salt|luggage|traffic !<nome>', '= much =', 'O que não se conta pede much: how much {2}.'],
  ['do', '^^ how much cost|costs this|that|it $', '= = does =_cost', 'O preço se pergunta com does: How much does {3} cost?'],
  ['mais', 'how much <nplv> !<nome>', '= many =', 'O que se conta pede many: how many {2}.'],
  ['mais', '~how|so|too many money|water|work|homework|information|food|traffic|rain|sugar|bread|music|noise !<nome>', 'a_lot_of =', 'O que não se conta não leva many: a lot of {1}.'],
  ['mais', '~how|as|too|so|not much people|friends|things|cars|children|books|dogs|places|problems|students|houses', 'many =', 'O que se conta pede many: many {1}.'],
  ['mais', 'so|too much people|friends|things|cars|children|books|dogs|places|problems|students|houses', '= many =', 'O que se conta pede many: {0} many {2}.'],
  ['mais', 'this <npl> !<nome>', 'these =', 'This é um só. Com mais de um é these: these {1}.'],
  ['mais', 'this <nplv> are|were|have', 'these = =', 'This é um só. Com mais de um é these: these {1}.'],
  ['mais', 'these|those|many|several|<num2> <nsg> $$', '= @pl', 'Mais de um leva o plural: {0} {1\'}.'],
  ['mais', 'every|each <npl> !<nome>', '= @sg', '{0} é um de cada vez: {0} {1\'}.'],
  ['mais', 'another <npl> !<nome>', 'other =', 'Another é um só. Com mais de um é other: other {1}.'],
  ['mais', 'others people|things|countries|places|friends|students|cities|cars|books|words|languages', 'other =', 'Antes do nome é other, sem -s: em inglês a palavra que descreve não tem plural.'],
  ['artigo', 'in|to|from|have|want|buy|need|with other <nsg> $$', '= another =', 'Outro, um só, é another: another {2}.'],
  ['prep', 'a lot people|things|money|friends|water|work|food|time|cars|books|places|problems', '= =_of =', 'Muito, antes de um nome, é a lot of.'],
  ['prep', '~the most of people|students|children|teachers|americans|brazilians|cities|countries', '= - =', 'A maioria das pessoas é most people, sem of.'],
  ['prep', 'the most of people', '- = - =', 'A maioria das pessoas é most people, sem the e sem of.'],
  ['tempo', 'all the? days $', 'every - day', 'Todos os dias é every day.'],
  // artigo
  ['artigo', `i|you|he|she ${BE} not? ${PROF} $$`, '= = = @um_=', 'Profissão leva a ou an: {1} {3\'}.'],
  ['artigo', `${GENTE} is|was not? ${PROF} $$`, '= = = @um_=', 'Profissão leva a ou an: {1} {3\'}.'],
  ['artigo', 'a <vogal>', 'an =', 'Antes de som de vogal é an: an {1}.'],
  ['artigo', 'an <consoante>', 'a =', 'Antes de som de consoante é a: a {1}.'],
  ['artigo', `the ${MEU}`, '- =', '{1} já mostra de quem é, então não leva the.'],
  ['artigo', `a|an ${MEU}`, '- =', '{1} não leva a. Ou é {1} friend, ou é a friend of mine.'],
  // ordem
  ['troca', 'a|an <nsg> red|blue|green|yellow|black|white|brown|gray|pink|purple|big|small|beautiful|new|old|expensive|cheap $', '@um2 @2 @1', 'Em inglês a cor e o tamanho vêm antes do nome: {1\'} {2\'}.'],
];

// ------------------------------------------------------------------ o que muda em cada palavra
const verbo = (w: string) => ls(w).find(x => x.cl === 'v'), forma = (w: string, f: number) => { const x = verbo(w); return (x && lema(x.i).formas[f]) || w; };
const troca = (pares: string) => Object.fromEntries(pares.split(' ').map(p => p.split(':'))) as Record<string, string>;
const OBJ = troca('i:me you:you he:him she:her we:us they:them it:it'), POSSE = troca('he:his she:her you:your'), PLURAL = troca('is:are was:were has:have'), SINGULAR = troca('are:is were:was have:has');
const ANY = troca('nothing:anything nobody:anybody nowhere:anywhere'), ED = troca('boring:bored exciting:excited confusing:confused tiring:tired'), MELHOR = troca('good:better bad:worse');
const CONTA = troca('informations:information advices:advice homeworks:homework furnitures:furniture equipments:equipment luggages:luggage baggages:baggage knowledges:knowledge moneys:money traffics:traffic softwares:software musics:music');
const IRREGULAR = troca('childrens:children peoples:people womans:women mans:men foots:feet tooths:teeth mouses:mice wifes:wives sheeps:sheep persons:people');
/** am, is ou are, conforme quem vem antes (ou depois, na pergunta). */
function beDe(antes: string | undefined, depois: string | undefined, passado: boolean) {
  const quem = antes && !['old', 'years', 'not', 'how'].includes(antes) ? antes : depois ?? '';
  if (passado) return /^(you|we|they)$/.test(quem) || CLASSES.npl(quem) ? 'were' : 'was';
  return quem === 'i' ? 'am' : /^(you|we|they)$/.test(quem) || CLASSES.npl(quem) ? 'are' : 'is';
}
const NOMES_FN: Record<string, (w: string, antes?: string, depois?: string) => string> = {
  be: (w, a, d) => beDe(a, d, w === 'had'), foi: (w, a) => beDe(a, undefined, true),
  sente: w => SENTE[w], ed: w => ED[w], s: w => (w === 'have' ? 'has' : forma(w, 1)), base: w => (w === 'has' ? 'have' : forma(w, 0)), past: w => forma(w, 2), part: w => forma(w, 3), ing: w => forma(w, 4),
  er: w => CURTO[w][0], est: w => CURTO[w][1], melhor: w => MELHOR[w], obj: w => OBJ[w], posse: w => POSSE[w], plural: w => PLURAL[w], singular: w => SINGULAR[w], any: w => ANY[w], conta: w => CONTA[w], irregular: w => IRREGULAR[w],
  pl: w => plural(w) ?? w, sg: w => { const x = ls(w).find(y => y.cl === 'n'); return x ? lema(x.i).formas[0] : w; }, um: w => (vogal(w) ? 'an' : 'a'), quente: w => (w === 'heat' ? 'hot' : w),
};

// ------------------------------------------------------------------ o casamento
type Alt = (w: string) => boolean;
type Peca = { t: 'w'; alt: Alt; opc: boolean; varias: boolean } | { t: 'meio' } | { t: 'ini'; frase: boolean } | { t: 'fim'; solta: boolean } | { t: 'nao'; alt: Alt } | { t: 'antes'; alt: Alt };
type Regra = { tema: Tema; pecas: Peca[]; saida: string[]; porque: string };
function alternativas(s: string): Alt {
  const soltas = new Set<string>(), cs: Alt[] = [];
  for (const a of s.split('|')) { const m = a.match(/^<(\w+)>$/); if (m) cs.push(CLASSES[m[1]]); else soltas.add(a); }
  return w => soltas.has(w) || cs.some(c => c(w));
}
let prontas: Regra[] | null = null;
const regras = () => (prontas ??= REGRAS.map(([tema, padrao, conserto, porque]) => ({
  tema, porque, saida: conserto.split(' '),
  pecas: padrao.split(' ').map((p): Peca => p === '^' || p === '^^' ? { t: 'ini', frase: p === '^^' } : p === '$' || p === '$$' ? { t: 'fim', solta: p === '$$' } : p === '...' ? { t: 'meio' }
    : p[0] === '~' ? { t: 'antes', alt: alternativas(p.slice(1)) } : p[0] === '!' ? { t: 'nao', alt: alternativas(p.slice(1)) } : { t: 'w', alt: alternativas(p.replace(/[?+]$/, '')), opc: p.endsWith('?'), varias: p.endsWith('+') }),
})));
const LIGA = new Set('and but because so then when if while or although though'.split(' '));
const NO_MEIO = (w: string) => !CLASSES.vp(w) && !['that', 'who', 'what', 'which', 'because', 'when', 'was', 'were', 'did', 'if'].includes(w);
type Frase = { ws: string[]; /** pausa depois da palavra: 1 vírgula, 2 ponto */ pausa: number[] };
function casa(r: Peca[], k: number, f: Frase, i: number, comeco: number, gs: [number, number][]): [number, number][] | null {
  if (k === r.length) return gs;
  const p = r[k], n = f.ws.length, cortado = i > comeco && f.pausa[i - 1] > 0;
  switch (p.t) {
    case 'ini': return i === 0 || f.pausa[i - 1] >= (p.frase ? 2 : 1) || (!p.frase && LIGA.has(f.ws[i - 1])) ? casa(r, k + 1, f, i, comeco, gs) : null;
    case 'antes': return i > 0 && !f.pausa[i - 1] && p.alt(f.ws[i - 1]) ? null : casa(r, k + 1, f, i, comeco, gs);
    case 'fim': return i >= n || f.pausa[i - 1] > 0 || (p.solta && SOLTA.has(f.ws[i])) ? casa(r, k + 1, f, i, comeco, gs) : null;
    case 'nao': return i < n && !cortado && p.alt(f.ws[i]) ? null : casa(r, k + 1, f, i, comeco, gs);
    case 'meio': for (let j = i; j <= Math.min(n, i + 4); j++) { if (j > i && (f.pausa[j - 2] > 0 && j - 1 > comeco || !NO_MEIO(f.ws[j - 1]))) break; const x = casa(r, k + 1, f, j, comeco, [...gs, [i, j]]); if (x) return x; } return null;
    case 'w': {
      if (i < n && !cortado && p.alt(f.ws[i])) {
        let j = i + 1;
        if (p.varias) while (j < n && !f.pausa[j - 1] && p.alt(f.ws[j])) j++;
        for (; j > i; j--) { const x = casa(r, k + 1, f, j, comeco, [...gs, [i, j]]); if (x) return x; }
      }
      return p.opc ? casa(r, k + 1, f, i, comeco, [...gs, [i, i]]) : null;
    }
  }
}
/** O jeito certo de escrever: I, Monday, English. */
export function grafia(w: string): string {
  if (w === 'i') return 'I';
  if (w === 'oclock') return "o'clock";
  if (DIAS.split('|').includes(w) || MESES.split('|').includes(w)) return w[0].toUpperCase() + w.slice(1);
  const x = procurar(w);
  if (!x.length || !x.every(y => /^[A-Z]/.test(y.lema.formas[y.forma] ?? ''))) return w;
  return x[0].lema.formas[x[0].forma];
}
export type ConsertoEn = Conserto & { tema: Tema };
/** `ws`: palavras já abertas (I'm vira i am), minúsculas. `pausa`: 1 depois de vírgula, 2 depois de ponto. */
export function corrigirEn(ws: string[], pausa: number[] = []): ConsertoEn[] {
  const f: Frase = { ws, pausa: ws.map((_, i) => pausa[i] ?? 0) }, r = new Map<number, ConsertoEn>(), usadas = new Set<number>();
  for (const g of regras()) for (let i = 0; i < ws.length; i++) {
    const gs = casa(g.pecas, 0, f, i, i, []);
    if (!gs) continue;
    const novas = gs.map(([a, b], k) => {
      const parte = g.saida[k] ?? '=', palavra = ws.slice(a, b).join(' ');
      if (a === b) return '';
      return parte.split('_').map(x => {
        if (x === '=') return palavra;
        if (x === '-') return '';
        if (x[0] !== '@') return x;
        const n = x.match(/^@(\d)$/), u = x.match(/^@um(\d)$/), nome = x.slice(1);
        const grupo = (q: string) => { const [c, d] = gs[+q]; return ws.slice(c, d).join(' '); };
        if (n) return grupo(n[1]);
        if (u) return NOMES_FN.um(grupo(u[1]));
        if (NOMES_FN[nome]) return NOMES_FN[nome](palavra, ws[a - 1], ws[b]);
        // o verbo certo, na mesma forma do que a pessoa usou: made vira asked
        const de = verbo(palavra), para = verbo(nome);
        return para ? lema(para.i).formas[Math.min(de?.f ?? 0, 4)] : nome;
      }).filter(Boolean).join(' ');
    });
    const mudou = gs.map(([a, b], k) => [a, b, novas[k]] as const).filter(([a, b, s]) => b > a && s !== ws.slice(a, b).join(' '));
    if (!mudou.length || mudou.some(([a, b]) => { for (let q = a; q < b; q++) if (usadas.has(q)) return true; return false; })) continue;
    // a palavra que já ajudou num conserto não é mexida por outro
    gs.forEach(([a, b]) => { for (let q = a; q < b; q++) usadas.add(q); });
    const motivo = g.porque.replace(/\{(\d)('?)\}/g, (_, k, l) => { const [a, b] = gs[+k]; return (l ? novas[+k] : ws.slice(a, b).join(' ')).split(' ').map(grafia).join(' '); });
    const porque = motivo[0].toUpperCase() + motivo.slice(1);
    mudou.forEach(([a, b, s]) => { for (let q = a; q < b; q++) r.set(q, { i: q, de: ws[q], para: q === a ? s : '', porque, tema: g.tema }); });
  }
  return [...r.values()].sort((a, b) => a.i - b.i);
}

let existentes: Set<string> | null = null;
/** A palavra existe em inglês, mesmo que o curso não ensine? */
export function existe(w: string): boolean {
  if (w === 'oclock' || procurar(w).length || foraDoDicionario(w) || NUM.has(w)) return true;
  if (!existentes) {
    existentes = new Set(); let ant = '';
    for (const m of PALAVRAS_EN.matchAll(/([0-9A-Z])([a-z]*)/g)) { const k = parseInt(m[1], 36); ant = ant.slice(0, k) + m[2]; existentes.add(ant); }
  }
  return existentes.has(w) || (w.endsWith('s') && existentes.has(w.slice(0, -1)));
}

const COMUM: Record<Tema, string> = {
  be: 'Idade, fome, frio, sono e "estar" vão com be: am, is, are.',
  s: 'Com he, she e it o verbo ganha -s. Com os outros, não.',
  do: 'Pra negar e perguntar, quem trabalha é o do. Ele leva o tempo e a pessoa, e o verbo fica parado.',
  to: 'Dois verbos seguidos quase sempre pedem to no meio. Com can, must, should e will, não.',
  ing: 'Depois do be e depois de preposição, o verbo leva -ing.',
  prep: 'Cada verbo tem a sua preposição, e quase nunca é a do português.',
  mais: 'Veja se é um ou mais de um, e se dá pra contar.',
  artigo: 'Olhe a palavrinha antes do nome: a, an, the ou nada.',
  tempo: 'O tempo do verbo tem que combinar com o quando.',
  troca: 'É palavra parecida com a do português, mas que diz outra coisa.',
  sujeito: 'Em inglês toda frase precisa de quem faz.',
};
export const comumEn = (t: Tema) => COMUM[t];
export type { Tema };
