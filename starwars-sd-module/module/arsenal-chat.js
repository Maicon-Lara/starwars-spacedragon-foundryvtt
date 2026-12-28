import catalogo from "./arsenal-catalogo.js";
import { chave, regras } from "./arsenal-regras.js";
import { sdUrl } from "./sd-url.js";

const modulo = "starwars-sd";
const porNome = new Map(catalogo.map(([id,nome])=>[chave(nome),id]));
const vmas = "arma-a-laser-paralisadora-vmas-33";
const paralisia = regras[vmas].efeito.nome;
const ocupados = new Set();

export function janela(disparos,agora) {
  return [...disparos.filter(t=>t<=agora && agora-t<3600),agora];
}
function botao(host,titulo,fn) {
  const b = document.createElement("button");
  b.type="button";
  b.textContent=titulo;
  b.addEventListener("click",async ev=>{
    ev.stopPropagation();
    ev.preventDefault();
    b.disabled=true;
    try { await fn(); }
    catch(e) { console.error("Arsenal Galáctico",e); ui.notifications.error("Falha ao resolver a ação do Arsenal."); }
    finally { b.disabled=false; }
  });
  host.append(b);
}
async function rolar(formula,flavor,speaker) {
  const r=await new Roll(formula).evaluate();
  await r.toMessage({flavor,speaker});
  return r.total;
}
const dados = msg => msg.flags?.spacedragon?.automacao;
const gosma="pistola-propulsora-de-gosma-mutadora-degenerativa-xh-8";
export function sequencia(anterior,alvo) {
  if (!alvo) return {alvo:null,n:0};
  const n=anterior?.alvo===alvo && anterior.n<3 ? anterior.n+1 : 1;
  return {alvo,n};
}
async function disparo(msg,opcoes,usuario) {
  if (usuario!==game.user.id) return;
  const d=dados(msg);
  const id=porNome.get(chave(d?.nomeItem));
  if (!id) return;
  const s=msg.speaker;
  if (id===gosma) {
    const ator=ChatMessage.getSpeakerActor(s);
    if (!ator?.isOwner) return;
    const estado=sequencia(ator.getFlag(modulo,"gosma"),d.alvos[0]?.uuid);
    await ator.setFlag(modulo,"gosma",estado);
    if (estado.n) await msg.setFlag(modulo,"acertosGosma",estado.n);
  }
  if (id===vmas) {
    const ator=ChatMessage.getSpeakerActor(s);
    if (!ator?.isOwner) return;
    const armas=ator.items.filter(i=>i.type==="weapon" && chave(i.name)===chave(d.nomeItem));
    if (armas.length!==1) return ui.notifications.warn("Identifique a VMAS pelo nome original e controle os disparos manualmente se houver cópias.");
    const arma=armas[0];
    const tempos=janela(arma.getFlag(modulo,"tiros")??[],game.time.worldTime);
    await arma.setFlag(modulo,"tiros",tempos.slice(-2));
    if (tempos.length>2) {
      await rolar("1d6","Sobrecarga VMAS-33 · 1 a 3 explode. O Mestre define o dano.",s);
    } else ui.notifications.info("VMAS-33 · "+tempos.length+"/2 disparos na última hora do mundo.");
  }
  if (id==="arma-de-raios-dos-fuzileiros-coloniais") {
    const nivel=msg.content.match(/Fuzileiros \+([345]) ·/)?.[1];
    const chance=({3:35,4:55,5:75})[nivel];
    if (chance && await rolar("1d100","Sobrecarga · "+chance+"%",s)<=chance)
      await rolar("1d8","Explosão · atirador e área adjacente",s);
  }
  if (id==="canhao-supersonico-bb16" && d.alvos.length) await rolar("1d4","Deslocamento em metros",s);
  if (id==="canhao-portatil-g-lam" && msg.rolls[0]?.dice[0]?.total<=3)
    ui.notifications.warn("G-Lam · consulte a T7-5 por falha crítica.");
}

export async function aplicarExtra(ator,id,nome,rodadas,valor,api) {
  if (!ator?.isOwner || !api?.get || !api?.set) return false;
  const atuais=api.get(ator)??[];
  if (atuais.some(e=>e.id===id) || (ator.getFlag(modulo,"aplicados")??[]).includes(id)) return false;
  const novo={id,name:nome,origin:"Arsenal Galáctico",icon:"icons/svg/net.svg",enabled:true,
    duration:{type:"rounds",value:rodadas,remaining:rodadas},deleteOnExpire:true,
    modifiers:[{key:"movement.normal",mode:"override",value:String(valor)}]};
  await api.set(ator,[...atuais,novo]);
  await ator.setFlag(modulo,"aplicados",[...(ator.getFlag(modulo,"aplicados")??[]),id].slice(-60));
  return true;
}

