import { Errada, Metodo, Papel, Pedaco } from './tipos';

// Os textos do método ficam num formato de linhas (um caractere no começo diz o que é a linha).
// Aqui cada unidade é lida só quando alguém abre, para o app não gastar memória com as 102 de uma vez.

// No texto o acento tônico é ' depois da vogal russa. Dentro do app ele é ` (igual ao curso).
export const comCrase = (s: string) => s.replace(/([аеиоуыэюяАЕИОУЫЭЮЯ])'/g, '$1`');

export function pedacos(s: string): Pedaco[] {
  const r: Pedaco[] = [];
  let fim = 0;
  for (const m of s.matchAll(/\[([^\]:]+)(?::([qrogdc]))?\]/g)) {
    if (m.index! > fim) r.push({ t: s.slice(fim, m.index) });
    r.push({ t: m[1], destaque: true, papel: m[2] as Papel | undefined });
    fim = m.index! + m[0].length;
  }
  if (fim < s.length) r.push({ t: s.slice(fim) });
  return r;
}

const campos = (s: string) => s.split('|').map(x => x.trim());

function errada(s: string): Errada {
  const i = s.indexOf(': ');
  return i < 0 ? { op: s, porque: '' } : { op: s.slice(0, i).trim(), porque: s.slice(i + 2).trim() };
}

export function lerMetodo(id: string, texto: string): Metodo {
  const m: Metodo = { id, pares: [], pergunta: '', certa: '', erradas: [], dica: '', regra: '', ponte: '', sentidos: [], ineditas: [], leituras: [], porques: [] };
  for (const crua of texto.split('\n')) {
    const linha = comCrase(crua.trim());
    if (!linha) continue;
    const i = linha.indexOf(' ');
    const tipo = linha.slice(0, i), resto = linha.slice(i + 1).trim();
    if (tipo === 'P') { const [a, aPt, b, bPt] = campos(resto); m.pares.push({ a: pedacos(a), aPt, b: pedacos(b), bPt }); }
    else if (tipo === 'Q') m.pergunta = resto;
    else if (tipo === '+') m.certa = resto;
    else if (tipo === '-') { const [op, porque = ''] = campos(resto); m.erradas.push({ op, porque }); }
    else if (tipo === '?') m.dica = resto;
    else if (tipo === 'R') m.regra = resto;
    else if (tipo === 'B') m.ponte = resto;
    else if (tipo === 'S') {
      const [q, corpo = ''] = resto.split(' :: ');
      const [ru, certo, err, porque, c1, c2] = campos(corpo);
      m.sentidos.push({ q, ru: pedacos(ru), certo, errado: err, porque, cenas: c1 && c2 ? [c1, c2] : undefined });
    } else if (tipo === 'I') { const [ru, pt, certa, ...es] = campos(resto); m.ineditas.push({ ru, pt, certa, erradas: es.map(errada) }); }
    else if (tipo === 'L') { const [ru, certa, ...es] = campos(resto); m.leituras.push({ ru, certa, erradas: es.map(errada) }); }
    else if (/^W\d+$/.test(tipo)) m.porques[Number(tipo.slice(1))] = campos(resto);
    else if (tipo === 'G') m.porques.push(campos(resto).slice(2).map(o => errada(o).porque)); // inglês: o motivo vem junto da lacuna
  }
  return m;
}

export const textoLiso = (ps: Pedaco[]) => ps.map(p => p.t).join('');
