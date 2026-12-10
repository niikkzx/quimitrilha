import QRCode from './vendor/qrcode.js';
import {esc,pad,bread,icon,difficultyTag,download,toast,url,readStore,writeStore} from './ui.js';

export function validatePublicBase(value) {
 let u;try{u=new URL(value)}catch{throw new Error('Informe uma URL pública completa, começando com https://.')}
 const h=u.hostname.toLowerCase();
 if(u.protocol!=='https:'||u.username||u.password||u.search||u.hash||u.port)throw new Error('Use HTTPS, sem senha, porta, parâmetros ou fragmentos.');
 if(!h.includes('.')||h.includes(':')||/^\d+(\.\d+){3}$/.test(h)||/(^|\.)(localhost|local|internal|invalid|test|example|example\.com|example\.org|example\.net)$/.test(h)||/(^|\.)(ngrok(-free)?\.app|ngrok\.io|trycloudflare\.com)$/.test(h))throw new Error('Use a hospedagem pública definitiva; endereços locais, de exemplo e túneis temporários não servem para impressão.');
 u.pathname=u.pathname.replace(/\/+$/,'')+'/';
 return u.href;
}
export function makeQR(text) {
 // Arase: Q (3) gives about 25% error correction. Quiet zone is added below.
 const qr=new QRCode(-1,3);qr.addData(text);qr.make();return qr;
}
export function qrSVG(text) {
 const qr=makeQR(text),n=qr.getModuleCount(),size=n+8;let path='';
 for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(qr.isDark(y,x))path+=`M${x+4} ${y+4}h1v1h-1z`;
 return `<svg xmlns="http://www.w3.org/2000/svg" class="qr-image" viewBox="0 0 ${size} ${size}" role="img" aria-label="QR Code" shape-rendering="crispEdges"><rect width="${size}" height="${size}" fill="#fff"/><path d="${path}" fill="#000"/></svg>`;
}
function canvasQR(text){const qr=makeQR(text),n=qr.getModuleCount(),scale=12,canvas=document.createElement('canvas');canvas.width=canvas.height=(n+8)*scale;const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.fillStyle='#000';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(qr.isDark(y,x))ctx.fillRect((x+4)*scale,(y+4)*scale,scale,scale);return canvas}
// ZIP store format, UTF-8 filenames. No remote library or compression required.
function crc32(bytes){let c=0xffffffff;for(const b of bytes){c^=b;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0)}return(c^0xffffffff)>>>0}
function u16(n){return[n&255,(n>>>8)&255]}function u32(n){return[n&255,(n>>>8)&255,(n>>>16)&255,(n>>>24)&255]}
export function zipFiles(files){const enc=new TextEncoder(),local=[],central=[];let offset=0;for(const [name,content] of files){const filename=enc.encode(name),bytes=typeof content==='string'?enc.encode(content):content,crc=crc32(bytes);const header=new Uint8Array([0x50,0x4b,3,4,...u16(20),...u16(0x800),...u16(0),...u16(0),...u16(33),...u32(crc),...u32(bytes.length),...u32(bytes.length),...u16(filename.length),...u16(0),...filename]);local.push(header,bytes);central.push(new Uint8Array([0x50,0x4b,1,2,...u16(20),...u16(20),...u16(0x800),...u16(0),...u16(0),...u16(33),...u32(crc),...u32(bytes.length),...u32(bytes.length),...u16(filename.length),...u16(0),...u16(0),...u16(0),...u16(0),...u32(0),...u32(offset),...filename]));offset+=header.length+bytes.length}const centralSize=central.reduce((n,v)=>n+v.length,0);return new Blob([...local,...central,new Uint8Array([0x50,0x4b,5,6,...u16(0),...u16(0),...u16(files.length),...u16(files.length),...u32(centralSize),...u32(offset),...u16(0)])],{type:'application/zip'})}