function cartao(msg,html) {
  const d=dados(msg);
  const id=porNome.get(chave(d?.nomeItem));
  if (!id) return;
  const root=html.querySelector?html:html[0];
  const host=root?.querySelector(".sd-automacao");
  if (!host || host.querySelector(".sw-arsenal")) return;
  const box=document.createElement("div");
  box.className="sw-arsenal";
  host.append(box);
  const r=regras[id];
  if (r.nota && !host.textContent.includes(r.nota) && !r.modos) {
    const nota=document.createElement("p");
    nota.textContent=r.nota;
    box.append(nota);
  }
  if (id===gosma && d.alvos.length) {
    const n=msg.getFlag(modulo,"acertosGosma");
    const p=document.createElement("p");
    p.textContent=(n?("Acertos seguidos "+n+"/3. "):"")+
      (n===3?"Resolva a mutação degenerativa. ":"")+"A gosma ignora RD da armadura. Confira o desconto do motor.";
    box.append(p);
  }
  if (d.efeito || d.dreno) {
    const p=document.createElement("p");
    p.textContent=(d.efeito?.nome??"Dreno de CON")+(d.segundos?" · "+Math.ceil(d.segundos/10)+" rodadas":"")+
      (game.od2Qdv?.effects?.set?"":" · sem QdV, registre manualmente");
    box.append(p);
  }
  if (!game.user.isGM && !msg.isAuthor) return;
  const extra=(nome,formula)=>botao(box,nome,()=>rolar(formula,nome,msg.speaker));
  if (id==="grillo") extra("Explosão se quebrada · por rodada","3d12");
  if (id==="buster-rigeliano" && msg.content.includes("Amplificação vital")) extra("PV gastos e dano adicional","1d8+3");
  if (id==="tezlan-gun") extra("Descarga se destruída","8d6");
  if (id==="disruptor-emocional") extra("Perda de PV após resistir no limiar","1d4");
  if (id==="transmutador-de-estados-fisicos-da-materia") extra("Autonomia consumida em horas","1d4");
  if (id==="contensor-nebratico-zulkavoriano") extra("Limiar de asfixia em turnos","1d6+10");
  if (id==="disruptor-psiquico-esp4") extra("Exposição do portador em dias","1d4");
  for (const [i,alvo] of d.alvos.entries()) {
    const peanut=id==="peanut-repeater";
    const tezlan=id==="tezlan-gun" && alvo.critico && msg.rolls[0]?.dice[0]?.total===20 && msg.content.includes("Construto · dano dobrado");
    if (!peanut && !tezlan) continue;
    const nome=peanut?"Peanut · movimento 1":"Tezlan · imóvel";
    botao(box,nome+" · "+alvo.nome,async()=>{
      const doc=await globalThis.fromUuid(alvo.uuid);
      const ator=doc?.actor??doc;
      const api=game.od2Qdv?.effects;
      if (!ator?.isOwner || !api?.get || !api?.set) return ui.notifications.warn("Exige QdV e permissão sobre o alvo.");
      const key="arsenal"+msg.id+i;
      if (ocupados.has(key)) return;
      ocupados.add(key);
      try {
        if ((ator.getFlag(modulo,"aplicados")??[]).includes(key)) return ui.notifications.info("Efeito já aplicado.");
        const n=peanut?await rolar("1d6","Duração em rodadas",msg.speaker):1;
        const ok=await aplicarExtra(ator,key,nome,n,peanut?1:0,api);
        ui.notifications.info(ok?"Efeito aplicado.":"Efeito já aplicado.");
      } finally { ocupados.delete(key); }
    });
  }
}

async function resistir(ator,api,qual) {
  const combate=game.combat;
  const turno=combate?.started ? combate.id+"-"+combate.round : null;
  if (turno && combate.combatant?.actor?.uuid!==ator.uuid) return ui.notifications.warn("A JP só é permitida no turno do alvo.");
  const efeitos=api.get(ator).filter(e=>e.enabled!==false && e.name===paralisia);
  if (!efeitos.length || ocupados.has(ator.uuid)) return;
  if (turno && ator.getFlag(modulo,"jpVMAS")===turno) return ui.notifications.warn("JP já realizada nesta rodada.");
  ocupados.add(ator.uuid);
  try {
    let passou;
    if (ator.type==="monster") {
      const alvo=Number(ator.system.jp);
      if (!alvo) return ui.notifications.warn("Confira a JP da criatura.");
      passou=await rolar("1d20","Resistir à paralisia · JP "+alvo,ChatMessage.getSpeaker({actor:ator}))>=alvo;
    } else {
      const jp=await import(sdUrl("jp.js"));
      passou=(await jp.rolarJP(ator,qual,0))?.passou;
    }
    if (passou==null) return;
    if (turno) await ator.setFlag(modulo,"jpVMAS",turno);
    if (passou) await api.set(ator,api.get(ator).filter(e=>!efeitos.some(f=>f.id===e.id)));
  } finally { ocupados.delete(ator.uuid); }
}
function ficha(app,el) {
  const ator=app.actor??app.document;
  const api=game.od2Qdv?.effects;
  const root=el.querySelector?el:el[0];
  const host=root?.querySelector(".window-content")??root;
  if (!host || !ator?.isOwner || !api?.get || !api?.set) return;
  host.querySelector(".sw-resistir-vmas")?.remove();
  if (!(api.get(ator)??[]).some(e=>e.enabled!==false && e.name===paralisia)) return;
  const box=document.createElement("div");
  box.className="sw-resistir-vmas";
  box.style.cssText="flex:0 0 auto;display:flex;gap:4px";
  const tipos=ator.type==="monster"?[["JP","jp"]]:[["JPF","jpc"],["JPR","jpd"],["JPM","jps"]];
  for (const [nome,qual] of tipos) botao(box,"VMAS · "+nome,()=>resistir(ator,api,qual));
  host.prepend(box);
}
export function ligarArsenal() {
  Hooks.on("createChatMessage",(...args)=>disparo(...args).catch(e=>console.error("Arsenal Galáctico",e)));
  Hooks.on("renderChatMessageHTML",cartao);
  Hooks.on("renderActorSheet",ficha);
  Hooks.on("renderActorSheetV2",ficha);
}

