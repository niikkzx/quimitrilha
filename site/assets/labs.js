import {dilution, idealGas, reaction, ELEMENTS} from './chemistry.js';
import {esc, num, sci, range, icon, url} from './ui.js';

export const LABS = [
 ['atoms','Modelo atômico','atom'],['ph','Escala de pH','beaker'],['states','Estados físicos','grid'],
 ['bonds','Ligações químicas','link'],['balance','Balanceamento','reset'],['filtration','Filtração','flask'],
 ['polarity','Polaridade','atom'],['dilution','Diluição','beaker'],['kinetics','Cinética','chart'],
 ['thermo','Termoquímica','chart'],['equilibrium','Equilíbrio','reset'],['gas','Gases ideais','beaker'],
 ['reaction','Estequiometria','flask'],['concentration','Concentração','beaker'],['moles','Mol e massa','grid'],
 ['organic','Química orgânica','link'],['redox','Oxirredução','spark']
];
const descriptions = {
 atoms:['O que faz um elemento ser ele mesmo?','Escolha um elemento e explore suas partículas. Mudar o número de prótons muda a identidade do elemento.'],
 ph:['Pequenos números. Grandes diferenças.','Mova o controle e relacione pH, acidez e concentração de íons, em uma solução ideal a 25 °C.'],
 states:['A mesma matéria, outra organização.','Compare o arranjo e a mobilidade das partículas nos três estados físicos.'],
 bonds:['Dois caminhos para se ligar.','Compare o compartilhamento de um par eletrônico com a formação de íons e sua atração.'],
 balance:['Conserve cada átomo.','Ajuste os coeficientes. Uma equação balanceada tem os mesmos totais de H e O nos dois lados.'],
 filtration:['Uma barreira que separa.','Observe a areia ficar retida enquanto a água atravessa um filtro poroso.'],
 polarity:['A geometria faz diferença.','Compare quatro moléculas e veja quando os dipolos das ligações se somam ou se anulam.'],
 dilution:['Mais solvente, menos concentração.','Adicione solvente sem retirar soluto. A quantidade de matéria permanece constante.'],
 kinetics:['Um caminho com uma barreira menor.','Compare caminhos de reação. O catalisador reduz a energia de ativação e preserva o ΔH.'],
 thermo:['Energia que entra. Energia que sai.','Inverta o sentido de uma reação e acompanhe a troca de sinal da variação de entalpia.'],
 equilibrium:['Comprima. Observe o equilíbrio.','Em N₂ + 3 H₂ ⇌ 2 NH₃, a compressão a temperatura constante favorece o lado com menos mol de gás.'],
 gas:['Pressão e volume em conversa.','Comprima um gás ideal, mantendo sua quantidade e temperatura constantes, e explore a Lei de Boyle.'],
 reaction:['Quem termina primeiro?','Misture H₂ e O₂. A proporção 2:1 determina a água formada e o reagente em excesso.'],
 concentration:['Quanto soluto há em cada litro?','Compare concentração comum em g/L e concentração molar em mol/L.'],
 moles:['Da balança às moléculas.','Relacione massa, massa molar e quantidade de matéria. Use as massas adotadas nas cartas.'],
 organic:['Uma hidroxila muda a função.','Explore estruturas simples e identifique hidrocarbonetos e o grupo funcional dos álcoois.'],
 redox:['Acompanhe os elétrons.','Oxidação perde elétrons; redução ganha elétrons. Explore também o NOX do enxofre em H₂SO₄.']
};
const source = key => {
 const sections={atoms:'2-3-atomic-structure-and-symbolism',ph:'14-2-ph-and-poh',states:'10-1-intermolecular-forces',bonds:'7-1-ionic-bonding',balance:'4-1-writing-and-balancing-chemical-equations',filtration:'1-2-phases-and-classification-of-matter',polarity:'7-6-molecular-structure-and-polarity',dilution:'3-3-molarity',kinetics:'12-7-catalysis',thermo:'5-3-enthalpy',equilibrium:'13-3-shifting-equilibria-le-chateliers-principle',gas:'9-2-relating-pressure-volume-amount-and-temperature-the-ideal-gas-law',reaction:'4-4-reaction-yields',concentration:'3-3-molarity',moles:'3-1-formula-mass-and-the-mole-concept',organic:'20-1-hydrocarbons',redox:'4-2-classifying-chemical-reactions'};
 return `https://openstax.org/books/chemistry-2e/pages/${sections[key]}`;
};
function scaffold(container,key,controls,stage,note){
 const [title,desc]=descriptions[key];
 container.innerHTML=`<div class="sim-layout"><div class="sim-stage" id="sim-stage"><span class="stage-label">${esc(LABS.find(l=>l[0]===key)[1])}</span>${stage}</div><div class="sim-controls card"><h2>${esc(title)}</h2><p>${esc(desc)}</p>${controls}<div class="result-box" id="sim-result" role="status" aria-live="polite"></div></div></div><div class="sim-explain"><div class="card"><h3>O raciocínio, passo a passo</h3><div id="sim-steps"></div></div><div class="card"><h3>Observe e descubra</h3><div id="sim-insight"></div><p class="sim-note">${esc(note)}<br><a href="${source(key)}" target="_blank" rel="noopener">Aprofunde no OpenStax Chemistry 2e (em inglês)</a></p></div></div>`;
 return {q:s=>container.querySelector(s),qa:s=>[...container.querySelectorAll(s)],result:(label,value)=>{container.querySelector('#sim-result').innerHTML=`<p>${label}</p><strong>${value}</strong>`},explain:(steps,insight)=>{container.querySelector('#sim-steps').innerHTML=`<ol class="steps">${steps.map(([title,body])=>`<li><strong>${title}</strong><p>${body}</p></li>`).join('')}</ol>`;container.querySelector('#sim-insight').innerHTML=insight},bind:(ids,fn)=>{for(const id of ids)container.querySelector('#'+id).addEventListener('input',()=>{const el=container.querySelector('#'+id),out=container.querySelector('#'+id+'-out');if(out)out.textContent=`${num(+el.value)} ${el.dataset.unit||''}`;fn()});fn()}};
}
const dots = (count,cls='beaker-solute') => Array.from({length:count},(_,i)=>`<i class="${cls}" style="left:${8+(i*29)%80}%;bottom:${8+(i*37)%78}%;animation-delay:${-i*.23}s"></i>`).join('');
const stepsFormula = (formula,step,result) => [['Escolha a relação',formula],['Substitua os valores',step],['Conclua com a unidade',result]];
const molecules = (count,type) => Array.from({length:count},()=>type==='water'?'<span class="molecule-icon water" aria-hidden="true"><i class="ball"></i><i class="ball oxygen"></i><i class="ball"></i></span>':`<span class="molecule-icon" aria-hidden="true"><i class="ball ${type==='o2'?'oxygen':''}"></i><i class="ball ${type==='o2'?'oxygen':''}"></i></span>`).join('');

