import { regras } from "../starwars-sd-module/module/arsenal-regras.js";
﻿import fs from "node:fs";
import { folderDoc } from "./lib.mjs";

function carregar(n, tipo) {
  const url = new URL("./data/arsenal/"+n+"-arsenal-galactico-"+tipo+".json", import.meta.url);
  return JSON.parse(fs.readFileSync(url,"utf8")
    .replaceAll("Compendium.world.arsenal-galactico-armas.", "Compendium.starwars-sd.starwars-sd-equipamentos.")
    .replaceAll("Compendium.world.arsenal-galactico-tabelas.", "Compendium.starwars-sd.starwars-sd-tabelas.")
    .replaceAll("Compendium.world.arsenal-galactico-guia.", "Compendium.starwars-sd.starwars-sd-journal."));
}
const armas = carregar(1,"armas");
// O dado do Arsenal traz o `ranged.svg` do sistema, que é um arco. Arma de fogo
// usa o ícone do Space Dragon e arremesso o `throw.svg`; arco, besta,
// zarabatana e funda ficam com o arco (a mesma regra de lib.mjs, 1.60.9).
for (const a of armas.items) {
  if (a.img !== "systems/olddragon2e/assets/icons/ranged.svg") continue;
  const nome = String(a.name).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  if (a.system?.type === "throwing") a.img = "systems/olddragon2e/assets/icons/throw.svg";
  else if (a.system?.type === "ranged" && !/\b(arco|besta|zarabatana|funda)\b/.test(nome)) a.img = "modules/spacedragon/icons/arma-de-fogo.svg";
}
const catalogo=armas.items.map(a=>[a.system.odo_id,a.name,a.system.damage]);
fs.writeFileSync(new URL("../starwars-sd-module/module/arsenal-catalogo.js",import.meta.url),
  "// Gerado por tools/arsenal.mjs\nexport default "+JSON.stringify(catalogo,null,2)+";\n");
// O QDV usa a fórmula da munição no lugar da arma. Cada fórmula distinta
// precisa de uma opção própria. Modos sem dano deixam a fórmula vazia.
const capacidades = {
  "ares-predator-sd-47":100, "m-1600":100, "m9-autobot":50, faizer:80,
  "contensor-nebratico-zulkavoriano":5, "pistola-d-agua":3,
};
export const municoesArsenal=[];
for(const arma of armas.items){
  if(arma.system.type!=="ranged") continue;
  const id=arma.system.odo_id;
  const regra=regras[id]??{};
  const perfis=new Map();
  for(const modo of regra.modos??[{}]){
    if(modo.ataque==="bac" || modo.semAlvo) continue;
    const dano=("dano" in modo ? modo.dano : regra.dano??arma.system.damage) || "";
    if(!perfis.has(dano)) perfis.set(dano,[]);
    if(modo.rotulo) perfis.get(dano).push(modo.rotulo);
  }
  const capacidade=capacidades[id];
  const especial=perfis.size>1;
  for(const [damage,modos] of perfis){
    const rotulo=modos.length===1 ? modos[0] : damage||"Sem dano";
    const nome="Munição · "+arma.name+(especial?" · "+rotulo:"");
    const desc=[
      "Para "+arma.name+".",
      modos.length?"Modo de uso — "+modos.join(" / ")+".":"",
      damage?"Dano "+damage+".":"Sem dano direto. Resolva os efeitos pela regra da arma.",
      capacidade?"Capacidade indicada de "+capacidade+" disparos.":"Ajuste a quantidade aos disparos disponíveis.",
      especial?"Equipe os perfis que for usar: eles dividem o mesmo saldo e o QDV pergunta o modo no disparo.":"",
      "Equipe para disparar pelo QDV. As condições, custos especiais e jogadas de proteção seguem a descrição da arma."
    ].filter(Boolean).join(" ");
    municoesArsenal.push({nome,desc,damage,ammunition:true,quantity:capacidade??1,
      img:"icons/svg/lightning.svg",damage_type:arma.system.damage_type,origem:arma._id});
  }
}

const tabelas = carregar(2,"tabelas").items;
const imgDaArma = new Map(armas.items.map((a) => [a._id, a.img]));
const [guia] = carregar(3,"guia").items;
const pasta = folderDoc(guia.name,"RollTable","tabelas");
for (const f of armas.folders) f._key = "!folders!"+f._id;
for (const a of armas.items) a._key = "!items!"+a._id;
for (const t of tabelas) {
  t._key = "!tables!"+t._id;
  t.folder = pasta._id;
  for (const r of t.results) {
    r._key = "!tables.results!"+t._id+"."+r._id;
    // O resultado que aponta para uma arma mostra o ícone dela (ver acima).
    const alvo = r.documentUuid && imgDaArma.get(r.documentUuid.split(".").pop());
    if (alvo) r.img = alvo;
  }
}
guia.pages[0].text.content=guia.pages[0].text.content.split("<h2>Na ficha</h2>")[0]+
  "<h2>Na ficha</h2><p>Ative a automação de armas do Space Dragon. Marque o alvo e clique em BAD ou BAC. Escolha o modo antes de rolar. O botão do cartão resolve o acerto no alvo, incluindo a resistência indicada. Use o QdV para receber os efeitos. Sem ele, registre as condições à mão.</p>"+
  "<p><strong>Munições no QDV</strong> — Em Equipamentos → Munições → Arsenal Galáctico, arraste a munição do modelo para a ficha e equipe-a. Escolha o perfil de dano correto. O QDV desconta uma unidade por ataque. Modos que usam a mesma fonte compartilham o saldo na mesa. Ajuste a quantidade ao trocar de perfil. No fluxo próprio do Space Dragon, controle os gastos manualmente.</p>"+
  "<p>A nanomira da Ares exige um turno de mira. A penetração entra como +5 no ataque apenas nesse disparo. Selecione a iluminação na Hunter e a distância na Ring. Com a Psi Gun, desconte o poder escolhido na ficha.</p>"+
  "<p>A VMAS usa o relógio do mundo e testa sobrecarga a partir do terceiro tiro em uma hora. A ficha do alvo oferece a JP no turno dele. O Mestre escolhe o tipo de JP e fiscaliza as ações proibidas. A Bzzzper usa JPF para os esporos.</p>"+
  "<p>Na Peanut e no crítico da Tezlan contra construtos, use também o botão de movimento. Para uma granada selecione os expostos e resolva o contato em separado. Deslocamentos no mapa, lesões narrativas, munição, efeitos recorrentes e testes condicionais ficam com a mesa. Na XH-8, o cartão conta acertos consecutivos do mesmo atirador no mesmo alvo. Se o motor descontar RD de armadura, corrija o dano. Na Tezlan, selecione construto somente para alvos artificiais. As condições descritivas não bloqueiam comandos da ficha. Os modelos no compêndio de Efeitos servem para aplicação manual quando necessário. Evite aplicar duas vezes.</p>";
pasta.color = "#5a3d7c";
export const arsenal = {
  armas:[...armas.folders,...armas.items],
  tabelas:[pasta,...tabelas],
  guia:{title:guia.name, pages:guia.pages.map(p=>({title:p.name,content:p.text.content}))}
};

