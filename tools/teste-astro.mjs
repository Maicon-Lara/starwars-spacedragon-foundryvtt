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
