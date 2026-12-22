import dados from "./astro-dados.js";

const id = "starwars-sd";
const nomes = ["Mecânica","Astrografia","Computação","Segurança","Pilotagem","Diagnóstico"];
function percentual() { return Math.floor(CONFIG.Dice.randomUniform()*100)+1; }
export function gerar(fonte = percentual) {
  const d100 = fonte;
  function sortear(tabela, filtro = () => true) {
    const opcoes = dados[tabela].filter(filtro);
    const total = opcoes.reduce((n,[a,b])=>n+b-a+1,0);
    let dado;
    do { dado = d100(); } while (dado > total);
    return opcoes.find(([a,b]) => (dado -= b-a+1) <= 0).slice(2);
  }
  const [serie,cp,dv,pv,mov,slots] = sortear(0);
  const [origem,...chances] = sortear(1);
  const modulos = [];
  let livre = Number(slots);
  while (livre) {
    const [nome,custo] = sortear(2,([,,nome,custo])=> !modulos.includes(nome) && Number(custo)<=livre);
    livre -= Number(custo);
    modulos.push(nome);
  }
  const r = d100();
  const [traco,memoria] = sortearComResultado(r);
  return {nome:serie+"-K"+r%10,cp:Number(cp)+(modulos.includes("Blindagem reforçada")?2:0),
    dv,pv:Number(pv),mov,slots,origem,programas:chances.map(x=>parseInt(x,10)),modulos,traco,memoria};
}
function sortearComResultado(r) {
  return dados[3].find(([a,b])=>a<=r && r<=b).slice(2);
}
const atributos={forca:8,destreza:12,constituicao:14,sabedoria:12,inteligencia:16,carisma:6};

