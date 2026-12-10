import {readFile, writeFile, mkdir, cp, rm} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const root = fileURLToPath(new URL('../', import.meta.url));
const out = path.join(root, 'dist');
await rm(out, {recursive:true, force:true});
await mkdir(out, {recursive:true});
await cp(path.join(root, 'site'), out, {recursive:true});
const template = await readFile(path.join(root, 'site/index.html'), 'utf8');
const pages = [
  ['cartas', 'cards', 'As cartas'], ['laboratorio', 'labs', 'Laboratório interativo'],
  ['como-jogar', 'guide', 'Como funciona'],
  ['tabela-periodica','periodic','Tabela periódica'], ['glossario','glossary','Glossário'],
  ['qrcodes','qrcodes','Central de QR Codes'],
  ...Array.from({length:40}, (_, i) => [`carta/${String(i+1).padStart(2,'0')}`, `card-${i+1}`, `Carta ${String(i+1).padStart(2,'0')}`])
];
for (const [slug, page, title] of pages) {
  const prefix = '../'.repeat(slug.split('/').length);
  let html = template.replace('data-page="home"', `data-page="${page}"`).replace('<title>QUIMITRILHA · A química sai do papel</title>', `<title>${title} · QUIMITRILHA</title>`);
  html = html.replaceAll('href="assets/', `href="${prefix}assets/`).replaceAll('src="assets/', `src="${prefix}assets/`);
  html = html.replaceAll('href="./', `href="${prefix}`);
  await mkdir(path.join(out, slug), {recursive:true});
  await writeFile(path.join(out, slug, 'index.html'), html);
}
await writeFile(path.join(out, '.nojekyll'), '');
const manifest=JSON.parse(await readFile(path.join(root,'site/data/source-manifest.json'),'utf8'));
const base=process.env.PUBLIC_BASE_URL||manifest.publicBaseUrl||'';
const home=base?new URL(base).href:'./';
await writeFile(path.join(out,'404.html'),`<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Fora da trilha · QUIMITRILHA</title><style>body{margin:0;min-height:100vh;display:grid;place-content:center;background:#0b162c;color:#f1f5f9;font:18px/1.6 system-ui;padding:30px}h1{font-size:clamp(32px,6vw,60px);line-height:1.1}a{color:#22d3ee}p{max-width:600px;color:#b1c2d8}</style><main><p>QUIMITRILHA · 404</p><h1>Essa página está fora da trilha.</h1><p>As cartas vão de 01 a 40. Volte ao início para encontrar seu próximo desafio.</p><a href="${home}">Voltar ao início</a></main></html>`);
console.log('Site gerado: dist/ · início, acervo, laboratório, guia e 40 rotas de cartas.');
