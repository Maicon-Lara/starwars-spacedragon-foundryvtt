import assert from "node:assert/strict";
import fs from "node:fs";
import {resolverFalha} from "../starwars-sd-module/module/reliquias-sw.js";
import {QDV_KEYS,QDV_MODES,QDV_DURACOES} from "./data/efeitos-criticos.mjs";
const qdv="old-dragon-2-qualidade-de-vida";
for(const [dir,n] of [["starwars-sd",58],["spacedragon",40]]){
 const base=(dir==="spacedragon"?"../space-dragon-foundryvtt/":"")+"packs-src/"+dir+"-";
 const ler=nome=>fs.readdirSync(base+nome).map(f=>JSON.parse(fs.readFileSync(base+nome+"/"+f)));
 const modelos=ler("efeitos").map(d=>d.flags?.[qdv]?.effectTemplate).filter(Boolean);
 assert.equal(modelos.length,n);
 for(const m of modelos){
  assert(QDV_DURACOES.has(m.duration.type));
  for(const x of m.modifiers) assert(QDV_KEYS.has(x.key)&&QDV_MODES.has(x.mode));
 }
 const visores=ler(dir==="spacedragon"?"aparatos":"equipamentos").flatMap(i=>i.flags?.[qdv]?.effects??[]);
 assert.deepEqual(visores.map(v=>Number(v.modifiers[0].value)).sort((a,b)=>a-b),[-4,-2]);
}
const d={instabilidade:{valor:8,texto:"80%"}};
assert(!resolverFalha(d,80).falhou);
assert(resolverFalha(d,79).falhou);
assert(resolverFalha(d,80,10).falhou);
assert(resolverFalha({instabilidade:{valor:10,texto:"Defeito"}},100).falhou);
console.log("98 modelos, quatro visores e limites da T11-4 conferidos.");