export function qrPage(main,cards,manifest){
 let base=manifest.publicBaseUrl||readStore('qr-base',''),codes=[];
 main.innerHTML=`<div class="wrap"><div class="page-intro">${bread('Central de QR Codes')}<div class="eyebrow">Para quem prepara o jogo</div><h1>A conexão entre<br>a carta e a ciência.</h1><p>40 QR Codes exclusivos. Cada um abre sua carta, com alto contraste e área branca de proteção.</p></div><section class="card qr-settings"><h2>Configure o endereço público.</h2><p>Use o domínio definitivo do site. Se ele mudar depois da impressão, os QR Codes antigos continuam apontando para o endereço anterior. Não use o endereço de uma prévia.</p><form class="qr-config-form" id="qr-config"><label class="sr-only" for="qr-base">URL pública base</label><input type="url" id="qr-base" placeholder="https://seu-usuario.github.io/quimitrilha/" value="${esc(base)}" required><button class="button" type="submit">Gerar 40 QR Codes</button></form><p class="qr-error" id="qr-error" role="alert"></p><div class="actions" style="margin-top:20px"><button class="button secondary" id="qr-export" disabled>${icon('download')}Exportar 40 SVGs</button><button class="button secondary" id="qr-print" disabled>${icon('qr')}Imprimir versos A4</button><a class="button secondary" id="qr-pdf" href="${url('downloads/quimitrilha_versos_A4.pdf')}" hidden>${icon('download')}PDF para recortar</a><a class="button secondary" id="qr-pdf-duplex" href="${url('downloads/quimitrilha_versos_duplex_A4.pdf')}" hidden>${icon('download')}PDF frente e verso</a></div><label class="check-label"><input type="checkbox" id="mirror-backs" checked> Espelhar colunas para impressão frente e verso (virar na borda longa)</label><p class="qr-mobile-note">A4, retrato, tamanho real (100%), sem cabeçalhos e rodapés. Duas colunas de 10 cm e cinco linhas de 5,7 cm, sem espaços nem linhas tracejadas. Use a versão espelhada no verso da folha; para colar versos separados, desmarque a opção. Faça uma prova antes de imprimir o conjunto.</p><p class="validated-count" id="qr-count" role="status"></p></section><div class="qr-grid" id="qr-grid"></div></div>`;
 const render=()=>{
  try{base=validatePublicBase(main.querySelector('#qr-base').value);main.querySelector('#qr-error').textContent=''}catch(e){main.querySelector('#qr-error').textContent=e.message;main.querySelector('#qr-export').disabled=true;main.querySelector('#qr-print').disabled=true;main.querySelector('#qr-pdf').hidden=true;main.querySelector('#qr-pdf-duplex').hidden=true;main.querySelector('#qr-count').textContent='';main.querySelector('#qr-grid').innerHTML='';codes=[];return}
  writeStore('qr-base',base);codes=cards.map(c=>({id:c.id,url:new URL(`carta/${pad(c.id)}/?jogo=1`,base).href}));
  main.querySelector('#qr-grid').innerHTML=cards.map((c,i)=>`<article class="card qr-item"><h3>CARTA ${pad(c.id)}</h3>${difficultyTag(c.difficulty)}${qrSVG(codes[i].url)}<div class="actions"><button class="button secondary" data-download="svg" data-id="${c.id}">Salvar SVG</button><button class="button secondary" data-download="png" data-id="${c.id}">Salvar PNG</button><a class="button secondary" href="${esc(codes[i].url)}" target="_blank" rel="noopener">Abrir carta</a></div></article>`).join('');
  main.querySelector('#qr-export').disabled=false;main.querySelector('#qr-print').disabled=false;main.querySelector('#qr-count').textContent='40 códigos gerados com destinos exclusivos. Confira o domínio e teste a leitura antes de imprimir.';
  // A packaged PDF is shown only for the exact domain for which it was generated.
  main.querySelector('#qr-pdf').hidden=!(manifest.printAssetsAvailable&&base===manifest.publicBaseUrl);main.querySelector('#qr-pdf-duplex').hidden=main.querySelector('#qr-pdf').hidden;
  main.querySelectorAll('[data-download]').forEach(b=>b.onclick=()=>{const code=codes.find(c=>c.id===+b.dataset.id);if(b.dataset.download==='svg')download(new Blob([qrSVG(code.url)],{type:'image/svg+xml'}),`quimitrilha_carta_${pad(code.id)}.svg`);else canvasQR(code.url).toBlob(blob=>{if(blob)download(blob,`quimitrilha_carta_${pad(code.id)}.png`)},'image/png')});
 };
 main.querySelector('#qr-config').onsubmit=e=>{e.preventDefault();render()};
 main.querySelector('#qr-base').oninput=()=>{main.querySelector('#qr-export').disabled=true;main.querySelector('#qr-print').disabled=true;main.querySelector('#qr-pdf').hidden=true;main.querySelector('#qr-pdf-duplex').hidden=true;main.querySelector('#qr-grid').innerHTML='';main.querySelector('#qr-count').textContent='Endereço alterado. Gere novamente os códigos.';codes=[]};
 main.querySelector('#qr-export').onclick=()=>{if(codes.length!==40)return;const files=codes.map(c=>[`carta_${pad(c.id)}.svg`,qrSVG(c.url)]);files.push(['destinos.csv','carta,url\n'+codes.map(c=>`${pad(c.id)},${c.url}`).join('\n')]);download(zipFiles(files),'quimitrilha_40_qrcodes.zip');toast('Arquivo com os 40 SVGs e os destinos preparado.')};
 main.querySelector('#qr-print').onclick=()=>{
  if(codes.length!==40)return;document.querySelector('.qr-print-sheets')?.remove();const mirror=main.querySelector('#mirror-backs').checked,sheets=document.createElement('div');sheets.className='qr-print-sheets';
  sheets.innerHTML=Array.from({length:4},(_,page)=>{let ids=Array.from({length:10},(_,i)=>page*10+i+1);if(mirror)ids=ids.flatMap((v,i)=>i%2?[]:[ids[i+1],v]);return `<div class="qr-print-sheet">${ids.map(id=>`<div class="printed-back"><strong>QUIMITRILHA</strong><h3>CARTA ${pad(id)}</h3>${qrSVG(codes[id-1].url)}<p>Escaneie para descobrir a resposta</p></div>`).join('')}</div>`}).join('');document.body.append(sheets);document.body.classList.add('qr-print');window.print();
 };
 window.addEventListener('afterprint',()=>document.body.classList.remove('qr-print'));
 if(base)render();
}
