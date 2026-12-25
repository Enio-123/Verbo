// Ouvido russo: pares de palavras que para um brasileiro parecem iguais.
// Cada som tem uma dica de como separar os dois. "iguais" é o contrário: a escrita muda e o som não.
export type ParSom = { a: string; aPt: string; b: string; bPt: string };
export type Contraste = { id: string; desde: string; titulo: string; dica: string; iguais?: boolean; pares: ParSom[] };

const c = (id: string, desde: string, titulo: string, dica: string, ps: string, iguais?: boolean): Contraste => ({
  id, desde, titulo, dica, iguais,
  pares: ps.trim().split('\n').map(l => { const [a, b] = l.split(' / ').map(x => x.trim()); const [ar, ap] = a.split(' = '); const [br, bp] = b.split(' = '); return { a: ar, aPt: ap, b: br, bPt: bp }; }),
});

export const contrastes: Contraste[] = [
  c('forca', 'alf4', 'A força muda de lugar', 'As letras são as mesmas. Escute qual vogal é mais longa e mais forte.', `
за\`мок = castelo / замо\`к = cadeado
му\`ка = tormento / мука\` = farinha
до\`ма = em casa / дома\` = casas
а\`тлас = atlas / атла\`с = cetim
сто\`ит = custa / стои\`т = está de pé
у\`же = mais estreito / уже\` = já
пла\`чу = eu choro / плачу\` = eu pago
о\`рган = órgão do corpo / орга\`н = órgão de igreja
доро\`га = estrada / дорога\` = cara, querida
кру\`жки = canecas / кружки\` = clubes, rodinhas`),
  c('iguais', 'alf3', 'Escrita diferente, mesmo som', 'No fim da palavra, Б, Г, Д e З soam como П, К, Т e С. E О e Е sem força mudam de som. Alguns pares soam iguais de verdade.', `
код = código / кот = gato
луг = campina / лук = cebola
рог = chifre / рок = rock
плод = fruto / плот = jangada
пруд = laguinho / прут = vara
лиса\` = raposa / леса\` = florestas
труд = trabalho duro / трут = eles esfregam
гриб = cogumelo / грипп = gripe
род = gênero, linhagem / рот = boca
везти\` = levar de carro / вести\` = conduzir`, true),
  c('gkh', 'alf3', 'Г, К e Х no começo', 'К é seco, Г tem voz na garganta, Х é só ar, como o "rr" de carro.', `
год = ano / ход = jogada, andamento
го\`лод = fome / хо\`лод = frio
кол = estaca / гол = gol
кот = gato / год = ano
гром = trovão / хром = cromo
ко\`рка = casca / го\`рка = morrinho
кора\` = casca de árvore / гора\` = montanha
ход = jogada, andamento / код = código`),
  c('ts', 'alf4', 'Ц ou С', 'Ц começa com um "t" colado no "s". С é só o "s".', `
цвет = cor / свет = luz
цел = inteiro / сел = ele sentou
отца\` = do pai / оса\` = vespa
лиц = dos rostos / лис = raposo
цвела\` = florescia / свела\` = ela juntou
расцве\`т = florescimento, auge / рассве\`т = amanhecer
оцени\`ть = avaliar / осени\`ть = vir de repente (uma ideia)
цвести\` = florescer / свести\` = juntar, reunir`),
  c('yi', 'alf5', 'Ы ou И', 'Em И a língua vai pra frente e o som fica fino. Em Ы ela recua e o som fica mais fundo.', `
быть = ser / бить = bater
был = ele era / бил = ele batia
мыл = ele lavava / мил = querido
пыл = ardor / пил = ele bebia
выть = uivar / вить = tecer
ныть = choramingar / нить = fio
мы\`шка = ratinho / ми\`шка = ursinho
сы\`то = bem alimentado / си\`то = peneira
ты\`кать = cutucar / ти\`кать = fazer tique-taque
забы\`ть = esquecer / заби\`ть = martelar, marcar gol
просты\`ть = pegar um resfriado / прости\`ть = perdoar`),
  c('mole', 'alf5', 'Consoante dura ou mole', 'Antes de Я, Ё, Ю e Е a consoante amolece: a língua encosta no céu da boca, como no "nh" e no "lh".', `
рад = contente / ряд = fila
мал = pequeno demais / мял = ele amassava
лук = cebola / люк = alçapão
нос = nariz / нёс = ele carregava
вол = boi / вёл = ele conduzia
мать = mãe / мять = amassar
суда\` = navios / сюда\` = pra cá
ток = corrente elétrica / тёк = escorria
то\`мный = lânguido / тёмный = escuro
лот = lote / лёд = gelo`),
  c('tt', 'alf5', 'Т ou ТЬ no fim', 'No ТЬ sobra um chiadinho fino depois do "t", quase um "ts" bem leve.', `
брат = irmão / брать = pegar
мат = xeque-mate / мать = mãe
быт = vida diária / быть = ser
говори\`т = ele fala / говори\`ть = falar
ест = ele come / есть = existe, comer
пят = dos calcanhares / пять = cinco
звони\`т = ele liga / звони\`ть = ligar
спеши\`т = ele tem pressa / спеши\`ть = ter pressa
вы\`пит = bebido até o fim / вы\`пить = beber até o fim
сто\`ит = custa / сто\`ить = custar
шест = vara comprida / шесть = seis
жест = gesto / жесть = folha de metal, lata`),
  c('ll', 'a1u4', 'Л ou ЛЬ no fim', 'Л é grosso, quase um "u" no fundo da boca. ЛЬ é claro, com a língua na frente.', `
у\`гол = canto / у\`голь = carvão
ел = ele comia / ель = pinheiro
мел = giz / мель = banco de areia
пыл = ardor / пыль = poeira
дал = ele deu / даль = lonjura
стал = ele virou / сталь = aço
был = ele era / быль = história verdadeira
по\`лка = prateleira / по\`лька = polonesa, polca`),
  c('nn', 'a1u6', 'Н, Р ou С no fim, com ou sem Ь', 'Com Ь a língua encosta no céu da boca: НЬ soa quase "nh".', `
вон = fora / вонь = fedor
стан = acampamento / стань = vire, torne-se
жар = calor / жарь = frite
уда\`р = golpe / уда\`рь = bata
го\`рка = morrinho / го\`рько = amargo
вес = peso / весь = todo
кон = rodada de um jogo / конь = cavalo
ба\`нка = pote / ба\`нька = sauninha
хор = coral / хорь = furão
я\`сен = está claro / я\`сень = freixo, uma árvore`),
  c('sch', 'a1u2', 'Ш ou Щ', 'Ш é grosso, com a língua pra trás. Щ é longo e fino, quase sorrindo.', `
прошу\` = eu peço / прощу\` = eu perdoo
плюш = pelúcia / плющ = hera
шит = costurado / щит = escudo
шёлка = da seda / щёлка = frestinha
шок = choque, susto / щёк = das bochechas
помеша\`ть = atrapalhar, mexer / помеща\`ть = colocar, acomodar
вмеша\`ться = se intrometer / вмеща\`ться = caber dentro`),
  c('tch', 'a1u2', 'Ч ou Щ', 'Ч começa com um "t" seco. Щ é só chiado, e dura mais.', `
плач = choro / плащ = capa de chuva
чёлка = franja / щёлка = frestinha
лечь = deitar / лещ = um peixe
чека\` = pino / щека\` = bochecha
мочь = poder, conseguir / мощь = potência`),
  c('moi', 'a1u3', 'Й ou И no fim', 'Й é um "i" rápido, grudado na vogal. И é uma sílaba inteira.', `
мой = meu / мои\` = meus
твой = teu / твои\` = teus
бой = luta / бои\` = lutas
свой = seu próprio / свои\` = seus próprios
трамва\`й = bonde / трамва\`и = bondes
поцелу\`й = beijo / поцелу\`и = beijos
гобо\`й = oboé / гобо\`и = oboés`),
];
