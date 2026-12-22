import { readFileSync, writeFileSync } from "node:fs";

const md = readFileSync(new URL("./astromecanicos.md", import.meta.url), "utf8").replaceAll("\r","");
const rows = block => block.split("\n").filter(s => s.startsWith("|") && !s.startsWith("|---"))
  .map(s => s.slice(1,-1).split("|").map(v => v.trim()));
const parts = md.split(/^### \d\. /m).slice(1,5);
export const tabelasAstro = parts.map(part => {
  const [head,...data] = rows(part.split(/^## /m)[0]);
  let next = 1;
  const resultados = data.map(([interval,...values]) => {
    const range = interval.split("–").map(Number);
    if (range[0] !== next || range[1] < next) throw Error(interval);
    next = range[1]+1;
    return {range, values, text: values.map((v,i) => i ? head[i+1]+" "+v : v).join(" · ")};
  });
  if (next !== 101) throw Error("Tabela incompleta");
  return {nome: part.split("\n")[0], pasta:"Astromecânicos", formula:"1d100", resultados};
});
writeFileSync(new URL("../starwars-sd-module/module/astro-dados.js", import.meta.url),
  "// Gerado por tools/astro.mjs\nexport default "+JSON.stringify(tabelasAstro.map(t=>t.resultados.map(({range,values})=>[...range,...values])),null,2)+";\n");

function html(text) {
  return text.trim().split(/\n\s*\n/).map(block => {
    if (block.startsWith("|")) return "<table>"+rows(block).map((row,i)=>{
      const tag = i ? "td":"th";
      return "<tr>"+row.map(v=>"<"+tag+">"+v+"</"+tag+">").join("")+"</tr>";
    }).join("")+"</table>";
    return "<p>"+block.replace(/^### (.*)$/gm,"<strong>$1</strong>").replace(/^> ?/gm,"")
      .replace(/\[!info\] /g,"").replace(/\[\[([^\]]+)\]\]/g,(_,v)=>v.split("|").pop().replace(/^(SW-SUP-|SD-\d+-)/,"").replace(/[-_]/g," "))
      .replace(/\*\*(.*?)\*\*/g,"<strong>$1</strong>").replace(/\*(.*?)\*/g,"<em>$1</em>").replaceAll("\n","<br>")+"</p>";
  }).join("");
}
const [intro,...sections] = md.split("\n# Droides astromecânicos")[1].trim().split(/^## /m);
export const astroJournal = {title:"Droides astromecânicos", pages:[
  {title:"Companheiros da tripulação",content:html(intro)+"<p>O Mestre pode usar <strong>Gerar astromecânico</strong> na lista de Atores. Na aba Astromecânico, teste os programas. Em Equipamentos, instale ou retire peças. Arraste novas peças da pasta Módulos de astromecânico. Peças guardadas não ocupam espaços. A proteção e a Moral ficam na lateral. Use Ataques para a descarga e a serra. Na primeira abertura pelo proprietário, a ficha antiga recebe os atributos e o chassi sem recuperar PV. As quatro tabelas também estão no compêndio de Tabelas.</p>"},
  {title:"Astromecânico jogável",content:"<p>Crie um personagem e arraste uma das seis raças da pasta Astromecânicos em Espécies. Use as habilidades de Droide e escolha uma classe permitida. Atributos, PV, proteção inicial e progressão seguem a criação normal de personagem. Os valores fixos de ajudante se aplicam apenas aos companheiros.</p><p>Em Equipamentos, escolha a oficina de origem para definir os seis programas. Combine com o Mestre as peças iniciais. Arraste os módulos de Equipamentos e clique em Instalar. Retirar guarda a peça para troca. Reabastecimento e duração dos consumíveis ficam a cargo da mesa.</p>"},
  ...sections.map(s=>({title:s.split("\n")[0],content:html(s.slice(s.indexOf("\n")).trim())}))
]};

