import {makeQR} from '../site/assets/qr.js';
import {readFile,writeFile} from 'node:fs/promises';
const m=JSON.parse(await readFile(new URL('../site/data/source-manifest.json',import.meta.url),'utf8'));
const matrices=[];
for(let id=1;id<=40;id++){const url=new URL(`carta/${String(id).padStart(2,'0')}/?jogo=1`,m.publicBaseUrl).href;const q=makeQR(url);matrices.push({id,url,matrix:q.modules})}
await writeFile(new URL('../output/browser-qr-matrices.json',import.meta.url),JSON.stringify(matrices));
console.log('40 matrizes do gerador do navegador exportadas para decodificação independente.');
