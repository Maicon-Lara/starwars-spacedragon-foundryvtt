import { sdUrl } from "./sd-url.js";
﻿const mod="starwars-sd";
const transporte="spacedragon.spacedragon-naves";
const equipamentos="starwars-sd.starwars-sd-equipamentos";
const tipos={Arma:"O",Veste:"D","Item mundano":"U"};
const campos={tipo:"Tipo",aparato:"Aparato",nt:"Nível tecnológico",instabilidade:"Instabilidade",particularidade:"Particularidade",criador:"Criadores",consequencia:"Consequência de uso"};
const esc=s=>String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll("@","&#64;").replaceAll("[","&#91;");
const chave=entrada=>entrada.flags?.[mod];
export async function escolherItem(r,indice,motor) {
  const tipo=r.tipo.texto;
  if(tipo==="Aparato tecnológico"){
    const a=await motor.aparatoQueCabe(r.categoria,r.nt.texto);
    if(!a) throw Error("Compêndio de aparatos indisponível para "+r.categoria);
    return {uuid:a.uuid,nome:a.nome,ajuste:a.exato?"":"Modelo de "+a.nt+"º NT"};
  }
  const lista=Array.from(indice.values()).filter(i=>{
    if(tipo==="Nave" || tipo==="Veículo") return chave(i)?.transporte===tipo;
    return tipos[tipo] && chave(i)?.saque===tipos[tipo] && (tipo!=="Arma" || i.type==="weapon");
  });
  if(!lista.length) throw Error("Sem modelo de "+tipo);
  const pos=(await new Roll("1d"+lista.length).evaluate()).total;
  const item=lista[pos-1];
  const resultado={nome:item.name,uuid:"Compendium."+equipamentos+".Item."+item._id};
  if(tipo==="Nave"){
    const modelos=await game.packs.get(transporte)?.getIndex();
    const modelo=Array.from(modelos?.values()??[]).find(i=>i.type==="race" && i.name===chave(item).casco);
    if(modelo) resultado.casco="Compendium."+transporte+".Item."+modelo._id;
  }
  return resultado;
}

