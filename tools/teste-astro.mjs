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

import { listarArmas } from "../starwars-sd-module/module/astro.js";
const rolagens=[];
globalThis.ChatMessage={getSpeaker:()=>({})};
globalThis.Roll=class{
  constructor(formula){this.formula=formula;}
  async evaluate(){return this;}
  async toMessage({flavor,flags}){assert.equal(flags?.spacedragon?.rolagem,this.formula==="1d6"?"danoIntegrado":undefined);rolagens.push([this.formula,flavor]);}
};
function elemento(){
  return {children:[],ownerDocument:{createElement:elemento},append(el){this.children.push(el);el.remove=()=>this.children.splice(this.children.indexOf(el),1);}};
}
for(const ator of [simular(novo),simular({type:"character",flags:{},items:[racas.find(r=>r.flags["starwars-sd"].serie==="R2"),...structuredClone(novo.items.slice(1))]})]){
  const lista=elemento();
  const aba={querySelector:()=>lista,querySelectorAll:()=>[...lista.children]};
  const render=()=>listarArmas(aba,ator,estado(ator));
  render();render();
  assert.equal(lista.children.length,2);
  const linha=lista.children[1].children;
  assert.equal(linha[1].textContent,"Serra circular");
  for(const i of [3,5]) await linha[i].children[0].onclick({stopPropagation(){}});
  assert.deepEqual(rolagens.slice(-2),[["1d20+1","Serra circular · ataque +1"],["1d6","Serra circular · dano 1d6"]]);
  const serra=ator.items.find(i=>i.name==="Serra circular");
  serra.flags["starwars-sd"].instalado=false;
  render();
  assert.equal(lista.children.length,1);
  assert.equal(lista.children[0].children[1].textContent,"Descarga elétrica");
  serra.flags["starwars-sd"].instalado=true;
  render();
  assert.equal(lista.children.length,2);
}
console.log("Serra circular · ataque, dano, retirada e reinstalação em ambas as fichas.");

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
