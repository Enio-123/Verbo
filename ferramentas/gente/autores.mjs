// Pergunta ao Wikimedia Commons quem gravou cada palavra e com que licença, pra dar o crédito certo na tela Créditos.
// uso, na pasta do Verbo: node ferramentas/gente/autores.mjs   (são 3 pedidos, com o mesmo contato do baixa.mjs)
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url)), lista = JSON.parse(readFileSync(path.join(AQUI, 'gravacoes.json'), 'utf8'));
const CONTATO = 'Verbo/1.1 (https://github.com/Enio-123/Verbo)', dorme = ms => new Promise(ok => setTimeout(ok, ms));
const liso = h => (h ?? '').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&#0?39;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim().slice(0, 160);
const saida = [];
for (let i = 0; i < lista.length; i += 40) {
  const lote = lista.slice(i, i + 40), corpo = new URLSearchParams({ action: 'query', format: 'json', formatversion: '2', prop: 'imageinfo', iiprop: 'user|extmetadata', iiextmetadatafilter: 'Artist|Credit|Attribution|LicenseShortName|LicenseUrl|ImageDescription', titles: lote.map(g => `File:${g.titulo}`).join('|') });
  const r = await fetch('https://commons.wikimedia.org/w/api.php', { method: 'POST', headers: { 'User-Agent': CONTATO, 'Content-Type': 'application/x-www-form-urlencoded' }, body: corpo });
  if (!r.ok) { console.log(`o site respondeu ${r.status}, espera ${r.headers.get('retry-after') ?? '?'} s`); process.exit(1); }
  const j = await r.json(), nome = new Map((j.query.normalized ?? []).map(n => [n.to, n.from]));
  for (const p of j.query.pages) {
    const g = lote.find(x => [p.title, nome.get(p.title)].includes(`File:${x.titulo}`)), m = p.imageinfo?.[0]?.extmetadata ?? {}, v = k => liso(m[k]?.value);
    if (g) saida.push([g.n, v('Artist'), v('Credit'), v('Attribution'), v('LicenseShortName'), v('LicenseUrl'), p.imageinfo?.[0]?.user ?? '', v('ImageDescription')]);
  }
  await dorme(3000);
}
saida.sort((a, b) => a[0] - b[0]);
writeFileSync(path.join(AQUI, 'autores.json'), '[\n' + saida.map(x => JSON.stringify(x)).join(',\n') + '\n]\n');
console.log(`${saida.length} de ${lista.length} com autor em ferramentas/gente/autores.json`);
