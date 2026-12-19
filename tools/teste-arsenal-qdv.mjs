import assert from "node:assert/strict";
import catalogo from "../starwars-sd-module/module/arsenal-catalogo.js";
import { registrarArsenal, regras, chave } from "../starwars-sd-module/module/arsenal-regras.js";
import { janela, sequencia, aplicarExtra, ligarArsenal } from "../starwars-sd-module/module/arsenal-chat.js";
import { arsenal } from "./arsenal.mjs";
const defs=registrarArsenal(catalogo);
assert.equal(Object.keys(regras).length,49);
for(const [id,nome,dano] of catalogo){
  assert.ok(regras[id],id);
  const def=defs[chave(nome)];
  if (!def) { assert.match(dano,/^\d+d\d+([+-]\d+)?$/); continue; }
  if(def.modos) assert(!def.modos.every(m=>m.ataque),nome);
  for (const m of def.modos??[def]) {
    if (m.dano) assert.match(m.dano,/^[\d d+*()-]+$/);
  }
}
assert.deepEqual(janela([0,100],3600),[100,3600]);
assert.deepEqual(janela([5,10],11),[5,10,11]);
assert.deepEqual(janela([33],20),[20]);
assert.equal(sequencia({alvo:"a",n:2},"a").n,3);
assert.equal(sequencia({alvo:"a",n:2},"b").n,1);
assert.equal(sequencia({alvo:"a",n:2},null).n,0);
const f={};
const ator={isOwner:true,getFlag:(_,k)=>f[k],setFlag:async(_,k,v)=>{f[k]=v;}};
let efeitos=[{id:"outro"}];
const api={get:()=>efeitos,set:async(_,novos)=>{efeitos=novos;}};
assert.equal(await aplicarExtra(ator,"a","Peanut",3,1,api),true);
assert.equal(await aplicarExtra(ator,"a","Peanut",3,1,api),false);
assert.equal(efeitos.length,2);
assert.equal(efeitos[1].modifiers[0].mode,"override");
assert.equal(efeitos[1].duration.remaining,3);
assert.equal(await aplicarExtra({isOwner:false},"b","Teste",1,0,api),false);
assert.equal(await aplicarExtra(ator,"b","Teste",1,0,null),false);
const hooks={};
globalThis.Hooks={on:(k,v)=>{hooks[k]=v;}};
ligarArsenal();
const rolagens=[];
globalThis.ui={notifications:{info(){},warn(){}}};
globalThis.ChatMessage={getSpeakerActor:()=>ator};
globalThis.game={time:{worldTime:20},user:{id:"j"}};
globalThis.Roll=class {
 constructor(formula){this.formula=formula;}
 async evaluate(){this.total=1;return this;}
 async toMessage(){rolagens.push(this.formula);}
};
const arma={...ator,name:catalogo[1][1],type:"weapon"};
ator.items=[arma];
const tiro=(nomeItem,content="")=>hooks.createChatMessage({content,flags:{spacedragon:{automacao:{nomeItem}}}},{},"j");
for(let i=0;i<3;i++) await tiro(arma.name);
assert.deepEqual(rolagens,["1d6"]);
await tiro(catalogo[2][1],"Fuzileiros +3 ·");
assert.deepEqual(rolagens,["1d6","1d100","1d8"]);
assert.equal(defs["ares predator sd-47"].modos[1].bonusAtaque,7);
assert.equal(defs["thunder disruptor v1"].dano,"1d8+4d6");
assert.equal(defs["psi gun"].modos[1].dano,"4d6");
assert.equal(defs["bzzzper"].aoPassar,"soDano");
assert.equal(defs[chave(arma.name)].efeito.segundos,30);
console.log("Arsenal · 49 perfis, modos, sobrecargas, permissões e controle de duplicatas.");
if(process.argv.includes("--motor")){
  const sd=await import("../../space-dragon-foundryvtt/spacedragon-module/module/automacao.js");
  sd.registrarAutomacao(defs);
  for(const item of arsenal.armas.filter(a=>a.type==="weapon")){
    const d=sd.automacaoDe(item,ator);
    assert(d,item.name);
    if(item.system.damage && !d.modos) assert.equal(d.dano,item.system.damage,item.name);
  }
  assert.equal(sd.resultadoDaJp(defs.bzzzper,true),"soDano");
  const pronto=sd.efeitoPronto(defs[chave(arma.name)].efeito,{segundos:30});
  assert.equal(pronto.duration.remaining,3);
  const alvo={uuid:"Actor.alvo",id:"alvo",name:"Teste",system:{ac_total:5}};
  game.user.targets=[{actor:alvo}];
  ator.system={bad:2,bac:1};
  let escolha=0, testados=0;
  globalThis.FormData=class { *[Symbol.iterator](){ yield ["modo",String(escolha)]; } };
  globalThis.foundry={applications:{api:{DialogV2:{wait:async opts=>opts.buttons[0].callback(null,{form:{}})}}}};
  ChatMessage.getSpeaker=()=>({});
  ChatMessage.create=async()=>{};
  globalThis.Roll=class {
    constructor(formula){ this.formula=formula; }
    async evaluate(){
      this.total=10;
      this.dice=[{total:10}];
      return this;
    }
  };
  for(const item of arsenal.armas.filter(a=>a.type==="weapon")){
    const d=sd.automacaoDe(item,ator);
    for(escolha=0;escolha<(d.modos?.length??1);escolha++){
      const esperado={...d,...d.modos?.[escolha]};
      const resultado=await sd.usarItem(ator,item,d);
      assert(resultado,item.name);
      assert.equal(resultado.efeito?.nome,esperado.efeito?.nome,item.name);
      assert.equal(resultado.jp,esperado.jp??null,item.name);
      testados++;
    }
  }
  console.log("Motor Space Dragon · 49 armas resolvidas em "+testados+" cenários simulados.");
}

