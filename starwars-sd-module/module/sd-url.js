// URL de um arquivo do Space Dragon com o mesmo "?v=" que o zip dele usa
// (tools/empacotar.py, a partir da 1.50.1). Sem o "?v=", o navegador criaria
// uma segunda cópia do módulo, e ainda poderia servi-la do cache antigo.
export function sdUrl(arquivo) {
  const v = globalThis.game?.modules?.get?.("spacedragon")?.version;
  return `../../spacedragon/module/${arquivo}${v ? `?v=${v}` : ""}`;
}
