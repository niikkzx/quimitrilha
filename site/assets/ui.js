export const ROOT = new URL('../', import.meta.url);
export const url = path => new URL(path, ROOT).href;
export const esc = text => String(text ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const num = (n, digits=2) => new Intl.NumberFormat('pt-BR',{maximumFractionDigits:digits}).format(n);
export const sci = n => {const [mantissa,exponent]=n.toExponential(2).split('e'),sup={'0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹','-':'⁻','+':''};return mantissa.replace('.',',')+' × 10'+[...String(Number(exponent))].map(c=>sup[c]).join('')};
export const pad = n => String(n).padStart(2,'0');
export const difficulty = {easy:['Fácil','Explorador científico'],medium:['Médio','Cientista em treinamento'],hard:['Difícil','Mestre da química']};
export const icon = (name, extra='') => {
  const paths={
    atom:'<ellipse cx="12" cy="12" rx="10" ry="4"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)"/><circle cx="12" cy="12" r="1"/>',
    flask:'<path d="M9 3h6m-5 0v6l-6 10a1.5 1.5 0 0 0 1.3 2h13.4a1.5 1.5 0 0 0 1.3-2L14 9V3M7 15h10"/><path d="M10 18h1m3-1h1"/>',
    search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
    sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
    moon:'<path d="M20.8 13A9 9 0 0 1 11 3.2 9 9 0 1 0 20.8 13Z"/>',
    pause:'<path d="M8 5v14M16 5v14"/>',play:'<path d="m8 4 12 8-12 8Z"/>',
    check:'<path d="m5 12 4 4 10-10"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',
    cards:'<rect x="7" y="3" width="13" height="17" rx="2"/><path d="M4 7v13a2 2 0 0 0 2 2h10M11 8h5m-5 4h5"/>',
    qr:'<path d="M3 3h6v6H3zm12 0h6v6h-6zM3 15h6v6H3zm12 0h3v3h3v3h-6zm6-3v3M12 3v3m0 6v3m0 6v-3"/>',
    book:'<path d="M12 5C8 2 4 3 2 4v15c3-1 7-1 10 2 3-3 7-3 10-2V4c-2-1-6-2-10 1Zm0 0v16"/>',
    link:'<path d="m10 13 4-4m-7 6-2 2a3.5 3.5 0 0 0 5 5l4-4a3.5 3.5 0 0 0 0-5m3-4 2-2a3.5 3.5 0 0 0-5-5l-4 4a3.5 3.5 0 0 0 0 5"/>',
    bookmark:'<path d="M6 3h12v19l-6-4-6 4Z"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v1"/>',
    reset:'<path d="M3 10a9 9 0 1 1 1 8M3 4v6h6"/>',volume:'<path d="M3 9h4l5-5v16l-5-5H3Zm13-2a7 7 0 0 1 0 10m3-13a11 11 0 0 1 0 16"/>',
    mute:'<path d="M3 9h4l5-5v16l-5-5H3Zm13 0 5 6m0-6-5 6"/>',
    download:'<path d="M12 3v12m-4-4 4 4 4-4M4 16v5h16v-5"/>',grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    shield:'<path d="m12 2 9 4v6c0 5-9 10-9 10S3 17 3 12V6Zm-4 10 3 3 5-6"/>',spark:'<path d="m12 2 3 7 7 3-7 3-3 7-3-7-7-3 7-3Z"/>',chart:'<path d="M3 3v18h18M6 16l5-6 4 3 5-7"/>',beaker:'<path d="M6 3v16a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V3M4 3h16M6 12h12M6 7h4m-4 9h4"/>'
  };
  return `<svg class="icon ${extra}" viewBox="0 0 24 24" aria-hidden="true">${paths[name]||paths.atom}</svg>`;
};
export function readStore(key, fallback) {try {return JSON.parse(localStorage.getItem('qt-'+key))??fallback} catch{return fallback}}
export function writeStore(key,value) {try{localStorage.setItem('qt-'+key,JSON.stringify(value));return true}catch{return false}}
export function toast(message){const el=document.querySelector('#toast');el.textContent=message;el.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove('show'),3000)}
export function difficultyTag(level){return `<span class="tag level-${level}">${esc(difficulty[level][0])}</span>`}
export function bread(label){return `<div class="breadcrumb"><a href="${url('')}">Início</a><span aria-hidden="true">/</span><span>${esc(label)}</span></div>`}
export function range(id,label,value,min,max,step=1,unit='') {return `<div class="control"><label for="${id}">${label}<output for="${id}" id="${id}-out">${num(value)} ${unit}</output></label><input id="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${value}" data-unit="${unit}"></div>`}
export function download(blob,name) {const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