const blindagem="Blindagem reforçada";
const info=nome=>dados[2].find(r=>r[2]===nome);
const chave=item=>item.flags?.[id]?.modulo;
function peca(nome){
  const [,,,custo,efeito]=info(nome);
  return {name:nome,type:"misc",system:{quantity:1,description:"Módulo de astromecânico · "+custo+" espaço(s). "+efeito},
    flags:{[id]:{modulo:nome,instalado:true}}};
}
export function estado(actor){
  const parceiro=actor.type==="retainer" && actor.getFlag(id,"astro");
  const serie=actor.type==="character" && actor.items.find(i=>i.type==="race")?.flags?.[id]?.serie;
  const modelo=dados[0].find(r=>r[2]===serie);
  if(!parceiro && !modelo) return;
  const origem=dados[1].find(r=>r[2]===actor.getFlag(id,"oficina"))??dados[1][0];
  const base=parceiro||{slots:modelo[7],origem:origem[2],programas:origem.slice(3).map(n=>parseInt(n,10))};
  const modulos=[],ativos=new Set();
  let usados=0;
  for(const item of actor.items){
    const nome=chave(item),custo=Number(info(nome)?.[3]);
    if(!custo || !item.flags[id].instalado || item.system?.quantity===0 || modulos.includes(nome) || usados+custo>Number(base.slots)) continue;
    usados+=custo;
    modulos.push(nome);
    ativos.add(item);
  }
  return {...base,usados,modulos,ativos};
}
export function revisarBlindagem(actor){
  if(actor.type!=="retainer" || actor.getFlag(id,"baseConferida")) return false;
  const legado=actor.getFlag(id,"astro");
  if(!legado?.modulos.includes(blindagem)) return false;
  const valor=Number((actor._source?.system??actor.system).ac_extra);
  const bonus=actor.getFlag(id,"inventarioAstro")?Number(actor.getFlag(id,"bonusChassi")??0):2;
  if(!actor.getFlag(id,"fichaAstro") && valor===0) return false;
  return valor!==Number(legado.cp)-12+bonus;
}
export async function definirBase(actor,base){
  if(!actor.isOwner || !revisarBlindagem(actor) || !Number.isFinite(base)) return;
  const bonus=estado(actor).modulos.includes(blindagem)?2:0;
  await actor.update({"system.ac_extra":base+bonus,["flags."+id+".bonusChassi"]:bonus,
    ["flags."+id+".baseConferida"]:true});
}
export async function sincronizarCP(actor){
  const d=estado(actor);
  if(!actor.isOwner || actor.pack || (actor.type==="retainer" && !actor.getFlag(id,"inventarioAstro"))) return;
  if(revisarBlindagem(actor)) return;
  const anterior=actor.getFlag(id,"bonusChassi")||0;
  const atual=d?.modulos.includes(blindagem)?2:0;
  if(atual===anterior) return;
  const base=(actor._source?.system??actor.system).ac_extra??0;
  await actor.update({"system.ac_extra":Number(base)+atual-anterior,...(actor.type==="retainer"?{["flags."+id+".baseConferida"]:true}:{}),["flags."+id+".bonusChassi"]:atual});
}
function equipamentos(aba,actor,d){
  const painel=texto(aba,"div","","sw-droid-body");
  aba.prepend(painel);
  const pendente=revisarBlindagem(actor);
  if(pendente && actor.isOwner && actor.getFlag(id,"inventarioAstro")){
    const extra=Number((actor._source?.system??actor.system).ac_extra);
    texto(painel,"p","Proteção extra antiga "+extra+". Escolha o valor sem blindagem. A peça instalada soma 2 à base escolhida.");
    for(const base of [extra,extra-2]){
      const botao=texto(painel,"button","Base "+base+" · com blindagem "+(base+2));
      botao.type="button";
      botao.onclick=()=>definirBase(actor,base);
    }
  }
  texto(painel,"strong","Módulos instalados · "+d.usados+"/"+d.slots+" espaços","sw-droid-title");
  for(const item of actor.items){
    const nome=chave(item),row=info(nome);
    if(!row) continue;
    const linha=texto(painel,"div","","sw-oficina");
    const ativo=d.ativos.has(item);
    const custo=Number(row[3]);
    const marcado=item.flags[id].instalado;
    const aviso=d.modulos.includes(nome)?"Peça repetida":d.usados+custo>Number(d.slots)?"Sem espaço":item.system.quantity===0?"Sem estoque":"";
    texto(linha,"span",item.name+" · "+custo+(ativo?" · Instalado":aviso?" · "+aviso:" · Reserva"));
    linha.title=row[4];
    const btn=texto(linha,"button",marcado?"Retirar":"Instalar");
    btn.type="button";
    btn.disabled=!actor.isOwner || (pendente && nome===blindagem) || (!marcado && !!aviso);
    btn.onclick=async ev=>{
      ev.stopPropagation();
      btn.disabled=true;
      await item.update({["flags."+id+".instalado"]:!marcado});
    };
  }
  texto(painel,"small","Arraste peças do compêndio Equipamentos › Módulos de astromecânico.");
  if(actor.type==="character"){
    const bloco=texto(painel,"details","");
    texto(bloco,"summary","Programas · "+d.origem);
    const sel=texto(bloco,"select","");
    sel.setAttribute("aria-label","Oficina de origem");
    for(const [,,nome] of dados[1]) texto(sel,"option",nome).selected=nome===d.origem;
    sel.disabled=!actor.isOwner;
    sel.onchange=()=>actor.setFlag(id,"oficina",sel.value);
    programas(bloco,actor,d);
  }
}

export function chassi(d) {
  const serie=d.nome.split("-")[0];
  return {type:"race",name:"Droide "+serie,flags:{[id]:{chassi:true}},
    system:{movement:parseInt(d.mov,10),description:"Chassi astromecânico "+serie+". Comunicação em binário."}};
}
export function fichaNova(d) {
  return {name:d.nome,type:"retainer",prototypeToken:{actorLink:true},items:[chassi(d),...d.modulos.map(peca)],
    system:{...atributos,profession:d.origem,ac_extra:d.cp-10,hp:{value:d.pv,max:d.pv}},
    flags:{[id]:{astro:d,fichaAstro:1,inventarioAstro:true,baseConferida:true,bonusChassi:d.modulos.includes(blindagem)?2:0}}};
}
export async function criar() {
  if (!game.user.isGM) return;
  const actor = await Actor.create(fichaNova(gerar()));
  if (actor) actor.sheet.render(true);
}

