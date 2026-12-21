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

export function chassi(d) {
  const serie=d.nome.split("-")[0];
  return {type:"race",name:"Droide "+serie,flags:{[id]:{chassi:true}},
    system:{movement:parseInt(d.mov,10),description:"Chassi astromecânico "+serie+". Comunicação em binário."}};
}
export function fichaNova(d) {
  return {name:d.nome,type:"retainer",prototypeToken:{actorLink:true},items:[chassi(d)],
    system:{...atributos,profession:d.origem,ac_extra:d.cp-10,hp:{value:d.pv,max:d.pv}},
    flags:{[id]:{astro:d,fichaAstro:1}}};
}
async function criar() {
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
  if(!actor.isOwner || actor.pack || actor.getFlag(id,"fichaAstro") || pendentes.has(actor.uuid)) return;
  pendentes.add(actor.uuid);
  try {
    if(!actor.items.some(item=>item.type==="race")) {
      await actor.createEmbeddedDocuments("Item",[chassi(d)]);
    }
    await actor.update(preenchimento(actor,d));
  } finally { pendentes.delete(actor.uuid); }
}

function texto(pai,tag,valor,classe=""){
  const el=pai.ownerDocument.createElement(tag);
  el.textContent=valor;
  if(classe) el.className=classe;
  pai.append(el);
  return el;
}
function acao(pai,ator,nome,formula,limite=null){
  const b=texto(pai,"button",nome,"sw-droid-roll");
  b.type="button";
  b.disabled=!ator.isOwner;
  b.onclick=async ev=>{
    ev.stopPropagation();
    const roll=await new Roll(formula).evaluate();
    const ok=limite==null?null:formula==="1d20"?roll.total>=limite:roll.total<=limite;
    const flavor=nome+(ok===null?"":ok?" — Sucesso":" — Falha");
    await roll.toMessage({speaker:ChatMessage.getSpeaker({actor:ator}),flavor});
  };
}
function montarAba(aba,ator,d){
  aba.replaceChildren();
  const painel=texto(aba,"div","","sw-droid-body");
  texto(painel,"strong",d.traco,"sw-droid-title");
  texto(painel,"p",d.memoria);
  const grade=texto(painel,"div","","sw-droid-grid");
  function programa(nome,n){
    const chance=Math.min(95,n);
    acao(grade,ator,nome+" · "+chance+"%","1d100",chance);
  }
  nomes.forEach((nome,i)=>programa(nome,d.programas[i]+(i===5 && d.modulos.includes("Sensores aprimorados")?10:0)));
  if(d.modulos.includes("Decodificador imperial")) programa("Segurança imperial",d.programas[3]+10);
  let usados=0;
  const titulo=texto(painel,"strong","","sw-droid-title");
  for (const nome of d.modulos){
    const row=dados[2].find(r=>r[2]===nome);
    usados+=Number(row?.[3]??0);
    const linha=texto(painel,"p","");
    texto(linha,"b",nome+" · "+(row?.[3]??"?")+" ");
    linha.append(row?.[4]??"");
  }
  titulo.textContent="Módulos · "+usados+"/"+d.slots+" espaços";
}

const abertas=new globalThis.WeakSet();
export function ficha(app,html){
  const actor=app.actor??app.document;
  if(actor?.type!=="retainer") return;
  const d=actor.getFlag(id,"astro");
  if(!d) return;
  const raiz=html?.querySelector?html:html?.[0];
  const corpo=raiz?.querySelector(".sheet-container");
  if(!corpo || corpo.classList.contains("sw-droide")) return;
  const link=corpo.querySelector('nav.tabs [data-tab="heroic_action"]');
  const aba=corpo.querySelector('section.section .tab[data-tab="heroic_action"]');
  if(!link || !aba) return;
  corpo.classList.add("sw-droide");
  if(!actor.getFlag(id,"fichaAstro") && actor.isOwner && !actor.pack){
    migrar(actor,d).catch(e=>{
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
  const ataques=corpo.querySelector("section.section .tab[data-tab=attacks]");
  if(ataques){
    const nativos=texto(ataques,"div","","sw-droid-grid sw-droid-attacks");
    ataques.prepend(nativos);
    acao(nativos,actor,"Descarga · ataque +1","1d20+1");
    acao(nativos,actor,"Dano · 1d4","1d4");
    if(d.modulos.includes("Serra circular")){
      acao(nativos,actor,"Serra · ataque +1","1d20+1");
      acao(nativos,actor,"Dano · 1d6","1d6");
    }
  }
  if(!abertas.has(app)){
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
  Hooks.on("renderOD2RetainerSheet",ficha);
  Hooks.on("renderActorSheet",ficha);
  Hooks.on("renderActorSheetV2",ficha);
}
