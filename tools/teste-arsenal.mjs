import assert from "node:assert/strict";
import { arsenal } from "./arsenal.mjs";
const armas = arsenal.armas.filter(d=>d.type==="weapon");
assert.equal(armas.length,49);
assert.equal(arsenal.tabelas.length,7);
assert.equal(arsenal.guia.pages.length,4);
const uuid = (pack,tipo,id)=> "Compendium.starwars-sd.starwars-sd-"+pack+"."+tipo+"."+id;
const itens = new Set(armas.map(a=>uuid("equipamentos","Item",a._id)));
const tabelas = new Set(arsenal.tabelas.slice(1).map(t=>uuid("tabelas","RollTable",t._id)));
const destinos = new Set([...itens,...tabelas]);
const sorteadas = new Set();
for (const t of arsenal.tabelas.slice(1)) {
  for (const r of t.results) {
    if (r.type !== "document") continue;
    assert(destinos.has(r.documentUuid),r.documentUuid);
    if (itens.has(r.documentUuid)) sorteadas.add(r.documentUuid);
  }
}
assert.deepEqual(sorteadas,itens);
const links = new Set(arsenal.guia.pages.flatMap(p=>[...p.content.matchAll(/@UUID\[([^\]]+)\]/g)].map(m=>m[1])));
assert.deepEqual(links,destinos);
console.log("Arsenal conferido. 49 armas, 6 tabelas e 55 destinos no guia.");
