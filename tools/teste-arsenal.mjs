import assert from "node:assert/strict";
import { arsenal, municoesArsenal } from "./arsenal.mjs";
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

const disparo=armas.filter(a=>a.system.type==="ranged");
assert.equal(disparo.length,48);
assert.deepEqual(new Set(municoesArsenal.map(m=>m.origem)),new Set(disparo.map(a=>a._id)));
assert.equal(new Set(municoesArsenal.map(m=>m.nome)).size,municoesArsenal.length);
const cargasDe=id=>municoesArsenal.filter(m=>m.origem===armas.find(a=>a.system.odo_id===id)._id);
for(const [id,q] of Object.entries({"m-1600":100,"m9-autobot":50,"ares-predator-sd-47":100,"contensor-nebratico-zulkavoriano":5,"pistola-d-agua":3,faizer:80})){
  assert.ok(cargasDe(id).length && cargasDe(id).every(m=>m.quantity===q));
}
assert.deepEqual(cargasDe("ring-blaster-2000").map(m=>m.damage),["4d6","1d6","1"]);
assert.deepEqual(cargasDe("multi-gun").map(m=>m.damage),["1d6","4d6"]);
assert.equal(cargasDe("nulificador-quantico")[0].damage,"");
assert.equal(cargasDe("psi-gun").length,10);
console.log("Arsenal · "+municoesArsenal.length+" perfis de munição para "+disparo.length+" armas.");