// Só preenche valores que o gerador antigo deixava no padrão do OD2.
// Atributos derivados podem incluir efeitos temporários. Leia a fonte.
export function preenchimento(actor,d) {
  const s=actor._source?.system??actor.system;
  const mudancas={["flags."+id+".fichaAstro"]:1};
  for (const [key,valor] of Object.entries(atributos)) {
    if (!Number(s[key])) mudancas["system."+key]=valor;
  }
  if (!Number(s.ac_extra)) mudancas["system.ac_extra"]=d.cp-10;
  if (!s.profession?.trim()) mudancas["system.profession"]=d.origem;
  return mudancas;
}
const pendentes=new Set();
export async function migrar(actor,d) {
  if(!actor.isOwner || actor.pack || actor.getFlag(id,"inventarioAstro") || pendentes.has(actor.uuid)) return;
  pendentes.add(actor.uuid);
  try {
    if(!actor.items.some(item=>item.type==="race")) {
      await actor.createEmbeddedDocuments("Item",[chassi(d)]);
    }
    const faltam=d.modulos.filter(nome=>info(nome) && !actor.items.some(i=>chave(i)===nome));
    if(faltam.length) await actor.createEmbeddedDocuments("Item",faltam.map(peca));
    const campos=actor.getFlag(id,"fichaAstro")?{}:preenchimento(actor,d);
    await actor.update({...campos,["flags."+id+".baseConferida"]:!revisarBlindagem(actor),["flags."+id+".inventarioAstro"]:true,
      ["flags."+id+".bonusChassi"]:d.modulos.includes(blindagem)?2:0});
  } finally { pendentes.delete(actor.uuid); }
}

function texto(pai,tag,valor,classe=""){
  const el=pai.ownerDocument.createElement(tag);
  el.textContent=valor;
  if(classe) el.className=classe;
  pai.append(el);
  return el;
}
function acao(pai,ator,nome,formula,limite=null,rotulo=nome,danoIntegrado=false){
  const b=texto(pai,"button",rotulo,"sw-droid-roll");
  b.title=nome;
  b.type="button";
  b.disabled=!ator.isOwner;
  b.onclick=async ev=>{
    ev.stopPropagation();
    const roll=await new Roll(formula).evaluate();
    const ok=limite==null?null:formula==="1d20"?roll.total>=limite:roll.total<=limite;
    const flavor=nome+(ok===null?"":ok?" — Sucesso":" — Falha");
    const mensagem={speaker:ChatMessage.getSpeaker({actor:ator}),flavor};
    if(danoIntegrado) mensagem.flags={spacedragon:{rolagem:"danoIntegrado"}};
    await roll.toMessage(mensagem);
  };
}
function montarAba(aba,ator,d){
  aba.replaceChildren();
  const painel=texto(aba,"div","","sw-droid-body");
  texto(painel,"strong",d.traco,"sw-droid-title");
  texto(painel,"p",d.memoria);
  programas(painel,ator,d);
}
function programas(painel,ator,d){
  const grade=texto(painel,"div","","sw-droid-grid");
  function programa(nome,n){
    const chance=Math.min(95,n);
    acao(grade,ator,nome+" · "+chance+"%","1d100",chance);
  }
  nomes.forEach((nome,i)=>programa(nome,d.programas[i]+(i===5 && d.modulos.includes("Sensores aprimorados")?10:0)));
  if(d.modulos.includes("Decodificador imperial")) programa("Segurança imperial",d.programas[3]+10);
}

export function armasIntegradas(d){
  const armas=[{nome:"Descarga elétrica",dano:"1d4",tipo:"Elétrico"}];
  if(d.modulos.includes("Serra circular")) armas.push({nome:"Serra circular",dano:"1d6",tipo:"Corte"});
  return armas;
}
export function listarArmas(aba,actor,d){
  const lista=aba.querySelector(".attack ol.item-list");
  for(const linha of aba.querySelectorAll(".sw-arma-integrada")) linha.remove();
  for(const {nome,dano,tipo} of armasIntegradas(d)){
    const linha=texto(lista??aba,lista?"li":"div","","sw-arma-integrada");
    if(lista) texto(linha,"div","⚙","weapon-type");
    texto(linha,"div",nome,"weapon-name");
    texto(linha,"div","Contato","weapon-range");
    const ataque=texto(linha,"div","","weapon-bac");
    acao(ataque,actor,nome+" · ataque +1","1d20+1",null,"+1");
    if(lista) texto(linha,"div","–","weapon-bad");
    const poder=texto(linha,"div","","weapon-damage");
    acao(poder,actor,nome+" · dano "+dano,dano,null,dano,true);
    if(lista) texto(linha,"div","","damage-type");
    texto(linha,"div",tipo,"weapon-description");
  }
}