export function mountLab(container,key='atoms',preset={}) {
 if(!LABS.some(l=>l[0]===key))key='atoms';
 if(key==='atoms'){
  let z=preset.z||8,neutrons=preset.neutrons??z;
  const s=scaffold(container,key,`<label for="element-choice">Elemento (átomo neutro)</label><select id="element-choice">${ELEMENTS.map(([symbol,name],i)=>`<option value="${i+1}" ${i+1===z?'selected':''}>${i+1} · ${symbol} · ${name}</option>`).join('')}</select>${range('neutrons','Nêutrons',neutrons,0,35,1)}<div class="particle-buttons"><button class="button secondary small" data-particle="p">Próton</button><button class="button secondary small" data-particle="n">Nêutron</button><button class="button secondary small" data-particle="e">Elétron</button></div><p id="particle-info" class="particle-info" aria-live="polite">Toque em uma partícula para conhecer sua carga e localização.</p>`,`<div class="atom-stage" id="atom-model"></div>`,`Modelo de camadas inspirado em Bohr, sem escala de tamanho ou distância. Elétrons não percorrem órbitas clássicas: o modelo quântico descreve orbitais. O número de massa aqui é Z + N; não indica que todo núcleo escolhido é estável.`);
  function update(){
   const el=ELEMENTS[z-1];neutrons=+s.q('#neutrons').value;
   s.q('#atom-model').innerHTML=`<svg viewBox="0 0 400 400" role="img" aria-label="${esc(el[1])}, ${z} prótons, ${neutrons} nêutrons, ${z} elétrons"><circle class="atom-sim-nucleus" cx="200" cy="200" r="38"/><text x="200" y="202" class="atom-sim-label">${el[0]}</text>${el[2].map((n,j)=>{const r=63+32*j;return `<circle cx="200" cy="200" r="${r}" class="atom-sim-ring"/><g class="atom-electrons" style="animation-duration:${12+j*7}s;animation-direction:${j%2?'reverse':'normal'}">${Array.from({length:n},(_,i)=>{const a=2*Math.PI*i/n;return `<circle cx="${200+r*Math.cos(a)}" cy="${200+r*Math.sin(a)}" r="5" fill="${j%2?'#22d3ee':'#3b82f6'}"/>`}).join('')}</g>`}).join('')}<text x="200" y="389" text-anchor="middle" fill="currentColor" font-size="15">Camadas: ${el[2].join(' · ')}</text></svg>`;
   s.result('Número de massa A = Z + N',`${z+neutrons}`);
   s.explain([['Identifique o elemento',`Z = ${z}: o núcleo contém ${z} prótons.`],['Conte os nêutrons',`N = A − Z = ${z+neutrons} − ${z} = ${neutrons}.`],['Verifique a neutralidade',`${z} prótons (+) e ${z} elétrons (−): carga líquida zero.`]],`<p>O átomo de <strong>${esc(el[1].toLowerCase())}</strong> tem distribuição por camadas ${el[2].join(', ')}. Mudar apenas os nêutrons produz um isótopo do mesmo elemento.</p>`);
  }
  s.q('#element-choice').onchange=e=>{z=+e.target.value;neutrons=z;s.q('#neutrons').value=neutrons;s.q('#neutrons-out').textContent=num(neutrons);update()};
  s.qa('[data-particle]').forEach(b=>b.onclick=()=>{s.q('#particle-info').textContent={p:'Próton: carga +1e. Está no núcleo e define o número atômico Z.',n:'Nêutron: carga elétrica líquida zero. Está no núcleo; altera o número de massa.',e:'Elétron: carga −1e. É descrito por orbitais ao redor do núcleo; tem massa muito menor que prótons e nêutrons.'}[b.dataset.particle]});
  s.bind(['neutrons'],update);
 }
 if(key==='ph'){
  const s=scaffold(container,key,range('ph','pH da solução',preset.ph??7,0,14,.1),`<div class="ph-cup" id="ph-cup"></div><strong class="ph-meter" id="ph-reading"></strong><div class="ph-scale"><span class="ph-marker" id="ph-marker"></span></div><div class="ph-scale-labels"><span>0 · Ácido</span><span>7 · Neutro</span><span>14 · Básico</span></div>`,`Modelo ideal a 25 °C: atividades aproximadas por concentrações, Kᵥ = 10⁻¹⁴. As cores são uma legenda didática, não a cor real de toda solução. A escala mostrada não abrange todos os pH possíveis.`);
  s.bind(['ph'],()=>{
   const ph=+s.q('#ph').value,h=10**(-ph),oh=10**(ph-14),kind=ph<7?'Ácida':ph>7?'Básica':'Neutra';
   s.q('#ph-reading').textContent=num(ph,1);s.q('#ph-marker').style.left=ph/14*100+'%';s.q('#ph-cup').style.background=`hsl(${Math.round(ph*21)} 45% 60%)`;
   s.result('Classificação a 25 °C',kind);
   s.explain(stepsFormula('pH = −log₁₀[H⁺]',`[H⁺] = 10^(−${num(ph)}) = ${sci(h)} mol/L`,`pOH = 14 − ${num(ph)} = ${num(14-ph)}; [OH⁻] = ${sci(oh)} mol/L.`),`<p>Cada unidade de pH corresponde a um fator de <strong>dez</strong> na atividade dos íons H⁺. De pH 3 a pH 2, a concentração ideal de H⁺ aumenta dez vezes.</p><div class="formula">[H⁺][OH⁻] = 10⁻¹⁴</div>`);
  });
 }
 if(key==='dilution'){
  const s=scaffold(container,key,range('c1','Concentração inicial',2,.1,3,.1,'mol/L')+range('v1','Volume inicial',100,50,500,50,'mL')+range('v2','Volume final',500,100,1500,50,'mL'),`<div class="beaker-row"><div><div class="big-beaker"><div class="liquid" id="liquid-one">${dots(18)}</div></div><div class="beaker-label">Antes<strong id="before-value"></strong></div></div><div><div class="big-beaker"><div class="liquid diluted" id="liquid-two">${dots(18)}</div></div><div class="beaker-label">Depois<strong id="after-value"></strong></div></div></div>`,`Diluição ideal sem perda ou reação de soluto. Os pontos representam a mesma quantidade de soluto nos dois recipientes; a cor e a escala dos recipientes são ilustrativas. V₂ é o volume final da solução, não o volume de água adicionado.`);
  s.bind(['c1','v1','v2'],()=>{
   const c1=+s.q('#c1').value,v1=+s.q('#v1').value;let v2=+s.q('#v2').value;
   if(v2<v1){s.q('#v2').value=v1;v2=v1;s.q('#v2-out').textContent=num(v2)+' mL'}
   const r=dilution(c1,v1,v2);s.q('#before-value').textContent=num(c1)+' mol/L';s.q('#after-value').textContent=num(r.c2,3)+' mol/L';
   s.q('#liquid-one').style.height=(v1/1500*85+10)+'%';s.q('#liquid-two').style.height=(v2/1500*85+10)+'%';s.q('#liquid-two').style.background=`rgba(59,130,246,${.12+.7/r.factor})`;
   s.result('Concentração final C₂',`${num(r.c2,3)} mol/L`);
   s.explain(stepsFormula('C₁V₁ = C₂V₂',`C₂ = (${num(c1)} × ${num(v1)}) ÷ ${num(v2)}`,`C₂ = ${num(r.c2,3)} mol/L. O fator de diluição é ${num(r.factor)}.`),`<p>Há <strong>${num(r.moles,3)} mol</strong> de soluto antes e depois. Completa-se o volume da solução de ${num(v1)} mL para ${num(v2)} mL com solvente. A concentração diminui quando o volume final aumenta.</p>`);
  });
 }
 if(key==='gas'){
  const s=scaffold(container,key,range('volume','Volume do gás',preset.volume??6,2,12,.01,'L')+range('pressure','Pressão aplicada',2,1,6,.01,'atm')+`<p class="control-caption">Quantidade fixa · temperatura constante · P₀V₀ = 12 atm·L</p>`,`<div class="gas-piston"><div class="piston-top"></div><div class="gas-chamber" id="chamber">${Array.from({length:24},(_,i)=>`<i class="gas-particle" style="left:${10+(i*19)%64}%;top:${12+(i*27)%40}%;animation-delay:${-i*.3}s;--speed:4s"></i>`).join('')}</div></div><div class="gas-reading" id="gas-reading"></div><svg viewBox="0 0 350 140" class="gas-plot" role="img" aria-label="Gráfico hiperbólico da pressão em função do volume"><path d="M35 8v105h300" fill="none" stroke="currentColor"/><path d="${Array.from({length:101},(_,i)=>{const v=2+i*.1;return `${i?'L':'M'}${35+(v-2)*28},${113-(12/v)*15}`}).join(' ')}" fill="none" stroke="#22d3ee" stroke-width="3"/><circle id="gas-point" r="6" fill="#3b82f6"/><text x="170" y="136" font-size="12" fill="currentColor">Volume (L)</text><text x="2" y="12" font-size="12" fill="currentColor">P (atm)</text></svg>`,`Gás ideal com quantidade de matéria e temperatura constantes. O movimento é uma ilustração qualitativa; a velocidade média não muda na compressão isotérmica. A Lei de Boyle não descreve condensação ou não idealidade de gases reais.`);
  const updateGas=()=>{
   const v=+s.q('#volume').value,p=12/v;s.q('#pressure').value=p;s.q('#pressure-out').textContent=num(p)+' atm';s.q('#volume-out').textContent=num(v)+' L';s.q('#chamber').style.height=(90+v/12*125)+'px';s.q('#gas-reading').textContent=`${num(v)} L · ${num(p,2)} atm`;
   s.q('#gas-point').setAttribute('cx',35+(v-2)*28);s.q('#gas-point').setAttribute('cy',113-p*15);
   s.result('Pressão',`${num(p)} atm`);
   s.explain(stepsFormula('P₁V₁ = P₂V₂',`P₂ = (2 atm × 6 L) ÷ ${num(v)} L`,`P₂ = ${num(p)} atm; P₂V₂ = 12 atm·L.`),'<p>O mesmo número de partículas ocupa um volume menor ao comprimir. Na mesma temperatura, a frequência de choques com as paredes aumenta e a pressão sobe.</p><p>Para obter 3 atm, ajuste o volume para <strong>4 L</strong>.</p>');
  };
  s.q('#volume').addEventListener('input',updateGas);s.q('#pressure').addEventListener('input',()=>{s.q('#volume').value=12/(+s.q('#pressure').value);updateGas()});updateGas();
 }
 if(key==='reaction'){
  let reacted=false;
  const s=scaffold(container,key,range('h2','H₂ disponível',preset.h2??4,0,12,1,'mol')+range('o2','O₂ disponível',preset.o2??1,0,6,1,'mol')+'<button class="button" id="react">Fazer reagir</button>',`<div class="reaction-zone"><p id="reaction-label">Reagentes disponíveis</p><div class="molecules" id="reactants"></div><div class="reaction-eq">2 H₂ + O₂ → 2 H₂O</div><p>Água produzida</p><div class="molecules" id="products"></div></div><div class="reaction-state" id="reaction-state"></div>`,`Cada ícone representa um conjunto de moléculas equivalente a 1 mol. São usadas quantidades inteiras e reação completa ideal. A animação não representa o mecanismo da reação; H₂ e O₂ podem permanecer sem reagir até receber energia de ativação.`);
  const update=()=>{
   const h=+s.q('#h2').value,o=+s.q('#o2').value,r=reaction(h,o);
   s.q('#reactants').innerHTML=molecules(reacted?r.leftH2:h,'h2')+molecules(reacted?r.leftO2:o,'o2')||'<span class="muted">Nenhuma quantidade restante.</span>';
   s.q('#products').innerHTML=reacted?molecules(r.water,'water')||'<span class="muted">Nenhuma água formada.</span>':'<span class="muted">Toque em Fazer reagir para observar.</span>';
   s.q('#reaction-label').textContent=reacted?'Reagentes que sobraram':'Reagentes disponíveis';
   s.q('#reaction-state').innerHTML=reacted?`Sobram <strong>${r.leftH2} mol de H₂</strong> e <strong>${r.leftO2} mol de O₂</strong>.`:'Azul: H · vermelho: O · cada ícone representa 1 mol';
   s.result(reacted?'Água formada':'Água que pode se formar',`${r.water} mol`);
   s.q('#react').textContent=reacted?'Repor reagentes':'Fazer reagir';
   s.explain([['Use a proporção da equação','Para cada 2 mol de H₂, é necessário 1 mol de O₂.'],['Compare quantidade ÷ coeficiente',`H₂: ${h} ÷ 2 = ${num(h/2)}. O₂: ${o} ÷ 1 = ${o}. O menor valor determina o avanço possível.`],['Calcule produto e excesso',`Formam-se ${r.water} mol de água. ${h===0||o===0?'Falta um dos reagentes.':r.limiting==='Proporção estequiométrica'?'Os reagentes estão na proporção correta.':`O reagente limitante é ${r.limiting}.`}`]],'<p>A massa se conserva: os átomos se reorganizam, sem desaparecer. Quando o oxigênio acaba, mais hidrogênio sozinho não produz água.</p>');
  };
  s.bind(['h2','o2'],()=>{reacted=false;update()});s.q('#react').onclick=()=>{reacted=!reacted;update()};
 }
 if(key==='states'){
  let phase=preset.phase||'solid';
  const s=scaffold(container,key,`<div class="choice-row">${[['solid','Sólido'],['liquid','Líquido'],['gas','Gasoso']].map(([v,t])=>`<button class="button secondary small" data-phase="${v}">${t}</button>`).join('')}</div><p class="particle-info" id="phase-info"></p>`,`<div id="phase-box" class="phase-box"></div>`,`Modelo qualitativo, sem escala de temperatura, distância ou tempo. A mesma quantidade de partículas é mostrada em todos os estados. A passagem de estado depende da substância, da pressão e da troca de energia.`);
  const update=()=>{
   const names={solid:['Sólido','Partículas próximas e organizadas, vibrando em torno de posições.','Fusão: sólido → líquido, com absorção de energia.'],liquid:['Líquido','Partículas próximas, capazes de se mover e trocar de vizinhança.','Solidificação: líquido → sólido, com liberação de energia.'],gas:['Gasoso','Partículas muito mais afastadas e com grande liberdade de movimento.','Condensação: gás → líquido, com liberação de energia.']};
   s.q('#phase-box').className='phase-box phase-'+phase;
   s.q('#phase-box').innerHTML=Array.from({length:25},(_,i)=>{let x,y;if(phase==='solid'){x=18+i%5*14;y=44+Math.floor(i/5)*10}else if(phase==='liquid'){x=8+(i*31)%80;y=42+(i*17)%46}else{x=8+(i*29)%77;y=8+(i*37)%67}return `<i class="phase-particle" style="left:${x}%;top:${y}%;animation-delay:${-i*.2}s"></i>`}).join('');
   s.qa('[data-phase]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.phase===phase)));
   s.q('#phase-info').textContent=names[phase][1];s.result('Estado selecionado',names[phase][0]);
   s.explain([['Observe a organização',names[phase][1]],['Relacione com energia',names[phase][2]],['Conserve a substância','Mudar de estado físico não transforma H₂O em outra substância.']],'<p>As gotinhas fora de um copo gelado vêm do vapor de água do ar. Ao encontrar a superfície fria, ele condensa.</p>');
  };s.qa('[data-phase]').forEach(b=>b.onclick=()=>{phase=b.dataset.phase;update()});update();
 }
 if(key==='balance'){
  const s=scaffold(container,key,range('a','Coeficiente de H₂',2,1,6)+range('b','Coeficiente de O₂',1,1,6)+range('c','Coeficiente de H₂O',1,1,6),`<div id="balance-equation" class="large-equation"></div><div id="balance-counts" class="balance-counts"></div>`,`Altere apenas os coeficientes, mantendo as fórmulas H₂, O₂ e H₂O. A proporção mínima inteira é 2:1:2; múltiplos dela também conservam os átomos.`);
  s.bind(['a','b','c'],()=>{
   const a=+s.q('#a').value,b=+s.q('#b').value,c=+s.q('#c').value,ok=a===c&&2*b===c;
   s.q('#balance-equation').textContent=`${a} H₂ + ${b} O₂ → ${c} H₂O`;
   s.q('#balance-counts').innerHTML=`<table><caption>Contagem de átomos</caption><thead><tr><th>Elemento</th><th>Reagentes</th><th>Produtos</th></tr></thead><tbody><tr><th>H</th><td>${a*2}</td><td>${c*2}</td></tr><tr><th>O</th><td>${b*2}</td><td>${c}</td></tr></tbody></table>`;
   s.result('Conservação dos átomos',ok?'Balanceada!':'Ajuste os coeficientes');
   s.explain([['Conte o oxigênio',`Há ${b*2} O à esquerda e ${c} O à direita.`],['Conte o hidrogênio',`Há ${a*2} H à esquerda e ${c*2} H à direita.`],['Ajuste sem alterar as fórmulas','Com 2 H₂ + 1 O₂ → 2 H₂O, há 4 H e 2 O em cada lado.']],'<p>Trocar H₂O por H₂O₂ muda a substância. Balancear é mudar quantas moléculas participam, preservando a identidade de cada composto.</p>');
  });
 }
 if(key==='filtration'){
  let done=false;
  const s=scaffold(container,key,'<button class="button" id="filter-action">Filtrar a mistura</button><p class="particle-info">Azul: água · marrom: areia insolúvel</p>',`<div class="filter-scene" id="filter-scene"><div class="filter-top">Água + areia <span id="filter-sand"></span></div><div class="filter-funnel"><span>Papel de filtro</span></div><div class="filter-stream"></div><div class="filter-bottom"><div id="filtrate"></div></div></div>`,`Modelo esquemático de separação sólido-líquido. O filtro retém partículas maiores que seus poros; substâncias dissolvidas, como sal, atravessam com a água. Filtração simples não garante potabilidade.`);
  const update=()=>{
   s.q('#filter-scene').classList.toggle('filtered',done);s.q('#filter-sand').innerHTML=dots(12,'sand-grain');s.q('#filter-action').textContent=done?'Recomeçar':'Filtrar a mistura';
   s.result('Local da areia',done?'Retida no filtro':'Na mistura');
   s.explain([['Identifique o tipo de mistura','Água e areia formam uma mistura heterogênea com um sólido insolúvel.'],['Escolha uma barreira porosa','A água passa pelos poros; os grãos de areia maiores ficam retidos.'],['Identifique as frações','O sólido retido é o resíduo. O líquido recolhido é o filtrado.']],'<p>O café coado usa o mesmo princípio: o filtro retém o pó enquanto a água com substâncias dissolvidas atravessa.</p>');
  };s.q('#filter-action').onclick=()=>{done=!done;update()};update();
 }
 if(key==='polarity'){
  let choice=preset.molecule||'H2O',show=true;
  const data={H2O:['H₂O','Angular, cerca de 104,5°','Polar','Ligações O–H polares e geometria angular: os dipolos não se cancelam.'],CO2:['CO₂','Linear, 180°','Apolar','As duas ligações C=O são polares, mas seus dipolos opostos se cancelam.'],O2:['O₂','Linear','Apolar','Átomos iguais têm a mesma eletronegatividade: a ligação não tem dipolo permanente.'],CH4:['CH₄','Tetraédrica, cerca de 109,5°','Apolar','A simetria tetraédrica faz os dipolos das ligações se cancelarem.']};
  const s=scaffold(container,key,`<label for="molecule-choice">Molécula</label><select id="molecule-choice">${Object.entries(data).map(([k,v])=>`<option value="${k}" ${choice===k?'selected':''}>${v[0]}</option>`).join('')}</select><label class="check-label"><input type="checkbox" id="show-dipoles" checked> Mostrar dipolos das ligações</label>`,`<div id="molecule-view" class="molecule-view"></div><p id="geometry-label"></p>`,`Modelos vetoriais fora de escala. CH₄ é mostrado em projeção de uma geometria tridimensional tetraédrica. Os vetores apontam para o átomo mais eletronegativo. As cores não representam a aparência real das moléculas.`);
  function update(){
   const d=data[choice];let atoms=[],bonds=[];
   if(choice==='H2O'){atoms=[[180,90,'O'],[90,210,'H'],[270,210,'H']];bonds=[[0,1],[0,2]]}
   if(choice==='CO2'){atoms=[[70,150,'O'],[180,150,'C'],[290,150,'O']];bonds=[[1,0],[1,2]]}
   if(choice==='O2'){atoms=[[125,150,'O'],[235,150,'O']];bonds=[[0,1]]}
   if(choice==='CH4'){atoms=[[180,150,'C'],[180,45,'H'],[75,215,'H'],[285,215,'H'],[215,255,'H']];bonds=[[0,1],[0,2],[0,3],[0,4]]}
   s.q('#molecule-view').innerHTML=`<svg viewBox="0 0 360 300" role="img" aria-label="Geometria ${esc(d[1])} de ${d[0]}"><defs><marker id="dipole-tip" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto"><path d="m0 0 6 3-6 3" fill="none" stroke="#22d3ee"/></marker></defs>${bonds.map(([i,j],k)=>{const a=atoms[i],b=atoms[j];return `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="currentColor" stroke-width="${choice==='CO2'||choice==='O2'?9:5}" ${choice==='CH4'&&k===3?'stroke-dasharray="5 6"':''}/>`}).join('')}${show&&choice!=='O2'?bonds.map(([i,j])=>{const a=atoms[i],b=atoms[j],towardFirst=choice==='H2O'||choice==='CH4',from=towardFirst?b:a,to=towardFirst?a:b;return `<line x1="${from[0]+(to[0]-from[0])*.3}" y1="${from[1]+(to[1]-from[1])*.3-22}" x2="${from[0]+(to[0]-from[0])*.65}" y2="${from[1]+(to[1]-from[1])*.65-22}" stroke="#22d3ee" stroke-width="2" marker-end="url(#dipole-tip)"/>`}).join(''):''}${atoms.map(([x,y,t])=>`<circle cx="${x}" cy="${y}" r="${t==='H'?22:31}" fill="${t==='H'?'#73a9ee':t==='O'?'#cf757c':'#526c8c'}"/><text x="${x}" y="${y+6}" text-anchor="middle" fill="white" font-size="20" font-weight="700">${t}</text>`).join('')}</svg>`;
   s.q('#geometry-label').textContent=d[1];s.result(d[0],d[2]);
   s.explain([['Observe as ligações','Diferenças de eletronegatividade podem gerar dipolos nas ligações.'],['Observe a geometria',d[1]],['Some os vetores',d[3]]],`<p>${d[3]}</p><p>Polaridade da ligação e polaridade da molécula são conceitos diferentes.</p>`);
  }s.q('#molecule-choice').onchange=e=>{choice=e.target.value;update()};s.q('#show-dipoles').onchange=e=>{show=e.target.checked;update()};update();
 }
 if(key==='bonds'){
  let mode=preset.mode||'ionic',transferred=false;
  const s=scaffold(container,key,'<label for="bond-mode">Tipo de ligação</label><select id="bond-mode"><option value="ionic">Iônica · NaCl</option><option value="covalent">Covalente · H₂</option></select><button class="button" id="bond-action">Transferir elétron</button>',`<div id="bond-view" class="bond-view"></div>`,`Esquema didático dos elétrons de valência. NaCl sólido é uma rede tridimensional de íons; não é uma coleção de moléculas isoladas de NaCl. A transferência ilustra a formação dos íons e não representa sozinha toda a energia da formação do cristal.`);
  const update=()=>{
   s.q('#bond-mode').value=mode;
   s.q('#bond-action').hidden=mode==='covalent';s.q('#bond-action').textContent=transferred?'Voltar aos átomos':'Transferir elétron';
   s.q('#bond-view').innerHTML=mode==='ionic'?`<div class="bond-ions"><div class="ion sodium">${transferred?'Na⁺':'Na'}<span>${transferred?'2, 8':'2, 8, 1'}</span></div><span class="transfer-electron ${transferred?'transferred':''}">e⁻</span><div class="ion chloride">${transferred?'Cl⁻':'Cl'}<span>${transferred?'2, 8, 8':'2, 8, 7'}</span></div></div><p>${transferred?'Atração entre cargas opostas: rede iônica.':'Um elétron de valência do sódio pode ser transferido ao cloro.'}</p>${transferred?'<div class="ionic-lattice">'+Array.from({length:12},(_,i)=>`<span class="${(i+Math.floor(i/4))%2?'lattice-cl':'lattice-na'}">${(i+Math.floor(i/4))%2?'Cl⁻':'Na⁺'}</span>`).join('')+'</div>':''}`:`<div class="covalent-model"><span>H</span><div class="shared-pair"><i></i><i></i></div><span>H</span></div><p>Dois elétrons compartilhados: uma ligação covalente simples.</p>`;
   s.result('Ligação',mode==='ionic'?'Iônica':'Covalente apolar');
   s.explain(mode==='ionic'?[['Forme os íons','Na → Na⁺ + e⁻; Cl + e⁻ → Cl⁻.'],['Atraia cargas opostas','Na⁺ e Cl⁻ interagem por atração eletrostática.'],['Organize o cristal','Cada íon é rodeado por íons de carga oposta, formando a rede.']]:[['Conte os elétrons','Cada átomo de H fornece um elétron.'],['Compartilhe o par','O par é atraído pelos núcleos dos dois átomos.'],['Identifique a ligação','Em H₂, os átomos iguais compartilham o par de modo simétrico.']],mode==='ionic'?'<p>No sal sólido os íons estão presos na rede. Fundidos ou dissolvidos, podem se mover e transportar carga.</p>':'<p>A ligação covalente dentro de H₂ não é uma ligação de hidrogênio, que é outro tipo de interação.</p>');
  };s.q('#bond-mode').onchange=e=>{mode=e.target.value;transferred=false;update()};s.q('#bond-action').onclick=()=>{transferred=!transferred;update()};update();
 }
 if(key==='kinetics'||key==='thermo'){
  let reverse=false;
  const isK=key==='kinetics';
  const s=scaffold(container,key,isK?range('barrier','Barreira com catalisador',40,20,70,5,'kJ/mol'):'<button class="button" id="reverse-reaction">Inverter a reação</button>',`<svg viewBox="0 0 420 300" id="energy-chart" role="img" aria-label="Diagrama de energia da reação"></svg><div class="chart-legend" id="energy-legend"></div>`,`Diagrama esquemático, com valores didáticos em kJ por mol de reação. Não representa uma substância específica. ${isK?'O catalisador diminui as barreiras direta e inversa, sem alterar os níveis de reagentes e produtos.':'A temperatura e o estado físico dos participantes são considerados constantes ao inverter a reação.'}`);
  const update=()=>{
   const dh=isK?-30:reverse?80:-80,energyY=e=>260-e*1.2;
   const startEnergy=reverse&&!isK?20:100,endEnergy=startEnergy+dh;
   const start=energyY(startEnergy),end=energyY(endEnergy),peak=energyY(isK?startEnergy+80:150);
   const pathAt=top=>`M65 ${start}h45 C155 ${start} 155 ${top} 215 ${top} C275 ${top} 275 ${end} 310 ${end}h60`;
   s.q('#energy-chart').innerHTML=`<path d="M45 20v230h345" fill="none" stroke="currentColor"/><text x="50" y="16" fill="currentColor" font-size="13">Entalpia relativa (kJ/mol)</text><text x="150" y="280" fill="currentColor" font-size="13">Coordenada da reação</text><path d="${pathAt(peak)}" fill="none" stroke="#3b82f6" stroke-width="4"/>${isK?`<path d="${pathAt(energyY(startEnergy+(+s.q('#barrier').value)))}" fill="none" stroke="#22d3ee" stroke-width="4"/>`:''}<path d="M340 ${start}V${end}" stroke="#a78bfa" stroke-width="3"/><text x="65" y="${start-15}" fill="currentColor" font-size="14">${reverse?'B':'A'}</text><text x="335" y="${end+23}" fill="currentColor" font-size="14">${reverse?'A':'B'}</text><text x="238" y="${(start+end)/2}" fill="currentColor" font-size="13">ΔH = ${dh>0?'+':''}${dh}</text>${isK?`<text x="160" y="${peak-12}" fill="#3b82f6" font-size="13">Eₐ = 80</text><text x="160" y="${energyY(startEnergy+(+s.q('#barrier').value))+23}" fill="#22d3ee" font-size="13">Eₐ = ${s.q('#barrier').value}</text>`:''}`;
   s.q('#energy-legend').innerHTML=isK?'<span class="legend-blue">Sem catalisador</span><span class="legend-cyan">Com catalisador</span>':`<span>${reverse?'B → A · absorve calor':'A → B · libera calor'}</span>`;
   s.result(isK?'ΔH permanece igual':reverse?'Reação inversa':'Reação direta',`${dh>0?'+':''}${dh} kJ/mol`);
   if(isK){const ea=+s.q('#barrier').value;s.explain([['Compare as barreiras',`Sem catalisador: Eₐ = 80 kJ/mol. Com catalisador: Eₐ = ${ea} kJ/mol.`],['Compare os extremos','Os níveis de energia dos reagentes e produtos permanecem iguais.'],['Relacione com a velocidade','Mais colisões podem superar a barreira menor; o equilíbrio é atingido mais rapidamente.']],'<p>Um catalisador oferece outro mecanismo e é regenerado ao final do ciclo. Ele não muda a constante de equilíbrio nem a variação de entalpia.</p>')}else{s.explain(stepsFormula('ΔH = H(produtos) − H(reagentes)',reverse?'Invertendo A → B, troca-se a ordem da subtração.':'Os produtos estão 80 kJ/mol abaixo dos reagentes.',`ΔH = ${dh>0?'+':''}${dh} kJ/mol: reação ${dh<0?'exotérmica':'endotérmica'}.`),'<p>Inverter uma reação troca o sinal de ΔH. Multiplicar a equação por um fator também multiplica seu ΔH pelo mesmo fator.</p>')}
  };if(isK)s.bind(['barrier'],update);else{s.q('#reverse-reaction').onclick=()=>{reverse=!reverse;update()};update()}
 }
 if(key==='equilibrium'){
  const s=scaffold(container,key,range('compression','Fator de compressão V₀/V',1,1,5,.1)+`<p class="control-caption">T constante · reação gasosa ideal · Kₚ fixo</p>`,`<div class="equilibrium-vessel" id="equilibrium-vessel"><span>N₂ + 3 H₂ ⇌ 2 NH₃</span><div id="equilibrium-particles"></div></div><div id="equilibrium-readout" class="reaction-state"></div>`,`Modelo de Le Chatelier. Parte-se de quantidades relativas iniciais N₂ = H₂ = NH₃ = 1 no equilíbrio, em unidades com RT/V₀ = 1 e Kₚ = 1. Resolve-se numericamente Qₚ = Kₚ após a compressão. As quantidades são relativas, não dados industriais da síntese de amônia.`);
  s.bind(['compression'],()=>{
   const c=+s.q('#compression').value;let low=0,high=1/3-1e-10;
   for(let i=0;i<80;i++){const x=(low+high)/2,q=((1+2*x)**2)/((1-x)*(1-3*x)**3*c*c);if(q>1)high=x;else low=x}
   const x=(low+high)/2,ammonia=1+2*x;
   s.q('#equilibrium-vessel').style.width=(100-10*(c-1))+'%';s.q('#equilibrium-particles').innerHTML=Array.from({length:18},(_,i)=>`<i class="eq-particle ${i<Math.round(ammonia*5)?'ammonia':''}" style="left:${8+(i*23)%78}%;top:${16+(i*31)%70}%"></i>`).join('');
   s.q('#equilibrium-readout').textContent=`NH₃ relativo: ${num(ammonia,3)} · azul: mistura reagente; ciano: NH₃`;
   s.result('Novo equilíbrio',c===1?'Sem compressão':'Mais NH₃');
   s.explain([['Conte os mol gasosos','Reagentes: 1 + 3 = 4. Produtos: 2.'],['Comprima a temperatura constante',`O volume cai para ${num(1/c,3)} V₀. Logo após a compressão, Qₚ = Kₚ/${num(c*c)}.`],['Restabeleça Qₚ = Kₚ',`O equilíbrio avança para NH₃: N₂ = ${num(1-x,3)}, H₂ = ${num(1-3*x,3)} e NH₃ = ${num(ammonia,3)}, em quantidades relativas.`]],'<p>A compressão favorece o lado com menos mol de gás neste equilíbrio. Kₚ permanece constante porque a temperatura foi mantida. Catalisadores não mudam a posição final do equilíbrio.</p>');
  });
 }
 if(key==='concentration'){
  const s=scaffold(container,key,'<label for="concentration-mode">Grandeza</label><select id="concentration-mode"><option value="mass">Concentração comum (g/L)</option><option value="molar">Concentração molar (mol/L)</option></select>'+range('amount','Massa de soluto',preset.amount??10,.5,20,.5,'g')+range('solution-volume','Volume da solução',preset.volume??2,.25,5,.25,'L'),'<div class="concentration-illustration"><div class="big-beaker"><div class="liquid" id="concentration-liquid">'+dots(24)+'</div></div><div id="concentration-label" class="formula"></div></div>', 'O volume é o da solução pronta. Concentração comum e concentração molar usam grandezas diferentes no numerador; não são intercambiáveis sem a massa molar.');
  let mode=preset.mode||'mass';s.q('#concentration-mode').value=mode;
  const update=()=>{
   const amount=+s.q('#amount').value,v=+s.q('#solution-volume').value,c=amount/v,unit=mode==='mass'?'g/L':'mol/L';
   s.q('#concentration-label').textContent=`${num(amount)} ${mode==='mass'?'g':'mol'} em ${num(v)} L`;
   s.q('#concentration-liquid').style.background=`rgba(59,130,246,${Math.min(.9,.15+c/30)})`;s.q('#concentration-liquid').style.height=(30+v*12)+'%';s.result(mode==='mass'?'Concentração comum':'Concentração molar',`${num(c,3)} ${unit}`);
   s.explain(stepsFormula(mode==='mass'?'C = m/V':'M = n/V',`${mode==='mass'?'C':'M'} = ${num(amount)} ÷ ${num(v)}`,`${num(c,3)} ${unit}`),'<p>Use o volume em litros. Por exemplo, <strong>250 mL = 0,250 L</strong>. Dividir diretamente por 250 sem converter causa um erro de fator 1000.</p>');
  };s.q('#concentration-mode').onchange=e=>{mode=e.target.value;s.q('label[for="amount"]').firstChild.textContent=mode==='mass'?'Massa de soluto':'Quantidade de matéria';s.q('#amount').dataset.unit=mode==='mass'?'g':'mol';s.q('#amount-out').textContent=num(+s.q('#amount').value)+' '+s.q('#amount').dataset.unit;update()};s.bind(['amount','solution-volume'],update);s.q('#concentration-mode').dispatchEvent(new Event('change'));
 }
 if(key==='moles'){
  const s=scaffold(container,key,'<label for="molar-substance">Substância</label><select id="molar-substance"><option value="18">Água · H₂O · 18 g/mol</option><option value="44">Dióxido de carbono · CO₂ · 44 g/mol</option></select>'+range('mass','Massa da amostra',36,1,180,1,'g'),'<div class="moles-visual"><span class="mole-formula" id="mole-formula">H₂O</span><div id="mole-atoms"></div><div class="formula" id="moles-reading"></div></div>','Massas molares arredondadas adotadas nas cartas: H = 1, C = 12 e O = 16 g/mol. A constante de Avogadro é exatamente 6,02214076 × 10²³ mol⁻¹; o número exibido é arredondado.');
  if(preset.substance)s.q('#molar-substance').value=String(preset.substance);
  const update=()=>{const m=+s.q('#mass').value,M=+s.q('#molar-substance').value,n=m/M;s.q('#mole-formula').textContent=M===18?'H₂O':'CO₂';s.q('#mole-atoms').textContent=M===18?'2 × 1 + 16 = 18 g/mol':'12 + 2 × 16 = 44 g/mol';s.q('#moles-reading').textContent=`N ≈ ${sci(n*6.02214076e23)} moléculas`;s.result('Quantidade de matéria',`${num(n,3)} mol`);s.explain(stepsFormula('n = m/M',`n = ${num(m)} g ÷ ${M} g/mol`,`n = ${num(n,3)} mol; N = n × Nₐ.`),'<p>Um mol de água e um mol de CO₂ contêm o mesmo número de moléculas. Suas massas são diferentes porque a composição de cada molécula é diferente.</p>')};s.q('#molar-substance').onchange=update;s.bind(['mass'],update);
 }
 if(key==='organic'){
  let mode='methane';const s=scaffold(container,key,'<label for="organic-choice">Estrutura</label><select id="organic-choice"><option value="methane">Metano · CH₄</option><option value="ethanol">Etanol · CH₃CH₂OH</option><option value="acid">Ácido acético · CH₃COOH</option></select>','<div id="organic-structure" class="organic-structure"></div>','Fórmulas estruturais simplificadas. Em um álcool, a hidroxila deve estar ligada a carbono saturado. A presença isolada de –OH em uma fórmula não basta para classificar toda substância como álcool.');
  const update=()=>{const d={methane:['CH₄','Hidrocarboneto','Só contém átomos de carbono e hidrogênio.'],ethanol:['CH₃–CH₂–<mark>OH</mark>','Álcool','O grupo –OH liga-se a um carbono saturado.'],acid:['CH₃–<mark>C(=O)–OH</mark>','Ácido carboxílico','A hidroxila faz parte do grupo carboxila –COOH.']}[mode];s.q('#organic-structure').innerHTML=d[0];s.result('Função orgânica',d[1]);s.explain([['Leia os elementos da fórmula','Identifique carbono, hidrogênio e outros elementos presentes.'],['Procure o grupo funcional',d[2]],['Compare as funções','CH₄ é hidrocarboneto; CH₃CH₂OH é álcool; CH₃COOH é ácido carboxílico.']],'<p>O grupo funcional ajuda a explicar propriedades e reações. No etanol, a hidroxila contribui para interações com água.</p>')};s.q('#organic-choice').onchange=e=>{mode=e.target.value;update()};update();
 }
 if(key==='redox'){
  let mode=preset.mode||'transfer',oxidized=false;const s=scaffold(container,key,'<label for="redox-mode">Exploração</label><select id="redox-mode"><option value="transfer">Oxidação do zinco</option><option value="nox">NOX em H₂SO₄</option></select><button class="button" id="oxidize">Remover dois elétrons</button>','<div id="redox-view" class="redox-view"></div>','O NOX é uma contabilidade formal de elétrons; em moléculas covalentes ele não equivale à carga real de cada átomo. Na reação completa de oxirredução, outra espécie recebe os elétrons liberados.');
  const update=()=>{s.q('#redox-mode').value=mode;s.q('#oxidize').hidden=mode==='nox';s.q('#oxidize').textContent=oxidized?'Voltar ao Zn neutro':'Remover dois elétrons';s.q('#redox-view').innerHTML=mode==='nox'?'<div class="mole-formula">H₂SO₄</div><div class="nox-atoms"><span>2 H <strong>+1</strong></span><span>S <strong>+6</strong></span><span>4 O <strong>−2</strong></span></div>':`<div class="redox-ion">${oxidized?'Zn²⁺':'Zn'}</div><div class="electron-transfer ${oxidized?'released':''}">e⁻ &nbsp; e⁻</div><p>${oxidized?'Zn → Zn²⁺ + 2 e⁻':'Zinco neutro: NOX zero'}</p>`;s.result(mode==='nox'?'NOX do enxofre':'NOX do zinco',mode==='nox'?'+6':oxidized?'+2':'0');s.explain(mode==='nox'?stepsFormula('2(+1) + x + 4(−2) = 0','2 + x − 8 = 0 → x − 6 = 0','x = +6'):stepsFormula('Zn → Zn²⁺ + 2 e⁻','O zinco perde 2 elétrons.','O NOX aumenta de 0 para +2: oxidação.'),'<p>Oxidação é perda de elétrons; redução é ganho. A soma dos NOX em uma molécula neutra é zero; em um íon, é igual à carga do íon.</p>')};s.q('#redox-mode').onchange=e=>{mode=e.target.value;update()};s.q('#oxidize').onclick=()=>{oxidized=!oxidized;update()};update();
 }
}

export function labPage(main) {
 const selected=new URL(location.href).searchParams.get('sim')||'atoms';
 main.innerHTML=`<div class="wrap"><div class="page-intro"><div class="eyebrow">Explore, teste, descubra</div><h1>Seu laboratório.<br>Suas descobertas.</h1><p>Mexa nos controles. Observe o que muda. Entenda o que permanece.</p></div><div class="lab-tabs" role="group" aria-label="Escolher simulação">${LABS.map(([key,name,ic])=>`<button class="lab-tab" data-lab="${key}" aria-pressed="${key===selected}">${icon(ic)}${name}</button>`).join('')}</div><section id="lab-content" aria-label="Simulação interativa"></section></div>`;
 const switchLab=key=>{main.querySelectorAll('[data-lab]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lab===key)));mountLab(main.querySelector('#lab-content'),key);const u=new URL(location.href);u.searchParams.set('sim',key);history.replaceState(null,'',u)};
 main.querySelectorAll('[data-lab]').forEach(b=>b.onclick=()=>switchLab(b.dataset.lab));switchLab(LABS.some(l=>l[0]===selected)?selected:'atoms');
}
