// Baixa as gravações de russos de verdade (Wikimedia Commons) que entram no treino de ouvido: uma por vez e devagar.
// uso, na pasta do Verbo: node ferramentas/gente/baixa.mjs [caminho do ffmpeg]
// O contato que vai em cada pedido é só o endereço do código do Verbo. O dono deixou em 25/12/2026.
// Pode parar e rodar de novo: o que já veio não é baixado outra vez.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url)), lista = JSON.parse(readFileSync(path.join(AQUI, 'gravacoes.json'), 'utf8'));
const brutos = path.join(tmpdir(), 'verbo-gente'), prontos = path.join(AQUI, 'opus'), ffmpeg = process.argv[2] ?? 'ffmpeg';
const CONTATO = 'Verbo/1.1 (https://github.com/Enio-123/Verbo)', PAUSA = 3000, dorme = ms => new Promise(ok => setTimeout(ok, ms));
const tem = f => existsSync(f) && statSync(f).size > 0;
mkdirSync(brutos, { recursive: true }); mkdirSync(prontos, { recursive: true });

async function pede(url) {
  for (let k = 0; k < 4; k++) {
    const r = await fetch(url, { headers: { 'User-Agent': CONTATO } });
    if (r.ok) return Buffer.from(await r.arrayBuffer());
    const espera = Number(r.headers.get('retry-after')) || 60;
    if (r.status !== 429 && r.status !== 503) throw new Error(`o site respondeu ${r.status}`);
    console.log(`o site pediu pra esperar ${espera} s`); await dorme((espera + 5) * 1000);
  }
  throw new Error('o site continua pedindo pra esperar');
}

let novas = 0, falhas = 0;
for (const g of lista) {
  const nome = String(g.n).padStart(3, '0'), bruto = path.join(brutos, nome + path.extname(g.url)), pronto = path.join(prontos, `${nome}.opus`);
  if (tem(pronto)) continue;
  try {
    if (!tem(bruto)) { const b = await pede(g.url); writeFileSync(`${bruto}.meio`, b); renameSync(`${bruto}.meio`, bruto); novas++; await dorme(PAUSA); }
    execFileSync(ffmpeg, ['-v', 'error', '-y', '-i', bruto, '-vn', '-map_metadata', '-1', '-ac', '1', '-ar', '48000', '-c:a', 'libopus', '-b:a', '96k', pronto]);
    console.log(`${nome} ${g.titulo}`);
  } catch (e) {
    falhas++; console.log(`FALHOU ${nome} ${g.titulo}: ${String(e.message).split('\n')[0]}`);
    if (/continua pedindo/.test(e.message)) break;
  }
}
console.log(`${lista.filter(g => tem(path.join(prontos, `${String(g.n).padStart(3, '0')}.opus`))).length} de ${lista.length} prontas; ${novas} baixadas agora; ${falhas} falharam`);
