import fontes from "./saque-fontes.js";

const pacote="starwars-sd.starwars-sd-equipamentos";
const categorias={O:"Ofensivo",D:"Defensivo",U:"Utilitário"};
const ocupados=new globalThis.WeakSet();
const instalados=new globalThis.WeakSet();

export function origem(ator) {
  if (ator?.type!=="monster") return null;
  if (ator.flags?.["starwars-sd"]?.saque) return {novo:true};
  const uuid=ator._stats?.compendiumSource ?? ator.flags?.core?.sourceId ?? ator.sourceId;
  const base="Compendium.starwars-sd.starwars-sd-bestiario.";
  if (uuid?.startsWith(base)) return fontes.find(f=>f.id===uuid.split(".").pop());
  if (uuid?.startsWith("Compendium.")) return null;
  return fontes.find(f=>f.slug===ator.system.odo_id && f.nome===ator.name &&
    ator.flags?.spacedragon?.ameaca);
}

export function letras(texto) {
  const t=String(texto??"").toUpperCase().trim();
  if (!/^[ODU,; ·/\s]*$/.test(t)) return [];
  return [...new Set(t.replace(/[^ODU]/g,""))];
}

// A rolagem não chama toMessage nem draw. Apenas o cartão final vai ao chat.
export async function sortear(texto,indice,dado) {
  const itens=[];
  for (const letra of letras(texto)) {
    const lista=Array.from(indice.values()).filter(i=>i.flags?.["starwars-sd"]?.saque===letra);
    if (!lista.length) throw new Error("Sem itens para "+categorias[letra]);
    const pos=await dado(lista.length);
    itens.push({letra,item:lista[pos-1],pos,total:lista.length});
  }
  return itens;
}

const esc = s=>String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll("@","&#64;").replaceAll("[","&#91;");

import { controles, linhaSaque, reliquias } from "./reliquias-sw.js";
import { sdUrl } from "./sd-url.js";
async function escolherModo(){
  const D=globalThis.foundry?.applications?.api?.DialogV2;
  if(!D) return "comum";
  return D.wait({ classes: ["sd-dialogo"],
    window:{title:"Gerar saque"},
    content:"<p>Por letra marcada, sorteie um equipamento, uma relíquia da T11-3 ou ambos. Só os Mestres recebem o resultado.</p>",
    buttons:[{action:"comum",label:"Saque comum"},{action:"reliquia",label:"Relíquia tecnológica",default:true},{action:"completo",label:"Saque completo"}],
    rejectClose:false
  });
}
export async function gerar(ator,texto,modo="comum",motor=null) {
  if (!game.user.isGM || !origem(ator) || ocupados.has(ator)) return;
  if (texto.trim()==="-") return ui.notifications.info("Esta criatura não tem saque.");
  if (!letras(texto).length) return ui.notifications.warn("Marque O, D ou U em Relíquias para gerar o saque.");
  const mestres=ChatMessage.getWhisperRecipients("GM").map(u=>u.id).filter(Boolean);
  if (!mestres.length) return ui.notifications.warn("Nenhum Mestre disponível para receber o saque.");
  ocupados.add(ator);
  try {
    const pack=game.packs.get(pacote);
    if (!pack) throw new Error("Compêndio de equipamentos indisponível.");
    const indice=await pack.getIndex({fields:["flags.starwars-sd","system.cost"]});
    const itens=[];
    if(modo!=="reliquia"){
      const comuns=await sortear(texto,indice,async n=>(await new Roll("1d"+n).evaluate()).total);
      for(const {item,letra,pos,total} of comuns) itens.push({
        rotulo:categorias[letra]+" · "+pos+"/"+total,nome:item.name,
        uuid:"Compendium."+pacote+".Item."+item._id,ajuste:item.system?.cost??""
      });
    }
    if(modo!=="comum"){
      const sd=motor??await import(sdUrl("reliquias.js"));
      for(const letra of letras(texto)){
        const partes=await reliquias(categorias[letra],indice,sd);
        partes.forEach((r,i)=>itens.push({...r,rotulo:(i?"Parte adicional":"Relíquia tecnológica")+" · "+letra}));
      }
    }
    const lote={ator:ator.uuid,texto,modo,itens};
    return await ChatMessage.create({
      whisper:mestres, speaker:{alias:"Mestre"},flags:{"starwars-sd":{lote}},
      content:`<div class="sw-cartao sw-saque"><h4>Saque · ${esc(ator.name)}</h4><ul>${itens.map(linhaSaque).join("")}</ul><p>Use Entregar para conservar as propriedades da relíquia.</p></div>`
    });
  } finally { ocupados.delete(ator); }
}

export async function saqueDoPainel(ator){
  if(!game.user.isGM) return;
  const fonte=origem(ator);
  if(!fonte) return;
  const modo=await escolherModo();
  if(modo) return gerar(ator,ator.system.treasure || (fonte.novo?"":fonte.padrao) || "",modo);
}

export function prepararSaque(app,el) {
  const ator=app.actor;
  const fonte=origem(ator);
  if (!fonte || !game.user.isGM) return;
  const raiz=el?.querySelector?el:el?.[0];
  const area=raiz?.querySelector(".treasure");
  if (!area || instalados.has(area)) return;
  const botao=area.querySelector(".sd-gerar-reliquia");
  if (!botao) return;
  const campo=area.querySelector('[name="system.treasure"]');
  const padrao=!fonte.novo && !ator.system.treasure ? fonte.padrao : "";
  if (campo && padrao) campo.placeholder=padrao;
  botao.title="Gerar saque para o Mestre. Shift + clique usa a T11-3 original.";
  area.addEventListener("click",ev=>{
    if (!ev.target.closest?.(".sd-gerar-reliquia") || ev.shiftKey) return;
    ev.preventDefault();
    ev.stopImmediatePropagation();
    const texto=campo?.value??ator.system.treasure;
    escolherModo().then(modo=>modo && gerar(ator,texto||padrao,modo)).catch(e=>{
      console.error("Star Wars SD | saque",e);
      ui.notifications.error("Não foi possível gerar o saque. Confira o compêndio de equipamentos.");
    });
  },true);
  instalados.add(area);
}

export function ligarSaque() {
  Hooks.on("renderChatMessageHTML",(msg,el)=>controles(msg,el,gerar));
  Hooks.on("renderOD2MonsterSheet",(app,el)=>queueMicrotask(()=>prepararSaque(app,el)));
}
