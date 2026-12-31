# Star Wars — Suplemento para Space Dragon (Foundry VTT)

Módulo para o **Foundry VTT v13**, sistema **Old Dragon 2e**, que traz o
suplemento de cenário *Star Wars para Space Dragon*: espécies, classes, Força,
equipamentos, droides, bestiário e as tabelas do Mestre, prontos para jogar.

É o **Space Dragon com outro céu**. As quatro classes (Veterano, Operativo,
Técnico, Sensível à Força) são os chassis do Space Dragon (Cosmonauta, Gatuno,
Cientista, Mentálico), do 1º ao 20º nível, vestidos de Star Wars. O módulo
**não repete as regras**: elas vêm do módulo
[Space Dragon](https://github.com/Maicon-Lara/space-dragon-foundryvtt), que no
Foundry faz o papel do livro básico.

![Ficha de personagem com a paleta Star Wars](docs/img/ficha-personagem-escuro.png)

## Instalação

1. Instale o sistema **Old Dragon 2e** (2.0 ou mais novo; conferido no 2.6.1).
2. Instale o módulo **Space Dragon** (1.54.0 ou mais novo; recomendado a
   **1.79.0** ou mais nova, que traz o tema completo, a macro de rolar atributos
   e a janela de disparo só com as munições da arma).
3. Em *Instalar Módulo*, cole o manifesto:

   ```
   https://github.com/Maicon-Lara/starwars-spacedragon-foundryvtt/releases/latest/download/module.json
   ```

4. No mundo, ative **Space Dragon** e **Star Wars SD**.

**Recomendado:** o módulo *Old Dragon 2 — Qualidade de Vida* (QdV). O Arsenal
Galáctico, as munições e o compêndio de Efeitos usam a automação de ataque e de
efeitos dele.

> **A ficha é a do Old Dragon 2, com a escala do Space Dragon.** A opção
> *Modificadores de atributo do Space Dragon*, ligada por padrão, faz a ficha
> calcular modificador, ataque, CP, PV e JP pela escala do livro (faixa neutra
> 10–11, teto 29). Desligada, volta à tabela do Old Dragon 2 (9–12, teto 20).

## O que vem no módulo

### Compêndios

| Compêndio | O que traz |
|---|---|
| **Espécies** | as espécies do cenário, com as habilidades funcionando na ficha, e seis chassis de droide jogável |
| **Classes** | as quatro classes e as especializações, do 1º ao 20º nível, conferidas contra as tabelas do livro |
| **Equipamentos** | blasters, sabres e cristais, armaduras, aparatos, o **Arsenal Galáctico vol. I** (49 armas), as munições e os dez módulos da oficina de droides |
| **Poderes da Força** | os poderes por Grandeza, com o botão **Usar** |
| **Bestiário** | as criaturas e os PNJs do cenário |
| **Referência do Mestre** | criação de personagem, a Força e as Ordens, naves e combate espacial no cenário, a Seção do Mestre |
| **Tabelas** | as tabelas roláveis do Mestre, do Arsenal e dos droides |
| **Efeitos (QdV)** | 58 modelos de efeito para o QdV |

### Na mesa

- **Pontos de Força.** Painel na ficha de personagem, de ameaça e de ajudante.
  O gasto pergunta "Em quê?" antes de rolar (ataque, JP, teste, talento,
  Recuperação da Força, escapar da morte), com um ponto por rodada em combate.
  PNJ comum tem 1 ponto, e o Mestre marca quem é protagonista.
- **Espécies que reagem.** Regeneração do Trandoshano, Fúria do Wookiee, Sangue
  Frio do Rodiano, o droide contra armas de íon e as JP por situação aparecem
  como botões e caixas na ficha, não como texto para lembrar.
- **Botão Usar.** Poderes da Força e aparatos rolam o que pedem, e cada alvo
  resolve a JP e aplica o resultado pelo cartão do chat.
- **Droides astromecânicos.** O Mestre gera um ajudante pronto na lista de
  Atores. A ficha reúne programas, módulos e memória, e a oficina instala e
  retira peças contando os espaços do chassi.
- **Saque e relíquias tecnológicas.** Na ficha de ameaça, **Gerar** sorteia
  saque comum, relíquia ou os dois, em segredo para o Mestre. O botão
  **Entregar** manda os itens para o Baú da Tripulação do Space Dragon.
- **Arsenal Galáctico.** As 49 armas com 80 perfis de munição. Os perfis da
  mesma arma dividem o saldo, e o QdV pergunta o modo no disparo.
- **Tema "ficha impressa" com a paleta Star Wars.** Com a opção *Ficha no
  estilo da impressa* do Space Dragon, que vem ligada de fábrica com este módulo
  (Space Dragon 1.79.0 ou mais novo), fichas, chat, livro de regras, compêndios e
  janelas ganham as cores do livro (a faixa do espaço e o amarelo do crawl), no
  claro e no escuro. O Mestre pode desligar; aí tudo fica com o visual do sistema.

Do Space Dragon, e valendo aqui do mesmo jeito:

- **Rolar atributos.** A macro *Rolar atributos* (compêndio de macros do Space
  Dragon, pasta *Ferramentas da mesa*) rola 3d6 seis vezes no chat e grava na
  ficha do token selecionado depois da distribuição, nos campos que este
  suplemento usa (Ciência, Intelecto, Comunicação). Desde o Space Dragon 1.77
  ela soma o ajuste fixo da espécie ("+2 em Força, −2 em Comunicação" do
  Wookiee, por exemplo), e o +2/−2 do Humano é escolhido na janela.
- **Subir de nível.** Desde o Space Dragon 1.78, o quadro de PV da ficha tem os
  botões **PV do Nº nível** e **+1 atributo do Nº nível**, este para as
  espécies com "Em ascensão" e os droides.
- **Munição na janela de disparo.** Com o QdV, a janela de disparo mostra só as
  munições da arma, inclusive os perfis do Arsenal, com a certa já escolhida.
  A ficha mostra o dano do blaster e o rola sem somar Força.

As naves (tipos, câmaras, combustível, combate espacial e Ordem de Ação) são
do **livro básico** e estão no módulo Space Dragon desde a 1.48.0. O journal
*Naves & Combate Espacial* daqui explica a regra com os exemplos do cenário.

## Como fica na mesa

Com o tema ligado. O esquema de cores (claro ou escuro) segue a configuração
do Foundry de cada jogador.

| Ficha no claro | Astromecânico no escuro |
|---|---|
| ![Ficha de personagem no claro](docs/img/ficha-personagem-claro.png) | ![Ficha de astromecânico](docs/img/ficha-astromecanico-escuro.png) |

| Ameaça do bestiário | Compêndio de Equipamentos |
|---|---|
| ![Ficha de ameaça com saque e relíquias](docs/img/ficha-ameaca-claro.png) | ![Janela do compêndio](docs/img/compendio.png) |

No chat, o ataque e o dano do QdV aparecem num cartão enxuto, com o total em
destaque e o acerto em verde, e o Ponto de Força ganha o cartão do módulo:

![Cartões de ataque, dano e Ponto de Força no chat, no claro e no escuro](docs/img/chat.png)

## O que mudou

O histórico completo, versão a versão, está no [CHANGELOG](CHANGELOG.md).
Resumo das versões recentes:

| Versões | Mudança |
|---|---|
| **1.61 a 1.65** | Paleta Star Wars do tema "ficha impressa": fichas de personagem, nave, ameaça, ajudante, astromecânico e itens, depois o chat, o livro de regras, os compêndios e as janelas do módulo. Tem modo escuro e vale para a mesa toda quando o Mestre liga a opção no Space Dragon. |
| **1.60** | Painel do Mestre com atalhos para gerar astromecânico e saque. Armas nativas dos droides (descarga e serra circular), 80 perfis de munição e 15 cargas. Ícone de arma de fogo nos blasters. Saque entregue ao Baú da Tripulação. Atualização sem código velho no cache do navegador. |
| **1.54 a 1.59** | Droides astromecânicos: gerador, ficha, oficina com dez módulos e seis chassis jogáveis. Arsenal Galáctico vol. I. Saque e relíquias tecnológicas. Compêndio de Efeitos para o QdV. |
| **1.50 a 1.53** | Botão Usar nos poderes e aparatos. Mecânicas das espécies na ficha. Pontos de Força conferidos contra a regra, também nas fichas de ameaça e de ajudante. |
| **1.48 a 1.49** | Naves passam para o Space Dragon, e as que já existiam no mundo migram sozinhas. Tabelas das especializações conferidas contra o livro. |

## Conteúdo e créditos

O texto vem das notas do autor sobre o suplemento. O build não lê essas notas:
o conteúdo entra gerado e versionado em `tools/data/`, e um clone deste
repositório compila sem elas.

Repositórios irmãos:

- **`sw-spacedragon-nativo`**: a mesma adaptação sobre o Custom System Builder,
  arquivada em 25/09/2026. Cobria um terço do conteúdo.
- **`sw-spacedragon-foundryvtt`** (Star Dragon): Star Wars convertido para Old
  Dragon 2 de verdade (CA, três JPs, nível 1–15). É outro jogo e pode ficar
  ligado no mesmo mundo que este.

## Para quem mexe no código

```
starwars-sd-module/          o que vai para o Foundry
  module.json
  module/starwars-sd.js      entrada: só o que é do cenário
  module/pontos-de-forca.js  o painel de Pontos de Força
  module/racas.js            as mecânicas das espécies
  module/automacao.js        o botão Usar dos poderes e aparatos
  module/astro*.js           gerador e ficha de astromecânico
  module/arsenal-*.js        Arsenal Galáctico e munições
  module/saque*.js           saque; reliquias-sw.js, as relíquias
  styles/                    fontes, livro, starwars-sd e tema-pdf-sw (a paleta)
  lang/                      só chaves "starwars-sd.*"
  packs/                     LevelDB (gerado)
packs-src/                   fonte JSON dos compêndios (gerada, versionada)
docs/img/                    os prints deste README (fora do pacote)
tools/
  build.mjs                  tools/data → packs-src → packs
  validar.mjs, teste-*.mjs   o que compila mas quebraria na mesa
  make-zip.py                starwars-sd.zip e dist/module.json
  data/                      o conteúdo, um arquivo por tema
```

```
npm install          # uma vez: instala o foundryvtt-cli
npm run build        # gera os compêndios
npm run validar      # build + todos os testes
npm run empacotar    # gera starwars-sd.zip e dist/module.json
```

Distribuição por GitHub Releases: cada versão sobe `starwars-sd.zip` e
`dist/module.json`, e o manifesto aponta para `releases/latest/download/`.

---

*Star Wars — suplemento de cenário para Space Dragon* · texto de **Maicon Lara** ·
obra de fã, não oficial e sem fins lucrativos · requer o *Space Dragon* ·
Star Wars © Lucasfilm Ltd. · *Space Dragon* © Old Dragon Editora.
