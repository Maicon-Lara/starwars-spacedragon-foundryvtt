import assert from "node:assert/strict";
import { gerar } from "../starwars-sd-module/module/astro.js";
import dados from "../starwars-sd-module/module/astro-dados.js";
let seed=42;
const d100=()=>1+Math.floor(((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)*100);
const modelos=new Set();
for (let i=0;i<10000;i++) {
  const d=gerar(d100);
  modelos.add(d.nome.split("-")[0]);
  assert.equal(d.modulos.length,new Set(d.modulos).size);
  assert.equal(d.modulos.reduce((s,m)=>s+Number(dados[2].find(row=>row[2]===m)[3]),0),Number(d.slots));
  assert.equal(d.programas.length,6);
  assert(d.programas.every(p=>p>0 && p<=95));
}
assert.equal(modelos.size,6);
console.log("10.000 astromecânicos verificados nos seis chassis.");

import { fichaNova, migrar } from "../starwars-sd-module/module/astro.js";
const k9={nome:"R2-K9",origem:"Oficina de sucata",mov:"6 m",pv:10,cp:14,dv:"2+2",slots:5,
  programas:[75,50,50,20,15,95],modulos:["Propulsores","Lançador de óleo","Serra circular","Projetor holográfico"]};
const novo=fichaNova(k9);
assert.equal(novo.system.ac_extra,4);
assert.equal(novo.system.sabedoria,12);
assert.equal(novo.system.inteligencia,16);
assert.equal(novo.items[0].system.movement,6);
const antigo={uuid:"Actor.k9",isOwner:true,items:[{type:"misc",name:"Holocron"}],
  system:{hp:{value:3,max:10},details:{notes:"Memória"},forca:0,destreza:0},
  getFlag(){return this.feito;},
  async update(data){
    for(const [k,v] of Object.entries(data)) if(k.startsWith("system.")) this.system[k.slice(7)]=v;
    this.feito=data["flags.starwars-sd.inventarioAstro"];
  },
  async createEmbeddedDocuments(_,lista){this.items.push(...lista);}
};
await Promise.all([migrar(antigo,k9),migrar(antigo,k9)]);
assert.equal(antigo.system.forca,8);
assert.equal(antigo.system.destreza,12);
assert.equal(antigo.system.constituicao,14);
assert.equal(antigo.system.carisma,6);
assert.equal(antigo.system.ac_extra,4);
assert.equal(antigo.system.hp.value,3);
assert.equal(antigo.system.details.notes,"Memória");
assert.equal(antigo.system.profession,k9.origem);
assert.equal(antigo.items.length,6);
antigo.system.forca=0;
await migrar(antigo,k9);
assert.equal(antigo.system.forca,0);
antigo.feito=false;
antigo.system.ac_extra=9;
antigo.system.profession="Piloto";
antigo.system.destreza=16;
await migrar(antigo,k9);
assert.equal(antigo.system.destreza,16);
assert.equal(antigo.system.ac_extra,9);
assert.equal(antigo.system.profession,"Piloto");
assert.equal(antigo.items.length,6);
console.log("R2-K9 · migração, campos personalizados, dano, notas e itens preservados.");


import { estado, sincronizarCP } from "../starwars-sd-module/module/astro.js";
import { readFileSync, readdirSync } from "node:fs";
function pack(nome){
  const dir=new URL("../packs-src/starwars-sd-"+nome+"/",import.meta.url);
  return readdirSync(dir).filter(f=>f.endsWith(".json")).map(f=>JSON.parse(readFileSync(new URL(f,dir))));
}
const racas=pack("especies").filter(i=>i.flags?.["starwars-sd"]?.serie);
const pecas=pack("equipamentos").filter(i=>i.flags?.["starwars-sd"]?.modulo);
assert.equal(racas.length,6);
assert.equal(pecas.length,10);
function simular(a){
  a.isOwner=true;
  a.getFlag=(id,k)=>a.flags[id]?.[k];
  a.update=async data=>{
    for(const [path,val] of Object.entries(data)){
      const keys=path.split("."),key=keys.pop();
      keys.reduce((o,x)=>o[x],a)[key]=val;
    }
  };
  a.createEmbeddedDocuments=async (_,items)=>a.items.push(...items);
  return a;
}
const legado=simular(fichaNova(k9));
legado.items.splice(1);
delete legado.flags["starwars-sd"].inventarioAstro;
legado.system.forca=0;
await migrar(legado,k9);
assert.equal(legado.system.forca,0);
assert.equal(estado(legado).usados,5);
legado.items.splice(1,1);
await migrar(legado,k9);
assert.equal(estado(legado).usados,3);
for(const race of racas){
  const ator=simular({type:"character",flags:{"starwars-sd":{oficina:k9.origem}},items:[race],system:{ac_extra:3}});
  const d=estado(ator);
  assert.deepEqual(d.programas,k9.programas);
  assert.equal(Number(d.slots),Number(dados[0].find(r=>r[2]===race.flags["starwars-sd"].serie)[7]));
  assert.ok(race.system.race_abilities.length);
  const instalar=nome=>{
    const item=structuredClone(pecas.find(i=>i.name===nome));
    item.flags["starwars-sd"].instalado=true;
    ator.items.push(item);
  };
  instalar("Blindagem reforçada");
  instalar("Blindagem reforçada");
  assert.equal(estado(ator).usados,2);
  await sincronizarCP(ator);
  await sincronizarCP(ator);
  assert.equal(ator.system.ac_extra,5);
  for(const p of pecas) instalar(p.name);
  assert.equal(estado(ator).usados,Number(d.slots));
  ator.items=ator.items.filter(i=>i.name!=="Blindagem reforçada");
  await sincronizarCP(ator);
  assert.equal(ator.system.ac_extra,3);
}
console.log("Oficina validada em seis raças, dez módulos e ficha 1.58.0.");

import { sincronizarArmas, validarEquipamento } from "../starwars-sd-module/module/astro.js";
const catalogo=pecas.find(p=>p.name==="Serra circular");
assert.equal(catalogo.type,"weapon");
assert.equal(catalogo.system.damage,"1d6");
assert.equal(catalogo.system.is_equipped,false);
const ataques=a=>a.items.filter(i=>i.type==="weapon" && i.system.is_equipped);
assert.deepEqual(ataques(novo).map(i=>i.system.damage),["1d6","1d4"]);
for(const tipo of ["retainer","character"]){
  const ator=simular(tipo==="retainer"?fichaNova(k9):{type:tipo,flags:{},items:[racas.find(r=>r.flags["starwars-sd"].serie==="R2"),...structuredClone(novo.items.slice(1))]});
  ator.uuid=tipo;
  ator.items=ator.items.filter(i=>!i.flags?.["starwars-sd"]?.descarga && i.name!=="Serra circular");
  for(const instalado of [true,false]){
    const velha={id:"antiga"+instalado,name:"Serra circular",type:"misc",system:{quantity:1,description:"Nota preservada"},flags:{"starwars-sd":{modulo:"Serra circular",instalado}}};
    velha.toObject=()=>JSON.parse(JSON.stringify(velha));
    ator.items.push(velha);
  }
  let seq=0;
  ator.createEmbeddedDocuments=async(_,lista)=>lista.map(item=>{item.id="nova"+seq++;ator.items.push(item);return item;});
  ator.deleteEmbeddedDocuments=async(_,ids)=>{ator.items=ator.items.filter(i=>!ids.includes(i.id));};
  ator.updateEmbeddedDocuments=async(_,lista)=>{for(const m of lista)ator.items.find(i=>i.id===m._id).system.is_equipped=m["system.is_equipped"];};
  await Promise.all([sincronizarArmas(ator),sincronizarArmas(ator)]);
  await sincronizarArmas(ator);
  assert.equal(ataques(ator).length,2);
  assert.equal(ator.items.filter(i=>i.name==="Serra circular").length,2);
  const serra=ataques(ator).find(i=>i.name==="Serra circular");
  assert.equal(serra.system.description,"Nota preservada");
  assert.equal(estado(ator).usados,5);
  if(tipo==="retainer") for(const i of ataques(ator)){
    assert.equal(-1+i.system.bonus_ba,1);
    assert.equal(-1+i.system.bonus_damage,0);
  }
  const reserva=ator.items.find(i=>i.name==="Serra circular" && !i.system.is_equipped);
  globalThis.ui={notifications:{warn(){}}};
  assert.equal(validarEquipamento({...reserva,parent:ator},{system:{is_equipped:true}},{}),false);
  const fixa=ataques(ator).find(i=>i.flags["starwars-sd"].descarga);
  assert.equal(validarEquipamento({...fixa,parent:ator},{system:{is_equipped:false}},{}),false);
  const tirar={system:{is_equipped:false}};
  validarEquipamento({...serra,parent:ator},tirar,{});
  assert.equal(tirar.flags["starwars-sd"].instalado,false);
  serra.flags["starwars-sd"].instalado=false;
  await sincronizarArmas(ator);
  assert.equal(ataques(ator).length,1);
  assert.equal(estado(ator).usados,4);
  serra.flags["starwars-sd"].instalado=true;
  await sincronizarArmas(ator);
  assert.equal(ataques(ator).length,2);
}
console.log("Armas OD2 · migração, reserva, instalação e retirada em ambas as fichas.");
import { divergencias } from "../starwars-sd-module/module/opcoes-legadas.js";
const salvas=["camadaEnergia","ordemDeAcao","camadaFuga"].map(k=>({key:"starwars-sd."+k}));
assert.deepEqual(divergencias({storage:new Map([["world",salvas]]),
  get:(id,k)=>k==="camadaFuga" || id==="starwars-sd"}),["ordemDeAcao","camadaEnergia"]);

import { revisarBlindagem, definirBase } from "../starwars-sd-module/module/astro.js";
for(const base of [7,9]){
  const antigo=simular(fichaNova({...k9,cp:16,modulos:["Blindagem reforçada"]}));
  delete antigo.flags["starwars-sd"].baseConferida;
  antigo.system.ac_extra=9;
  assert.ok(revisarBlindagem(antigo));
  await definirBase(antigo,base);
  assert.equal(antigo.system.ac_extra,base+2);
  const p=antigo.items[1].flags["starwars-sd"];
  p.instalado=false;
  await sincronizarCP(antigo);
  assert.equal(antigo.system.ac_extra,base);
  p.instalado=true;
  await sincronizarCP(antigo);
  assert.equal(antigo.system.ac_extra,base+2);
}
console.log("Blindagem personalizada verificada");

import { conferirLegadas } from "../starwars-sd-module/module/opcoes-legadas.js";
let confirmado=false, avisos=0;
globalThis.game={user:{isGM:true},modules:{get:()=>({active:true})},i18n:{localize:k=>k},settings:{
  storage:new Map([["world",salvas]]),get:(id,k)=>k==="opcoesConferidas"?confirmado:id==="starwars-sd",
  set:(id,k,v)=>{assert.equal(k,"opcoesConferidas");confirmado=v;}
}};
globalThis.foundry={applications:{api:{DialogV2:{confirm:async()=>++avisos===2}}}};
await conferirLegadas();
assert.equal(confirmado,false);
await conferirLegadas();
await conferirLegadas();
assert.equal(avisos,2);
assert.equal(confirmado,true);

import { maximoDoChassi } from "../starwars-sd-module/module/astro.js";
const r2=simular(fichaNova(k9));
r2.system.hp={value:10,max:5};
assert.equal(maximoDoChassi(r2),10);
r2.system.hp={value:3,max:10};
assert.equal(maximoDoChassi(r2),null);
r2.system.hp={value:10,max:12};
assert.equal(maximoDoChassi(r2),null);
r2.isOwner=false;
r2.system.hp={value:10,max:5};
assert.equal(maximoDoChassi(r2),null);

const misto=simular(fichaNova(k9));
misto.uuid="Actor.misto";
misto.items=misto.items.filter(i=>i.name!=="Serra circular");
const nativa=structuredClone(catalogo);
nativa.id="serraAntiga";
nativa.system.is_equipped=true;
misto.items.push(nativa);
let gravacoes=0;
misto.updateEmbeddedDocuments=async(_,lista)=>{
  gravacoes++;
  for(const {_id,...patch} of lista){
    const item=misto.items.find(i=>i.id===_id);
    for(const [path,v] of Object.entries(patch)){
      const keys=path.split("."),k=keys.pop();
      keys.reduce((o,x)=>o[x],item)[k]=v;
    }
  }
};
await sincronizarArmas(misto);
await sincronizarArmas(misto);
assert.equal(gravacoes,1);
assert.equal(ataques(misto).filter(i=>i.name==="Serra circular").length,1);
assert.equal(nativa.system.bonus_ba,2);
assert.equal(nativa.system.bonus_damage,1);
assert.equal(estado(misto).usados,5);
const outra=structuredClone(nativa);
outra.id="reserva";
outra.system.bonus_ba=5;
misto.items.push(outra);
await sincronizarArmas(misto);
assert.equal(ataques(misto).length,2);
assert.equal(outra.system.bonus_ba,5);
assert.equal(outra.flags["starwars-sd"].instalado,false);
console.log("Serra nativa e reserva sem duplicar atalhos.");

// Casos de mesa da 1.60.2: reserva vinda do compêndio, bônus personalizado,
// segunda abertura sem regravar e personagem jogável sem perfil de ajudante.
function aplicar(ator,contador){
  ator.updateEmbeddedDocuments=async(_,lista)=>{
    contador.n++;
    for(const {_id,...patch} of lista){
      const item=ator.items.find(i=>i.id===_id);
      for(const [path,v] of Object.entries(patch)){
        const keys=path.split("."),k=keys.pop();
        keys.reduce((o,x)=>o[x]??={},item)[k]=v;
      }
    }
  };
}
const nova=structuredClone(catalogo);
nova.id="compendioReserva";
const propria=structuredClone(catalogo);
propria.id="bonusProprio";
propria.system.bonus_ba=3;
propria.system.bonus_damage=2;
misto.items.push(nova,propria);
const contaMisto={n:0};
aplicar(misto,contaMisto);
await sincronizarArmas(misto);
assert.equal(nova.system.is_equipped,false);
assert.equal(nova.flags["starwars-sd"].instalado,false);
assert.equal(nova.system.bonus_ba,2);
assert.equal(nova.system.bonus_damage,1);
assert.equal(propria.system.bonus_ba,3);
assert.equal(propria.system.bonus_damage,2);
assert.equal(propria.flags["starwars-sd"].instalado,false);
assert.equal(estado(misto).usados,5);
assert.equal(ataques(misto).filter(i=>i.name==="Serra circular").length,1);
const antes=contaMisto.n;
await sincronizarArmas(misto);
assert.equal(contaMisto.n,antes);

const jogavel=simular({type:"character",flags:{},uuid:"Actor.jogavel",
  items:[racas.find(r=>r.flags["starwars-sd"].serie==="R2")]});
const serraPJ=structuredClone(catalogo);
serraPJ.id="serraPJ";
serraPJ.system.is_equipped=true;
jogavel.items.push(serraPJ);
const contaPJ={n:0};
aplicar(jogavel,contaPJ);
await sincronizarArmas(jogavel);
await sincronizarArmas(jogavel);
assert.equal(serraPJ.system.bonus_ba,0);
assert.equal(serraPJ.system.bonus_damage,0);
assert.equal(serraPJ.flags["starwars-sd"].perfilAjudante,undefined);
assert.equal(serraPJ.flags["starwars-sd"].instalado,true);
assert.ok(ataques(jogavel).includes(serraPJ));
assert.equal(ataques(jogavel).filter(i=>i.flags["starwars-sd"]?.descarga).length,1);
console.log("Serra do compêndio · reserva, bônus próprio, reabertura e personagem jogável.");
