const antigo="starwars-sd";
const motor="spacedragon";
const chaves=["ordemDeAcao","camadaEnergia","camadaAvarias","camadaFuga"];
export function registrarLegadas(){
  game.settings.register(antigo,"opcoesConferidas",{scope:"world",type:Boolean,default:false,config:false});
  for(const chave of chaves) game.settings.register(antigo,chave,{
    scope:"world",type:Boolean,default:false,config:false
  });
}
// A configuração do motor já era a efetiva. Não alterar o combate ao atualizar.
export function divergencias(settings){
  const mundo=settings.storage.get("world");
  const salvas=new Set(Array.from(mundo?.values?.()??[],doc=>doc.key));
  return chaves.filter(k=>salvas.has(antigo+"."+k) &&
    settings.get(antigo,k)!==settings.get(motor,k));
}
export function conferirLegadas(){
  if(!game.user.isGM || !game.modules.get(motor)?.active) return;
  if(game.settings.get(antigo,"opcoesConferidas")) return;
  const dif=divergencias(game.settings);
  if(!dif.length) return game.settings.set(antigo,"opcoesConferidas",true);
  const valor=v=>v?"ligada":"desligada";
  const linhas=dif.map(k=>"<li>"+game.i18n.localize(antigo+".settings."+k+".nome")+
    " — anterior "+valor(game.settings.get(antigo,k))+", atual "+valor(game.settings.get(motor,k))+"</li>");
  const conteudo="<p>As regras compartilhadas ficam em Configurações do módulo → Space Dragon. Os valores em uso foram preservados.</p><ul>"+linhas.join("")+"</ul><p>Confirmar arquiva o aviso e preserva os valores antigos. Para rever as regras antes, feche a janela.</p>";
  const dialog=globalThis.foundry?.applications?.api?.DialogV2;
  if(!dialog) return ui.notifications.warn("Confira as opções antigas de Star Wars nas configurações do Space Dragon.");
  return dialog.confirm({ classes: ["sd-dialogo"],window:{title:"Opções antigas de Star Wars"},content:conteudo,defaultYes:false,
    rejectClose:false}).then(async ok=>{
      if(ok) await game.settings.set(antigo,"opcoesConferidas",true);
    });
}
