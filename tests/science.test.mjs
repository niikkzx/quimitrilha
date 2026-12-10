import test from 'node:test';
import assert from 'node:assert/strict';
import {dilution,idealGas,reaction,strongPH,ELEMENTS} from '../site/assets/chemistry.js';
import {validatePublicBase,qrSVG,makeQR,zipFiles} from '../site/assets/qr.js';
import {readFile} from 'node:fs/promises';

test('Diluição da carta 35 conserva 0,2 mol e produz 0,40 mol/L',()=>{const r=dilution(2,100,500);assert.equal(r.c2,.4);assert.equal(r.moles,.2);assert.equal(r.factor,5);assert.throws(()=>dilution(2,500,100),RangeError)});
test('Lei dos gases usa kelvin e as unidades de R',()=>{assert.ok(Math.abs(idealGas(1,0,22.41397).pressure-1)<1e-5);assert.throws(()=>idealGas(1,-273.15,1),RangeError);assert.throws(()=>idealGas(0,25,1),RangeError)});
test('Reagente limitante da carta 39 e conservação de H/O',()=>{const r=reaction(4,1);assert.equal(r.water,2);assert.equal(r.leftH2,2);assert.equal(r.leftO2,0);assert.equal(r.limiting,'O₂');for(let h=0;h<=12;h++)for(let o=0;o<=6;o++){const v=reaction(h,o);assert.equal(2*h,2*v.leftH2+2*v.water);assert.equal(2*o,2*v.leftO2+v.water)}assert.throws(()=>reaction(2.5,1),RangeError)});
test('pH/pOH inclui autoionização na diluição extrema',()=>{const acid=strongPH(.001);assert.ok(Math.abs(acid.ph-3)<1e-6);assert.ok(Math.abs(acid.ph+acid.poh-14)<1e-10);assert.ok(Math.abs(strongPH(1e-12).ph-7)<1e-4);assert.ok(Math.abs(strongPH(.001,'base').ph-11)<1e-6)});
test('Distribuições dos primeiros 20 átomos neutros somam Z',()=>{ELEMENTS.forEach(([,name,shells],i)=>assert.equal(shells.reduce((a,b)=>a+b,0),i+1,name));assert.deepEqual(ELEMENTS[18][2],[2,8,8,1])});
test('Não admite URLs locais, temporárias ou reservadas para impressão',()=>{for(const u of ['http://localhost/','https://127.0.0.1/','https://example.com/','https://a.local/','https://a.ngrok-free.app/','https://site.org/?x=1','https://me:secret@site.org/'])assert.throws(()=>validatePublicBase(u));assert.equal(validatePublicBase('https://usuario.github.io/quimitrilha'),'https://usuario.github.io/quimitrilha/')});
test('QR produz matriz real e reserva 4 módulos brancos em cada margem',()=>{const target='https://quimitrilha-ciencia.rightferret4.chatgpt.site/carta/01/?jogo=1';const q=makeQR(target);assert.ok(q.getModuleCount()>20);assert.equal(q.isDark(0,0),true);const svg=qrSVG(target);assert.ok(svg.includes(`viewBox="0 0 ${q.getModuleCount()+8} ${q.getModuleCount()+8}"`));assert.ok(svg.includes('fill="#fff"'));assert.ok(svg.includes('M4 4h1v1h-1z'))});
test('Arquivo de exportação usa assinaturas ZIP válidas',async()=>{const b=new Uint8Array(await zipFiles([['carta_01.svg','<svg/>']]).arrayBuffer());assert.deepEqual([...b.slice(0,4)],[80,75,3,4]);assert.deepEqual([...b.slice(-22,-18)],[80,75,5,6])});
test('Gabarito oficial tem as 40 respostas na ordem recebida',async()=>{const cards=JSON.parse(await readFile(new URL('../site/data/cards.json',import.meta.url),'utf8'));assert.equal(cards.map(c=>c.correctAnswer).join(''),['ACCADCABBBACBBD','DAADCDBBCBBDCDA','DADCCCBAAD'].join(''))});
