import assert from "node:assert/strict";
import fs from "node:fs";
import { grupos } from "./data/bestiario.mjs";
import { gerar, letras, origem, prepararSaque, sortear } from "../starwars-sd-module/module/saque.js";
function ler(pack) {
  const pasta="packs-src/starwars-sd-"+pack+"/";
  return fs.readdirSync(pasta).map(f=>JSON.parse(fs.readFileSync(pasta+f,"utf8")));
}
const monstros=ler("bestiario").filter(m=>m.type==="monster");
const equipamentos=ler("equipamentos").filter(i=>i.flags?.["starwars-sd"]?.saque);
assert.equal(monstros.length,46);
const indice=new Map(equipamentos.map(i=>[i._id,i]));
assert.deepEqual(letras("o, D, U, O"),["O","D","U"]);
assert.deepEqual(letras("outro"),[]);
let carta;
globalThis.game={user:{isGM:true},packs:{get:()=>({getIndex:async()=>equipamentos})}};
globalThis.ChatMessage={getWhisperRecipients:()=>[{id:"mestre"}],create:async c=>{carta=c;}};
globalThis.Roll=class {async evaluate(){return {total:1};}};
for(const m of monstros){
  const base=grupos[0].monstros.find(c=>c.nome===m.name);
  assert(base);
  assert.equal(m.flags['starwars-sd'].saqueDoCenario,!base.tesouro);
  if(base.tesouro) assert.equal(base.tesouro,m.system.treasure);
  const categorias=letras(m.system.treasure);
  assert(categorias.length);
  const antigo={...m,flags:{},_stats:{compendiumSource:"Compendium.starwars-sd.starwars-sd-bestiario.Actor."+m._id}};
  assert.equal(origem(antigo).padrao,m.system.treasure);
  const itens=await sortear(m.system.treasure,equipamentos,async n=>n);
  assert.deepEqual(itens.map(x=>x.item.flags["starwars-sd"].saque),categorias);
  carta=null;
  await gerar(m,m.system.treasure);
  assert.deepEqual(carta.whisper,["mestre"]);
  const ids=[...carta.content.matchAll(/\.Item\.([a-zA-Z0-9]+)\]/g)].map(x=>x[1]);
  assert.deepEqual(ids.map(id=>indice.get(id).flags["starwars-sd"].saque),categorias);
}
let cliques=0;
const area={querySelector:()=>({value:"D"}),addEventListener:(_,fn)=>{cliques++;area.fn=fn;}};
const el={querySelector:()=>area};
const app={actor:monstros[0]};
prepararSaque(app,el);
prepararSaque(app,el);
assert.equal(cliques,1);
let capturou=false;
const ev={target:{closest:()=>true},preventDefault(){},stopImmediatePropagation(){capturou=true;}};
area.fn({...ev,shiftKey:true});
assert(!capturou);
area.fn(ev);
await new Promise(resolve=>setTimeout(resolve,0));
assert(capturou && carta.content.includes("Defensivo"));
carta=null;
game.user.isGM=false;
await gerar(monstros[0],"O");
assert.equal(carta,null);
assert(!origem({type:"monster",system:{},flags:{}}));
console.log("Saque · 46 fichas, sussurros, Shift e UUIDs verificados.",Object.fromEntries(["O","D","U"].map(k=>[k,equipamentos.filter(i=>i.flags["starwars-sd"].saque===k).length])));

const catalogo=ler("equipamentos");
const cargas=catalogo.filter(i=>i.type==="weapon" && i.system.type==="ammunition");
const esportiva=cargas.find(i=>i.name==="Carga de Energia · Pistola Blaster Esportiva");
assert.equal(esportiva.system.damage,"2d4");
assert.equal(catalogo.find(i=>i._id===esportiva.folder).name,"Munições");
for(const carga of cargas){
  const arma=catalogo.find(i=>i.name===carga.name.split(" · ")[1]);
  assert.equal(arma.system.type,"ranged");
  if(carga.flags?.["starwars-sd"]?.municaoArsenal) assert.equal(carga.flags["starwars-sd"].municaoArsenal,arma._id);
  else assert.equal(carga.system.damage,arma.system.damage);
  assert.ok(carga.system.quantity>0 && !carga.system.is_equipped);
  assert.ok(!carga.flags?.["starwars-sd"]?.saque);
}
console.log("Munições do QDV verificadas",cargas.length);
