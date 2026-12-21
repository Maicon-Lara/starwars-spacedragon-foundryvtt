import assert from "node:assert/strict";
import fs from "node:fs";
import { gerar } from "../starwars-sd-module/module/saque.js";
import { entregar, prepararCopia, reliquias } from "../starwars-sd-module/module/reliquias-sw.js";
import * as motor from "../../space-dragon-foundryvtt/spacedragon-module/module/reliquias.js";
function ler(pack){
  const pasta=pack.startsWith("spacedragon")?"../space-dragon-foundryvtt/packs-src/":"packs-src/";
  const dir=pasta+pack+"/";
  return fs.readdirSync(dir).map(f=>JSON.parse(fs.readFileSync(dir+f,"utf8")));
}
const packs=new Map();
const docs=new Map();
for (const id of ["starwars-sd-equipamentos","spacedragon-naves","spacedragon-aparatos"]){
  const nome=(id.startsWith("starwars")?"starwars-sd.":"spacedragon.")+id;
  const itens=ler(id);
  for(const item of itens) docs.set("Compendium."+nome+".Item."+item._id,{type:item.type,documentName:"Item",toObject:()=>structuredClone(item)});
  packs.set(nome,{collection:nome,getIndex:async()=>itens});
}
const indice=await packs.get("starwars-sd.starwars-sd-equipamentos").getIndex();
const ator=ler("starwars-sd-bestiario").find(i=>i.type==="monster");
ator.uuid="Actor."+ator._id;
let carta;
const mod="starwars-sd";
globalThis.game={user:{isGM:true},packs,journal:[]};
globalThis.ChatMessage={getWhisperRecipients:()=>[{id:"gm"}],create:c=>{carta=c;}};
let fila=[];
globalThis.Roll=class{async evaluate(){return {total:fila.shift()??1};}};
const tipos=new Set();
let nave;
for(let d=1;d<=20;d++){
  for(const cat of ["Ofensivo","Defensivo","Utilitário"]){
    fila=[d,20,8,1,6,7,1];
    const [item]=await reliquias(cat,indice,motor);
    assert(docs.has(item.uuid),item.uuid);
    tipos.add(item.dados.tipo.texto);
    const copia=prepararCopia(docs.get(item.uuid),item,"abc");
    assert(!copia.flags[mod].reliquia.instabilidade);
    assert(!copia.system.description.includes("Instabilidade: 80%"));
    if(d===20){
      assert(docs.has(item.casco));
      assert.equal(item.dados.nt.valor,20);
      assert.equal(item.dados.instabilidade.texto,"80%");
      nave=item;
    }
  }
}
assert.equal(tipos.size,6);
for(const [modo,n] of [["comum",3],["reliquia",3],["completo",6]]){
  fila=[];
  await gerar(ator,"O,D,U",modo,motor);
  assert.equal(carta.flags[mod].lote.itens.length,n);
  assert.deepEqual(carta.whisper,["gm"]);
}
const partes=await reliquias("Ofensivo",indice,{rolarReliquia:()=>({...nave.dados,dupla:nave.dados})});
assert.equal(partes.length,2);
globalThis.fromUuid=async id=>docs.get(id);
globalThis.ui={notifications:{info(){}}};
globalThis.JournalEntry={create:async dados=>{
  assert.equal(dados.ownership.default,0);
  const j={pages:[],createEmbeddedDocuments:async(_,pages)=>j.pages.push(...pages)};
  game.journal.push(j);return j;
}};
const destino={items:[],isOwner:true,name:"Piloto",createEmbeddedDocuments:async(_,itens)=>{destino.items.push(...itens);return itens;}};
let entregue;
const msg={id:"abc",author:{isGM:true},getFlag:(_,k)=>k==="lote"?{itens:[{...nave,rotulo:"Nave"}]}:entregue,update:async()=>{entregue={0:"Piloto"};}};
await entregar(msg,0,destino);
await entregar(msg,0,destino);
assert.equal(destino.items.length,1);
assert(game.journal[0].pages[0].text.content.includes("80%"));
console.log("T11-3 · 60 combinações, seis tipos, três modos, nave de NT 10, dupla, entrega única e segredo conferidos.");

