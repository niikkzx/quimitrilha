import {readFile,stat} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const root=new URL('../',import.meta.url);
const cards=JSON.parse(await readFile(new URL('site/data/cards.json',root),'utf8'));
const source=JSON.parse(await readFile(new URL('site/data/source-manifest.json',root),'utf8'));
assert.equal(cards.length,40);assert.equal(source.fronts.length,40);
for(let i=0;i<40;i++){
 const c=cards[i],front=source.fronts[i];assert.equal(c.id,i+1);assert.equal(c.difficulty,i<15?'easy':i<30?'medium':'hard');
 const fixed={id:c.id,difficulty:c.difficulty,category:c.category,question:c.question,options:c.options};
 assert.deepEqual(fixed,front,`Frente alterada na carta ${c.id}`);
 assert.deepEqual(c.options.map(o=>o.id),['A','B','C','D']);assert.ok(c.options.every(o=>o.text.length));assert.ok(c.options.some(o=>o.id===c.correctAnswer));
 for(const key of ['explanation','curiosity','visualizationType'])assert.ok(c[key]?.length,`${key} ausente na carta ${c.id}`);
}
const pdf=await readFile(new URL('source/quimitrilha_frentes_final.pdf',root));assert.equal(createHash('sha256').update(pdf).digest('hex'),source.sourceSha256,'O PDF de origem foi alterado');
assert.equal(source.transcriptionReviewed,true);
if(process.argv.includes('--release')){
 const {validatePublicBase}=await import('../site/assets/qr.js');const base=validatePublicBase(source.publicBaseUrl);assert.equal(source.printAssetsAvailable,true);
 const report=JSON.parse(await readFile(new URL('site/downloads/validacao_qrcodes.json',root),'utf8'));assert.equal(report.count,40);assert.equal(report.decodedCount,40);assert.equal(report.publicBaseUrl,base);
 for(const c of cards){await stat(new URL(`dist/carta/${String(c.id).padStart(2,'0')}/index.html`,root));assert.equal(report.qrCodes[c.id-1].url,new URL(`carta/${String(c.id).padStart(2,'0')}/?jogo=1`,base).href)}
}
console.log('Conferência aprovada: 40 cartas, 160 alternativas, ordem, dificuldades, conteúdo educacional e hash do PDF.');
