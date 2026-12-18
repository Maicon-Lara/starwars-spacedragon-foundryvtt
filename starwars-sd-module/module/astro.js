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
async function criar() {
  if (!game.user.isGM) return;
  const d = gerar();
  const actor = await Actor.create({name:d.nome,type:"retainer",prototypeToken:{actorLink:true},
    system:{hp:{value:d.pv,max:d.pv}},flags:{[id]:{astro:d}}});
  if (actor) actor.sheet.render(true);
}
function painel(actor,d) {
  const div = document.createElement("details");
  div.className = "sw-astro";
  div.style.cssText = "flex:0 0 auto;max-height:280px;overflow:auto;padding:5px";
  const linha = (texto,tag="div")=>{
    const el = document.createElement(tag);
    el.textContent = texto;
    div.append(el);
    return el;
  };
  linha("⚙ Astromecânico · "+d.origem,"summary").style.cursor = "pointer";
  linha("CP "+d.cp+" · JP 15 · DV "+d.dv+" · Movimento "+d.mov+" · Moral 90%");
  linha("FOR 8 · DES 12 · CON 14 · INT 12 · CIE 16 · COM 6 · Descarga +1 (1d4)");
  linha(d.traco+" — "+d.memoria);
  const grade = linha("");
  grade.style.cssText="display:grid;grid-template-columns:1fr 1fr;gap:3px";
  function teste(nome,chance) {
    const btn = document.createElement("button");
    btn.type="button";
    btn.textContent=nome+" "+chance+"%";
    btn.disabled=!actor.isOwner;
    btn.onclick=async()=>{
      const roll = await new Roll("1d100").evaluate();
      await roll.toMessage({speaker:ChatMessage.getSpeaker({actor}),
        flavor:nome+" ("+chance+"%) — "+(roll.total<=chance?"Sucesso":"Falha")});
    };
    grade.append(btn);
  }
  nomes.forEach((nome,i)=>teste(nome,Math.min(95,d.programas[i]+
    (i===5 && d.modulos.includes("Sensores aprimorados")?10:0))));
  if (d.modulos.includes("Decodificador imperial")) teste("Segurança imperial",d.programas[3]+10);
  for (const nome of d.modulos) {
    const [,,,custo,efeito] = dados[2].find(row=>row[2]===nome);
    linha(nome+" ("+custo+") — "+efeito);
  }
  return div;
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
  function ficha(app,html) {
    const actor = app.actor ?? app.document;
    if (actor?.type!=="retainer") return;
    const d = actor.getFlag(id,"astro");
    if (!d) return;
    const root = html instanceof HTMLElement ? html : html[0];
    const host = root?.querySelector(".window-content") ?? root;
    if (!host) return;
    host.querySelector(".sw-astro")?.remove();
    host.prepend(painel(actor,d));
  }
  Hooks.on("renderActorSheet",ficha);
  Hooks.on("renderActorSheetV2",ficha);
}
