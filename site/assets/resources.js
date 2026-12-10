import {url,esc,bread,icon} from './ui.js';
import {ELEMENTS} from './chemistry.js';
const names=`H:Hidrogênio|He:Hélio|Li:Lítio|Be:Berílio|B:Boro|C:Carbono|N:Nitrogênio|O:Oxigênio|F:Flúor|Ne:Neônio|Na:Sódio|Mg:Magnésio|Al:Alumínio|Si:Silício|P:Fósforo|S:Enxofre|Cl:Cloro|Ar:Argônio|K:Potássio|Ca:Cálcio|Sc:Escândio|Ti:Titânio|V:Vanádio|Cr:Crômio|Mn:Manganês|Fe:Ferro|Co:Cobalto|Ni:Níquel|Cu:Cobre|Zn:Zinco|Ga:Gálio|Ge:Germânio|As:Arsênio|Se:Selênio|Br:Bromo|Kr:Criptônio|Rb:Rubídio|Sr:Estrôncio|Y:Ítrio|Zr:Zircônio|Nb:Nióbio|Mo:Molibdênio|Tc:Tecnécio|Ru:Rutênio|Rh:Ródio|Pd:Paládio|Ag:Prata|Cd:Cádmio|In:Índio|Sn:Estanho|Sb:Antimônio|Te:Telúrio|I:Iodo|Xe:Xenônio|Cs:Césio|Ba:Bário|La:Lantânio|Ce:Cério|Pr:Praseodímio|Nd:Neodímio|Pm:Promécio|Sm:Samário|Eu:Európio|Gd:Gadolínio|Tb:Térbio|Dy:Disprósio|Ho:Hólmio|Er:Érbio|Tm:Túlio|Yb:Itérbio|Lu:Lutécio|Hf:Háfnio|Ta:Tântalo|W:Tungstênio|Re:Rênio|Os:Ósmio|Ir:Irídio|Pt:Platina|Au:Ouro|Hg:Mercúrio|Tl:Tálio|Pb:Chumbo|Bi:Bismuto|Po:Polônio|At:Astato|Rn:Radônio|Fr:Frâncio|Ra:Rádio|Ac:Actínio|Th:Tório|Pa:Protactínio|U:Urânio|Np:Netúnio|Pu:Plutônio|Am:Amerício|Cm:Cúrio|Bk:Berquélio|Cf:Califórnio|Es:Einstênio|Fm:Férmio|Md:Mendelévio|No:Nobélio|Lr:Laurêncio|Rf:Rutherfórdio|Db:Dúbnio|Sg:Seabórgio|Bh:Bóhrio|Hs:Hássio|Mt:Meitnério|Ds:Darmstádtio|Rg:Roentgênio|Cn:Copernício|Nh:Nihônio|Fl:Fleróvio|Mc:Moscóvio|Lv:Livermório|Ts:Tenesso|Og:Oganessônio`.split('|').map((s,i)=>({z:i+1,symbol:s.split(':')[0],name:s.split(':')[1]}));
const rows=[
 [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2],
 [3,4,0,0,0,0,0,0,0,0,0,0,5,6,7,8,9,10],
 [11,12,0,0,0,0,0,0,0,0,0,0,13,14,15,16,17,18],
 Array.from({length:18},(_,i)=>19+i),Array.from({length:18},(_,i)=>37+i),
 [55,56,57,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86],
 [87,88,89,104,105,106,107,108,109,110,111,112,113,114,115,116,117,118],
 [0,0,0,...Array.from({length:14},(_,i)=>58+i),0],
 [0,0,0,...Array.from({length:14},(_,i)=>90+i),0]
];
const positions={};rows.forEach((row,r)=>row.forEach((z,c)=>{if(z)positions[z]={row:r+1,col:c+1,period:r<7?r+1:r===7?6:7,group:r<7?c+1:null}}));
export function periodic(main){
 main.innerHTML=`<div class="wrap"><div class="page-intro">${bread('Tabela periódica')}<div class="eyebrow">118 identidades, um universo de possibilidades</div><h1>A ciência, elemento<br>por elemento.</h1><p>Toque em um símbolo para conhecer seu número atômico e sua posição. No celular, deslize a tabela para os lados.</p></div><label class="search-box" style="display:block;max-width:500px;margin-bottom:25px">${icon('search')}<span class="sr-only">Buscar elemento por nome, símbolo ou número atômico</span><input type="search" id="element-search" placeholder="Ex.: oxigênio, O ou 8"></label><p id="element-count" class="result-count" role="status"></p><div class="periodic-wrap" tabindex="0" aria-label="Tabela periódica com rolagem horizontal"><div class="periodic-table">${names.map(el=>{const p=positions[el.z];return `<button class="periodic-cell ${p.group===18?'noble':p.group===1&&el.z!==1?'alkali':''}" style="grid-column:${p.col};grid-row:${p.row}" data-z="${el.z}" aria-label="${el.z}, ${el.name}, ${el.symbol}" aria-pressed="false"><span>${el.z}</span><strong>${el.symbol}</strong></button>`}).join('')}</div></div><section class="card element-details" id="element-detail" aria-live="polite"></section><p class="sim-note">O número atômico é a quantidade de prótons. Em átomos neutros, também é a quantidade de elétrons. A disposição com La e Ac na coluna 3 é uma convenção; os elementos do bloco f continuam nos períodos 6 e 7. Referência: <a href="https://iupac.org/what-we-do/periodic-table-of-elements/" target="_blank" rel="noopener">IUPAC · Periodic Table of Elements</a>.</p></div>`;
 const select=z=>{const e=names[z-1],p=positions[z],shell=z<=20?ELEMENTS[z-1][2].join(', '):null;main.querySelectorAll('[data-z]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.z===z)));main.querySelector('#element-detail').innerHTML=`<div class="element-symbol"><small>${z}</small>${e.symbol}</div><div><h2>${e.name}</h2><p>Número atômico Z = <strong>${z}</strong> · ${z} prótons · ${z} elétrons no átomo neutro.</p><p>Período ${p.period}${p.group?` · Grupo ${p.group}`:' · Bloco f'}${p.group===18?' · Gás nobre':p.group===1&&z!==1?' · Metal alcalino':''}.</p>${shell?`<p>Distribuição por camadas: ${shell}.</p><a class="text-link" href="${url('laboratorio/')}?sim=atoms">Explorar o modelo atômico</a>`:''}</div>`};
 main.querySelectorAll('[data-z]').forEach(b=>b.onclick=()=>select(+b.dataset.z));
 main.querySelector('#element-search').oninput=e=>{const q=e.target.value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();let count=0;main.querySelectorAll('[data-z]').forEach(b=>{const el=names[+b.dataset.z-1],match=!q||`${el.name} ${el.symbol}`.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().includes(q)||String(el.z)===q;b.style.opacity=match?'1':'.18';if(match)count++});main.querySelector('#element-count').textContent=q?`${count} elementos destacados`:'118 elementos';};select(8);main.querySelector('#element-count').textContent='118 elementos';
}
const GLOSSARY=[
 ['Átomo','Unidade que caracteriza um elemento químico, com núcleo e elétrons. Seu número de prótons define o elemento.',3],
 ['Número atômico (Z)','Quantidade de prótons no núcleo de um átomo. Em um átomo neutro, é também o número de elétrons.',10],
 ['Número de massa (A)','Soma de prótons e nêutrons de um núcleo: A = Z + N. Não é a massa atômica média da tabela.',18],
 ['Isótopos','Átomos do mesmo elemento, com o mesmo número de prótons e números diferentes de nêutrons.',18],
 ['Próton','Partícula do núcleo com carga elétrica positiva (+1e).',15],
 ['Nêutron','Partícula do núcleo sem carga elétrica líquida. Sua quantidade diferencia isótopos.',15],
 ['Elétron','Partícula de carga negativa (−1e), descrita por orbitais ao redor do núcleo.',3],
 ['Molécula','Conjunto eletricamente neutro de átomos unidos, que pode representar uma entidade de uma substância molecular.',2],
 ['Íon','Espécie com carga elétrica líquida. Cátions são positivos; ânions, negativos.',16],
 ['Ligação iônica','Atração eletrostática entre íons de cargas opostas. Em NaCl sólido, forma uma rede cristalina.',16],
 ['Ligação covalente','Ligação em que átomos compartilham densidade eletrônica; uma ligação simples envolve um par de elétrons.',17],
 ['Polaridade','Distribuição desigual de carga. A polaridade molecular depende dos dipolos das ligações e da geometria.',29],
 ['Mistura homogênea','Mistura com uma única fase nas condições observadas, como água com sal totalmente dissolvido.',6],
 ['Mistura heterogênea','Mistura com duas ou mais fases nas condições observadas, como água e areia.',8],
 ['Soluto e solvente','O soluto é o componente dissolvido; o solvente é o meio da dissolução, frequentemente em maior quantidade.',30],
 ['Filtração','Separação em que uma barreira porosa retém partículas sólidas e permite a passagem do fluido.',8],
 ['Fusão','Passagem do sólido ao líquido, com absorção de energia.',4],
 ['Condensação','Passagem do gás ao líquido, com liberação de energia.',13],
 ['Transformação química','Processo que altera a composição química e forma substâncias diferentes.',9],
 ['pH','Grandeza relacionada ao logaritmo negativo da atividade de H⁺. Em soluções ideais, aproxima-se por −log₁₀[H⁺].',34],
 ['Base de Arrhenius','Substância que aumenta a concentração de OH⁻ em solução aquosa.',20],
 ['Neutralização','Reação ácido-base. Na neutralização de HCl por NaOH, formam-se água e cloreto de sódio.',21],
 ['Mol','Unidade SI de quantidade de matéria. Um mol contém exatamente 6,02214076 × 10²³ entidades especificadas.',32],
 ['Massa molar','Massa por quantidade de matéria, frequentemente expressa em g/mol.',22],
 ['Concentração comum','Massa de soluto por volume de solução. Exemplo: C = m/V, em g/L.',23],
 ['Concentração molar','Quantidade de matéria de soluto por volume de solução: M = n/V, em mol/L.',33],
 ['Diluição','Redução da concentração por adição de solvente, mantendo o soluto. Sem perda nem reação, C₁V₁ = C₂V₂.',35],
 ['Estequiometria','Relações quantitativas entre participantes de uma reação, determinadas pela equação balanceada.',31],
 ['Reagente limitante','Reagente que limita o avanço máximo de uma reação, de acordo com as quantidades e proporções estequiométricas.',39],
 ['Catalisador','Participante regenerado ao final do ciclo que fornece um mecanismo com menor barreira de ativação. Não altera ΔH nem K.',27],
 ['Entalpia e ΔH','Em pressão constante e com apenas trabalho de expansão, ΔH corresponde ao calor trocado. ΔH < 0: exotérmica; ΔH > 0: endotérmica.',38],
 ['Oxidação e redução','Oxidação é perda de elétrons e aumento de NOX; redução é ganho de elétrons e diminuição de NOX.',28],
 ['Número de oxidação (NOX)','Carga formal atribuída por regras de contabilidade eletrônica. A soma dos NOX é a carga total da espécie.',36],
 ['Equilíbrio químico','Estado dinâmico em que as velocidades das reações direta e inversa são iguais e as concentrações permanecem constantes.',37],
 ['Lei de Boyle','Para gás ideal com quantidade e temperatura constantes, pressão e volume são inversamente proporcionais: PV = constante.',40],
 ['Hidrocarboneto','Composto formado exclusivamente por carbono e hidrogênio, como CH₄.',25],
 ['Álcool','Composto orgânico com hidroxila –OH ligada a carbono saturado, como o etanol.',26]
];
export function glossary(main,cards){
 main.innerHTML=`<div class="wrap"><div class="page-intro">${bread('Glossário')}<div class="eyebrow">Uma palavra abre um conceito</div><h1>Química com<br>mais clareza.</h1><p>Os conceitos por trás das 40 cartas, com explicações diretas e ligações para aprofundar.</p></div><label class="search-box" style="display:block;max-width:550px">${icon('search')}<span class="sr-only">Buscar termo no glossário</span><input id="glossary-search" type="search" placeholder="Busque um termo ou uma definição"></label><p class="result-count" id="glossary-count" role="status" style="margin-top:20px"></p><div class="glossary-grid" id="glossary-grid"></div></div>`;
 const render=()=>{const q=main.querySelector('input').value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();const matches=GLOSSARY.filter(([t,d])=>(t+' '+d).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().includes(q));main.querySelector('#glossary-count').textContent=`${matches.length} ${matches.length===1?'conceito encontrado':'conceitos encontrados'}`;main.querySelector('#glossary-grid').innerHTML=matches.length?matches.sort((a,b)=>a[0].localeCompare(b[0],'pt')).map(([term,def,id])=>`<article class="card glossary-card"><h2>${esc(term)}</h2><p>${esc(def)}</p><a href="${url('carta/'+String(id).padStart(2,'0')+'/')}">Explorar na carta ${String(id).padStart(2,'0')}</a></article>`).join(''):'<div class="card empty"><p>Nenhum conceito encontrado. Tente uma palavra mais curta.</p></div>'};main.querySelector('input').oninput=render;render();
}