export function detalhes(r,segredo=true) {
  return Object.entries(campos).filter(([k])=>r[k] && (segredo || k!=="instabilidade"))
    .map(([k,t])=>t+": "+r[k].texto+(r[k].valor!=null?" ("+r[k].valor+")":"")).join("\n");
}
export async function reliquias(categoria,indice,motor) {
  const resultados=[];
  let r=await motor.rolarReliquia({categoria});
  while(r){
    const {dupla,...dados}=r;
    resultados.push({...await escolherItem(dados,indice,motor),dados});
    r=dupla;
  }
  return resultados;
}
export function linhaSaque(item){
  const link="@UUID["+item.uuid+"]{"+esc(item.nome)+"}";
  const casco=item.casco?" · @UUID["+item.casco+"]{Perfil de nave}":"";
  const ajuste=item.ajuste?" · "+esc(item.ajuste):"";
  const detalhe=item.dados?"<br>"+esc(detalhes(item.dados)).replaceAll("\n","<br>"):"";
  return "<li><strong>"+esc(item.rotulo)+"</strong><br>"+link+casco+ajuste+detalhe+"</li>";
}
export function prepararCopia(doc,item,ref){
  const copia=doc.toObject();
  for(const k of ["_id","_stats","folder","ownership","sort"]) delete copia[k];
  copia.flags??={};
  copia.flags[mod]={...copia.flags[mod],entrega:ref};
  if(item.dados){
    // A instabilidade só fica no registro do Mestre. Não renomear a arma:
    // as automações do Space Dragon identificam cada modelo pelo nome.
    const {instabilidade,...publico}=item.dados;
    copia.flags[mod].reliquia=publico;
    copia.system.description=(copia.system.description??"")+"\n\nRelíquia tecnológica\n"+detalhes(publico,false);
  }
  return copia;
}
const bloqueios=new Set();
export async function entregar(msg,i,ator) {
  if(!game.user.isGM || !msg.author?.isGM || !ator?.isOwner || ator.pack) return;
  const lote=msg.getFlag(mod,"lote");
  const item=lote.itens[i];
  const ref=msg.id+"-"+i;
  if(!item || bloqueios.has(ref) || msg.getFlag(mod,"entregas")?.[i]) return;
  bloqueios.add(ref);
  try {
    const doc=await globalThis.fromUuid(item.uuid);
    if(doc?.documentName!=="Item" || !["weapon","armor","misc"].includes(doc.type)) throw Error("Modelo incompatível.");
    if(!ator.items.some(x=>chave(x)?.entrega===ref)){
      if(item.dados){
        const nome="Relíquias · "+msg.id;
        let registro=game.journal.find(j=>j.getFlag(mod,"lote")===msg.id);
        if(!registro) registro=await JournalEntry.create({name:nome,ownership:{default:0},flags:{[mod]:{lote:msg.id}}},{renderSheet:false});
        if(!registro.pages.some(p=>chave(p)?.ref===ref)){
          await registro.createEmbeddedDocuments("JournalEntryPage",[{name:item.nome+" · "+ator.name,type:"text",
            flags:{[mod]:{ref}},text:{format:1,content:"<ul>"+linhaSaque(item)+"</ul>"}}]);
        }
      }
      const criados=await ator.createEmbeddedDocuments("Item",[prepararCopia(doc,item,ref)]);
      if(!criados.length) throw Error("A ficha recusou o item.");
    }
    await msg.update({["flags.starwars-sd.entregas."+i]:ator.name});
    ui.notifications.info(item.nome+" entregue a "+ator.name);
  } finally {bloqueios.delete(ref);}
}
async function destinatario(msg,i){
  // O Baú da Tripulação (Space Dragon 1.51) vem primeiro: é para onde vai o saque comum.
  const bau=a=>a.flags?.spacedragon?.bau===true;
  const opcoes=game.actors.filter(a=>["character","retainer"].includes(a.type) && a.isOwner)
    .sort((a,b)=>(bau(b)-bau(a)) || a.name.localeCompare(b.name,"pt-BR"));
  if(!opcoes.length) return ui.notifications.warn("Nenhum personagem ou ajudante no mundo.");
  const id=await foundry.applications.api.DialogV2.wait({ classes: ["sd-dialogo"],
    window:{title:"Entregar · "+msg.getFlag(mod,"lote").itens[i].nome},
    content:'<label>Ficha de destino<select name="destino">'+opcoes.map(a=>'<option value="'+a.id+'">'+esc(a.name)+" · "+a.id.slice(-4)+"</option>").join("")+"</select></label>",
    buttons:[{action:"ok",label:"Entregar",callback:(_,b)=>b.form.elements.destino.value},{action:"cancelar",label:"Cancelar"}],
    rejectClose:false
  });
  if(id && game.actors.has(id)) await entregar(msg,i,game.actors.get(id));
}
function controle(caixa,rotulo,acao){
  const b=document.createElement("button");
  b.type="button";
  b.textContent=rotulo;
  b.onclick=async()=>{
    b.disabled=true;
    try {await acao();}
    catch(e){console.error("Star Wars SD | saque",e);ui.notifications.error("Não foi possível concluir a ação. Confira a ficha e os compêndios.");}
    finally {b.disabled=false;}
  };
  caixa.append(b);
}
export function controles(msg,el,repetir){
  if(!game.user.isGM || !msg.author?.isGM) return;
  const lote=msg.getFlag(mod,"lote");
  if(!lote) return;
  const caixa=(el.querySelector?el:el[0])?.querySelector(".sw-saque");
  if(!caixa || caixa.dataset.pronto) return;
  caixa.dataset.pronto="1";
  const linhas=caixa.querySelectorAll("li");
  lote.itens.forEach((item,i)=>{
    const linha=linhas[i];
    if(!linha) return;
    controle(linha,"Abrir ficha",async()=>{const doc=await globalThis.fromUuid(item.uuid);await doc.sheet.render(true);});
    if(item.dados?.instabilidade) controle(linha,"Testar instabilidade",()=>testarInstabilidade(msg,item,i));
    const destino=msg.getFlag(mod,"entregas")?.[i];
    if(destino) linha.append("Entregue a "+destino);
    else controle(linha,"Entregar",()=>destinatario(msg,i));
  });
  controle(caixa,"Rolar novamente",async()=>{
    const ator=await globalThis.fromUuid(lote.ator);
    if(!ator) return ui.notifications.warn("A ficha de origem não está disponível.");
    await repetir(ator,lote.texto,lote.modo);
  });
}

// Este botão fica no cartão privado, para nunca enviar a chance na ficha.
export function resolverFalha(dados,valor,acrescimo=0){
  const especial=dados.instabilidade.valor===10;
  const base=Number.parseInt(dados.instabilidade.texto,10);
  if(!especial && !Number.isFinite(base)) throw Error("Instabilidade inválida");
  const chance=especial?100:Math.min(100,base+acrescimo);
  return {chance,falhou:especial||valor<chance,especial};
}
async function testarInstabilidade(msg,item,i){
  if(!game.user.isGM || !msg.author?.isGM) return;
  const chave="instabilidade"+i;
  const estado=msg.getFlag(mod,chave)??{};
  if(estado.inutilizada) return ui.notifications.warn("Esta relíquia ficou inutilizável.");
  const mestres=ChatMessage.getWhisperRecipients("GM").map(u=>u.id).filter(Boolean);
  if(!mestres.length) return;
  const valor=(await new Roll("1d100").evaluate()).total;
  const {chance,falhou,especial}=resolverFalha(item.dados,valor,estado.aumento??0);
  const categoria=item.dados.categoria??({Arma:"Ofensivo",Veste:"Defensivo"}[item.dados.tipo.texto]??"Utilitário");
  const texto=especial?"Defeito no primeiro uso e perda da relíquia.":valor+" em 1d100 · "+chance+"% · "+(falhou?"Falha":"Sem falha");
  await ChatMessage.create({whisper:mestres,speaker:{alias:"Mestre"},content:`<div class="sw-cartao"><h4>${esc(item.nome)}</h4><p>${texto}</p></div>`});
  if(!falhou) return;
  const sd=await import(sdUrl("reliquias.js"));
  const defeito=await sd.rolarDefeito(categoria.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,""));
  if(especial || defeito.valor===10) estado.inutilizada=true;
  if(defeito.valor===8) estado.aumento=(estado.aumento??0)+10;
  await msg.setFlag(mod,chave,{...estado});
}
