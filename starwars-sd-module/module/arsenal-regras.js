// Os modos sem "ataque" herdam o BAC/BAD da ficha. Assim o motor abre
// o seletor em vez de escolher automaticamente o primeiro modo BAD.
export const chave = nome => String(nome ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim().toLowerCase();
const modo = (rotulo,dano,bonusAtaque=0,extra={}) => ({rotulo,dano,bonusAtaque,nota:rotulo,...extra});
const efeito = (nome,descricao,segundos) => ({nome,descricao,segundos});
const sorteado = (nome,descricao,dado) => ({nome,descricao,segundosRolar:dado+" * 10"});
const vivo = {modos:[modo("Ser vivo","1d6"),modo("Objeto ou construto imune",null)]};
const surdez = sorteado("Surdez · Banshee","Sem audição. O Mestre resolve ações que dependem dela.","1d6");
const imovel = {nome:"Paralisia · VMAS-33",descricao:"Só pode fazer JP no próprio turno. Sem reação.",segundos:30,
  mods:[]};
const fuzileiros = [1,2,3,4,5].map(n=>modo("Fuzileiros +"+n,"1d6+"+n,0,
  {nota:"Fuzileiros +"+n+" · Mudar o seletor leva um turno."}));
const granada = {ataque:null,area:"20 m²",nota:"Selecione os expostos. Quem conhece a granada e não foi surpreendido pode testar DES antes. Um turno para recarregar.",
  efeito:efeito("Clarão · SRC-64","Atordoado no primeiro turno. −4 nas ações visuais por três turnos.",1800)};
export const regras = {
  "ares-predator-sd-47":{modos:[
    modo("Penetração · CP −5 só neste tiro","1d10",5),
    modo("Nanomira após um turno · CP −5, ataque e dano +2","1d10+2",7)]},
  "arma-a-laser-paralisadora-vmas-33":{efeito:imovel,nota:"Paralisia por três rodadas. No turno do alvo, use o botão de JP na ficha."},
  "arma-de-raios-dos-fuzileiros-coloniais":{modos:fuzileiros},
  "banshee-y5":{modos:[modo("Curto · surdez","1d6+2",0,{efeito:surdez}),
    modo("Curto · cristalino, dano dobrado","2 * (1d6+2)",0,{efeito:surdez}),modo("Longo · inofensiva",null)]},
  "bio-intensificador-de-cristais-mentais-b-i-c-m":{nota:"Lâmina mental de até 1,30 m. Formas maiores podem causar desmaio.",corpo:true},
  "buster-rigeliano":{modos:[modo("Laser","1d6"),modo("Amplificação vital","1d6",0,{nota:"Amplificação vital · role o custo do turno no cartão. Some o mesmo valor ao dano em caso de acerto."})]},
  "bzzzper":{jp:"jpf",aoPassar:"soDano",dreno:{chave:"constituicao",formula:"1"},nota:"JPF evita a perda de 1 CON, mas mantém o dano."},
  "canhao-de-controle-de-disturbios-src-64":{modos:[modo("Onda sonora",null,0,{nota:"Teste FOR ou DES à escolha do alvo. Falha derruba."}),
    modo("Granada de luz · área",null,0,granada),modo("Contato com a granada","1d10",0,{...granada,nota:"Selecione só quem tocou a granada. Evite incluir os mesmos alvos na área."})]},
  "canhao-plasmatico-de-medio-alcance-mx-39":{modos:["Pedestal","Duas mãos · curto","Duas mãos · médio","Duas mãos · longo"].map((r,i)=>modo(r,"1d12",-2*i))},
  "canhao-portatil-g-lam":{nota:"Em 1, 2 ou 3 naturais, consulte a tabela de erro crítico T7-5."},
  "canhao-supersonico-bb16":{nota:"Em caso de acerto, role a distância no cartão e mova o alvo conforme o terreno."},
  "concussor-amalgamo-de-ions-negativos":{nota:"Impacto sem ferida aparente. O Mestre decide se há atordoamento."},
  "contensor-nebratico-zulkavoriano":{efeito:{nome:"Contenção · Zulkavoriano",descricao:"Contido pela substância. Avalie asfixia em exposição prolongada.",segundosRolar:"1d6 * 600"},nota:"1d6 turnos de contenção. Cinco disparos por carga."},
  "detective-special-model-cs":{modos:[modo("Alvo comum","1d6"),modo("Robô ou traje metálico","1d8")]},
  "disparadora-amalgama-de-ions-positivos":{nota:"Rotator iônico. Resolva o dano pelo disparo."},
  "disruptor-emocional":{jp:"jpf",efeito:efeito("Apatia · Disruptor","Aplique −2 cumulativo na próxima resistência a esta arma. Verifique o limiar da JP."),nota:"Informe o ajuste cumulativo na JPF. Ao atingir metade da JP, consulte a descrição."},
  "disruptor-psiquico-esp4":{efeito:sorteado("Bloqueio mental · ESP4","Não pode usar poderes mentais.","1d4"),nota:"O Mestre controla a exposição prolongada do portador."},
  "ds-s077-ou-pistola-de-ondas-delta":{modos:["Alterar Sentido","Aterrorizar","Provocar Sono"].map(r=>modo(r,null,0,{nota:r+" · gaste uma ação e resolva o poder mental correspondente."}))},
  faizer:{modos:["1d4","1d6","1d8"].map(d=>modo("Laser "+d,d)).concat(modo("Contínuo · corte ou reparo",null,0,{ataque:null,semAlvo:true,nota:"Até cinco cargas por rodada. Capacidade total de 80."}))},
  "ghosthunter-x1":{modos:[modo("Ghost","6d6"),modo("Outro alvo · arrepio",null)]},
  grillo:{nota:"Após cada disparo teste FOR com dificuldade +5 contra o recuo. Se quebrar, explosão por três rodadas."},
  "hunter-k5":{modos:[modo("Lente noturna · ignore escuridão","3d6"),modo("Boa iluminação · zoom +2","3d6",2)]},
  "m-1600":{modos:["Tiro único","Semiautomático","Automático"].map(r=>modo(r,"1d10",0,{nota:r+" · resolva cada disparo. Carregador de 100."}))},
  "m9-autobot":{nota:"Carregador de 50 projéteis. Controle a munição na ficha."},
  "metralhadora-speed-arrow-50":{nota:"Disparo pesado. Consulte o Mestre sobre danos a aeronaves."},
  "multi-gun":{modos:[modo("Raio","1d6"),modo("Projétil explosivo · um por carga","4d6"),modo("Vibrobaioneta","1d6+2",0,{ataque:"bac"})]},
  "nightmare-hpl":vivo,
  "nulificador-quantico":{nota:"O Mestre resolve a exclusão da existência e as lembranças do atirador. Nenhum ator é apagado."},
  "peanut-repeater":{nota:"Após o acerto, aplique o deslocamento 1 pelo botão do cartão."},
  "pistola-zyklon-x-39":{modos:[modo("Normal","1d8"),modo("Com potencializador","1d8+1d6")]},
  "pistola-d-agua":{bonusAtaque:-1,nota:"−1 no ataque. Três disparos. Resolva o ácido ou veneno conforme a seção 7.9."},
  "pistola-de-bioplasma-goraliano":{efeito:efeito("BioPlasma","Dano ácido crescente. Some 1 a cada rodada até o tratamento."),nota:"Registre o dano inicial. Um teste de Ciência em local apropriado pode interromper o efeito."},
  "pistola-de-coronha-cristaloforjada-modelo-a7":{nota:"Modelo A7 de fácil ocultação."},
  "pistola-de-elite-lux-m-2-rodariana":{nota:"Com a espada, faça este ataque adicional usando a ordem da espada."},
  "pistola-engendrada-nano-bot":{nota:"Mantenha as duas partes a até 2 m para preservar a sincronia."},
  "pistola-marciana":{nota:"Modelo marciano de colecionador."},
  "pistola-propulsora-de-gosma-mutadora-degenerativa-xh-8":{nota:"Três acertos sucessivos provocam mutação degenerativa. Sorteie novamente uma mutação já existente."},
  "pmg-plasma-molecular-gun":vivo,
  "primal-gun":{nota:"A habilidade especial desta arma consciente só pode ser usada uma vez por dia."},
  "psi-gun":{modos:Array.from({length:10},(_,i)=>modo("Sacrifique um poder de grandeza "+(i+1),2*(i+1)+"d6"))},
  "pyk-a-pistola-das-galaxias":{nota:"Confirme se a atmosfera fornece gás para o disparo."},
  "rifle-de-pulso-gravitacional-mc5-mod2-rodariano":{modos:[modo("Sem colisão",null),modo("Colisão com obstáculo","1d6")].map(m=>({...m,nota:m.rotulo+" · mova o alvo 3 m. JPF evita só o atordoamento."})),jp:"jpf",aoPassar:"soDano",efeito:efeito("Atordoado · MC5","Atordoado por 30 segundos.",30)},
  "rifle-semi-automatico-w-s-7-62":{nota:"Wolf Squad 7.62 · dano de 2d4."},
  "ring-blaster-2000":{modos:[modo("Curto","4d6"),modo("Médio","1d6"),modo("Longo","1")]},
  "tezlan-gun":{modos:[modo("Alvo comum","1d6"),modo("Construto · dano dobrado","2 * 1d6")],},
  "thunder-disruptor-v1":{dano:"1d8+4d6",nota:"O total já inclui os 4d6 de eletricidade."},
  "transmutador-de-estados-fisicos-da-materia":{modos:[modo("Matéria inerte",null,0,{nota:"Mudar o seletor leva um turno. O Mestre resolve a transformação."}),modo("Ser vivo",null,0,{jp:"jpf",efeito:efeito("Transmutação letal","Falha na JPF. O Mestre confirma a morte."),nota:"A JPF evita a morte. A ficha não será apagada."})]},
  "zar-ha-tuk":{modos:[modo("Imobilizar e desmaiar",null,0,{efeito:efeito("Inconsciente · Zar","Imobilizado e inconsciente até o Mestre encerrar.")}),modo("Letal","1d6")]},
  "zf-1":{modos:[modo("Raio congelante","1d6"),modo("Dardo de veneno","1d6"),modo("Metralhadora","1d8"),modo("Lança-chamas","1d8"),modo("Mini-míssil","1d10")]}
};

export function registrarArsenal(catalogo) {
  const tabela = {};
  for (const [id,nome,dano] of catalogo) {
    const r = regras[id];
    // Deixe ataques simples no motor para preservar bônus raciais, de Força e do item.
    if (!r || (dano && Object.keys(r).every(k=>["nota","corpo"].includes(k)))) continue;
    tabela[chave(nome)] = {ataque:"bad",dano:dano||null,...r};
  }
  return tabela;
}

