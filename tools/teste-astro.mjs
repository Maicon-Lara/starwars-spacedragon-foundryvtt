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
    this.feito=data["flags.starwars-sd.fichaAstro"];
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
assert.equal(antigo.items.length,2);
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
assert.equal(antigo.items.length,2);
console.log("R2-K9 · migração, campos personalizados, dano, notas e itens preservados.");

