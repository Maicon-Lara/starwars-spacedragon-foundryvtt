// Bestiário: o de-para das criaturas do Space Dragon para as feras de Star
// Wars, os Dragões da Galáxia e os Modelos de PNJ.
//
// Fonte: o cofre, em Documents\Ekhoria\20 Space Dragon\Space Dragon Suplemento\
//   SW-SUP-Bestiario.md
//
// O cofre diz "não reproduza nada: abra o livro no nome nativo". No Foundry, o
// nome nativo do de-para é um LINK para a criatura no compêndio de Bestiário
// do módulo Space Dragon — o importador faz a troca. Por isso não há fichas de
// criatura neste módulo.

import { TEXTOS } from "./textos-do-cofre.mjs";
const b = TEXTOS["SW-SUP-Bestiario"];

export const bestiarioJournal = {
  title: "Bestiário",
  pages: [
    { title: "De-para: Criaturas do SD → Feras de Star Wars", content: b["(abertura)"] + b["De-para: criaturas do SD → feras de Star Wars"] },
    { title: "As Feras do Livro, na Mesa", content: b["As feras do livro, na mesa"] },
    { title: "Os Dragões da Galáxia", content: b["Os Dragões da Galáxia (Tabela dos Dragões)"] },
    { title: "Modelos de PNJ", content: b["Modelos de PNJ (as classes como inimigos)"] },
    { title: "Saque dos inimigos", content: "<p>Na ficha de ameaça, edite Relíquias e clique em Gerar. Escolha Saque comum, Relíquia tecnológica ou Saque completo. Cada letra gera um item da modalidade escolhida ou um de cada no modo completo. A T11-3 determina o tipo, inclusive nave e veículo. A letra determina a categoria quando sair aparato. O Mestre recebe um sussurro. Abrir ficha mostra o modelo. Entregar copia o resultado para o personagem e guarda a instabilidade em um diário privado. Arrastar o link copia apenas o modelo. Para transportes o personagem recebe o registro de posse. Rolar novamente cria um novo cartão.</p><ul><li>O — armas do cenário, Arsenal Galáctico e explosivos, exceto sabres de luz.</li><li>D — armaduras e vestes.</li><li>U — aparelhos, kits e medicina.</li></ul><p>Cada item da categoria tem a mesma chance. Nas feras, procure os pertences de vítimas no covil. Shift + Gerar usa a T11-3 do módulo básico. Em cópias antigas sem letras, vale a sugestão do compêndio. Escreva um traço para desativar o saque.</p>" },
    { title: "Crédito", content: b["Crédito"] },
  ],
};