const abertas=new globalThis.WeakSet();
export function ficha(app,html){
  const actor=app.actor??app.document;
  if(!["retainer","character"].includes(actor?.type)) return;
  const d=estado(actor);
  if(!d) return;
  const raiz=html?.querySelector?html:html?.[0];
  const corpo=raiz?.querySelector(".sheet-container");
  if(!corpo || corpo.classList.contains("sw-droide")) return;
  const inventario=corpo.querySelector('.tab[data-tab="equipment"]');
  if(inventario) equipamentos(inventario,actor,d);
  corpo.classList.add("sw-droide");
  const link=corpo.querySelector('nav.tabs [data-tab="heroic_action"]');
  const aba=corpo.querySelector('section.section .tab[data-tab="heroic_action"]');
  if(actor.type==="retainer" && link && aba){
    if(!actor.getFlag(id,"inventarioAstro") && actor.isOwner && !actor.pack){
      migrar(actor,actor.getFlag(id,"astro")).catch(e=>{
        console.error("Star Wars SD | ficha de astromecânico",e);
        ui.notifications.error("Não foi possível completar os campos do droide. Reabra a ficha para tentar novamente.");
      });
    }
    link.textContent="Astromecânico";
    link.title="Programação, personalidade e módulos";
    montarAba(aba,actor,d);
    const trocar=(sel,valor)=>{
      const e=corpo.querySelector(sel);
      if(e) e.textContent=valor;
    };
    trocar(".profession label","Oficina de origem");
    trocar(".race label","Chassi");
    trocar(".ca > label","CP | Proteção");
    trocar(".ca-total label","CP");
    trocar(".ca-values .ca-value:last-child label","Carcaça");
    for(const [campo,sigla,nome] of [["inteligencia","CIE","Ciência"],["sabedoria","INT","Intelecto"],["carisma","COM","Comunicação"]]){
      const a=corpo.querySelector('[data-stat="'+campo+'"]');
      if(!a) continue;
      a.title=nome;
      a.dataset.statLabel=nome;
      const icone=a.querySelector("i");
      a.replaceChildren();
      if(icone) a.append(icone);
      a.append(sigla);
      trocar(".stat:has([data-stat="+campo+"]) .stat-mod label","M. "+sigla);
    }
    const jp=corpo.querySelector(".sidebar .jp");
    if(jp){
      jp.replaceChildren();
      jp.classList.add("sw-droid-jp");
      acao(jp,actor,"JP 15","1d20",15);
      acao(jp,actor,"Moral 90%","1d100",90);
    }
    const resumo=corpo.querySelector(".become-adventurer");
    if(resumo){
      resumo.replaceChildren();
      texto(resumo,"b","Astromecânico");
      texto(resumo,"span","DV "+d.dv+" · Binário");
    }
    const ba=corpo.querySelector(".overview .ba");
    if(ba){
      ba.replaceChildren();
      texto(ba,"label","Ataques integrados","font-bold");
      texto(ba,"div","Descarga +1 · 1d4");
      if(d.modulos.includes("Serra circular")) texto(ba,"div","Serra +1 · 1d6");
    }
  }
  const ataques=corpo.querySelector(".tab[data-tab=attacks]");
  if(ataques) listarArmas(ataques,actor,d);
  if(actor.type==="retainer" && !abertas.has(app)){
    abertas.add(app);
    app._tabs?.[0]?.activate("heroic_action",{triggerCallback:false});
  }
}
export function registrarAstro() {
  Hooks.on("renderActorDirectory",(_,html)=>{
    const root = html instanceof HTMLElement ? html : html[0];
    const header = root?.querySelector(".directory-header,header");
    if (!game.user.isGM || !header || header.querySelector(".sw-gerar")) return;
    const btn = document.createElement("button");
    btn.type="button";
    btn.className="sw-gerar";
    btn.textContent="Gerar astromecânico";
    btn.onclick=criar;
    header.append(btn);
  });
  Hooks.on("renderOD2CharacterSheet",ficha);
  Hooks.on("preCreateItem",item=>{
    if(chave(item) && item.flags[id].instalado && item.parent && game.actors.has(item.parent.id) &&
       (item.parent.type==="character" || item.parent.getFlag?.(id,"inventarioAstro")) )
      item.updateSource({["flags."+id+".instalado"]:false});
  });
  for(const hook of ["updateItem","deleteItem","createItem"]){
    Hooks.on(hook,(item,...args)=>{
      if(args.at(-1)!==game.user.id || !item.parent || (!chave(item) && item.type!=="race")) return;
      sincronizarCP(item.parent).catch(console.error);
    });
  }
  Hooks.on("renderOD2RetainerSheet",ficha);
  Hooks.on("renderActorSheet",ficha);
  Hooks.on("renderActorSheetV2",ficha);
}
