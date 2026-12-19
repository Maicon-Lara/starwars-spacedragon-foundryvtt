import fs from "node:fs";
import { folderDoc } from "./lib.mjs";

function carregar(n, tipo) {
  const url = new URL("./data/arsenal/"+n+"-arsenal-galactico-"+tipo+".json", import.meta.url);
  return JSON.parse(fs.readFileSync(url,"utf8")
    .replaceAll("Compendium.world.arsenal-galactico-armas.", "Compendium.starwars-sd.starwars-sd-equipamentos.")
    .replaceAll("Compendium.world.arsenal-galactico-tabelas.", "Compendium.starwars-sd.starwars-sd-tabelas.")
    .replaceAll("Compendium.world.arsenal-galactico-guia.", "Compendium.starwars-sd.starwars-sd-journal."));
}
const armas = carregar(1,"armas");
const catalogo=armas.items.map(a=>[a.system.odo_id,a.name,a.system.damage]);
fs.writeFileSync(new URL("../starwars-sd-module/module/arsenal-catalogo.js",import.meta.url),
  "// Gerado por tools/arsenal.mjs\nexport default "+JSON.stringify(catalogo,null,2)+";\n");
const tabelas = carregar(2,"tabelas").items;
const [guia] = carregar(3,"guia").items;
const pasta = folderDoc(guia.name,"RollTable","tabelas");
for (const f of armas.folders) f._key = "!folders!"+f._id;
for (const a of armas.items) a._key = "!items!"+a._id;
for (const t of tabelas) {
  t._key = "!tables!"+t._id;
  t.folder = pasta._id;
  for (const r of t.results) r._key = "!tables.results!"+t._id+"."+r._id;
}
guia.pages[0].text.content=guia.pages[0].text.content.split("<h2>Na ficha</h2>")[0]+
  "<h2>Na ficha</h2><p>Ative a automação de armas do Space Dragon. Marque o alvo e clique em BAD ou BAC. Escolha o modo antes de rolar. O botão do cartão resolve o acerto no alvo, incluindo a resistência indicada. Use o QdV para receber os efeitos. Sem ele, registre as condições à mão.</p>"+
  "<p>A nanomira da Ares exige um turno de mira. A penetração entra como +5 no ataque apenas nesse disparo. Selecione a iluminação na Hunter e a distância na Ring. Com a Psi Gun, desconte o poder escolhido na ficha.</p>"+
  "<p>A VMAS usa o relógio do mundo e testa sobrecarga a partir do terceiro tiro em uma hora. A ficha do alvo oferece a JP no turno dele. O Mestre escolhe o tipo de JP e fiscaliza as ações proibidas. A Bzzzper usa JPF para os esporos.</p>"+
  "<p>Na Peanut e no crítico da Tezlan contra construtos, use também o botão de movimento. Para uma granada selecione os expostos e resolva o contato em separado. Deslocamentos no mapa, lesões narrativas, munição, efeitos recorrentes e testes condicionais ficam com a mesa. Na XH-8, o cartão conta acertos consecutivos do mesmo atirador no mesmo alvo. Se o motor descontar RD de armadura, corrija o dano. Na Tezlan, selecione construto somente para alvos artificiais. As condições descritivas não bloqueiam comandos da ficha. Os modelos no compêndio de Efeitos servem para aplicação manual quando necessário. Evite aplicar duas vezes.</p>";
pasta.color = "#5a3d7c";
export const arsenal = {
  armas:[...armas.folders,...armas.items],
  tabelas:[pasta,...tabelas],
  guia:{title:guia.name, pages:guia.pages.map(p=>({title:p.name,content:p.text.content}))}
};

