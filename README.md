# Land of Eem — Fichas Personalizadas

Módulo de Foundry VTT (v14) para o sistema **Land of Eem (Unofficial)** com fichas ilustradas de personagens e adversários, desenhadas como um livro de aventura: capa de tecido costurada, abas em fitas marcadoras à direita e a arte saindo do cabeçalho.

## Instalação

Em **Instalar Módulo**, cole o manifesto:

```
https://raw.githubusercontent.com/pedronaraujo/eem-ficha-personalizada/main/module.json
```

Ative o módulo no mundo.

## Configurações

Em **Configurações → Configurar Módulos → Land of Eem — Fichas Personalizadas**:

- **Ficha ilustrada como padrão para personagens** (ligado por padrão)
- **Ficha ilustrada como padrão para adversários** (ligado por padrão)

Ligado, a ficha ilustrada vira a ficha padrão do mundo para aquele tipo de ator. Desligado, volta a ficha do sistema. Cada ator ainda pode usar outra ficha pelo botão de configuração da ficha, no topo da janela (**Ficha ilustrada (Eem)** ou a do sistema).

O que tem contorno escuro com base grossa é clicável; o que não tem é informação.

## Ficha de personagem

O cabeçalho traz arte, nome, condições e Nível. Logo abaixo ficam Coragem (− e +), Ataque, Dado de Pavor, Defesa, Bloqueio e Pontos de Missão. As Perícias ficam sempre à vista, ao lado das fitas **Habilidades**, **Inventário**, **História** e **Efeitos**.

- **Habilidades:** separadas em Prontas para usar, Já usadas (com Devolver uso) e Sempre valendo.
- **Inventário:** Equipar e Guardar num clique. O botão **+** abre uma janela única para procurar nos compêndios ou criar um item.
- **+ Condição** abre as condições do sistema e liga ou desliga cada uma.
- **Editar**, no topo da janela, libera os campos.

Com o módulo **eem-patreon** ativo, as cartas com automação ganham o botão **Usar** e os marcadores de uso, e o cabeçalho ganha **Subir de Nível** (ou "Subir para o Nível 1", que abre a criação de personagem). Sem ele, a ficha funciona normalmente e as cartas mostram só o texto.

## Ficha de adversário

A cor da capa segue o tipo: Criatura verde, Bicho terracota, Rastejante roxo, Herói azul, Demônio vermelho.

A descrição no formato do Bestiário (`eem-bestiario-ptbr`) é separada em fitas:

- **Combate:** Habilidades com ícone, frequência e botões Atacar e Mostrar no chat, mais Vulnerabilidades e Como luta.
- **Sobre:** história, Social, Vitória, Derrota e Manufatura.

Nos textos de Habilidade, dados como 1d4+1 viram botões de rolagem. As condições em MAIÚSCULAS aplicam a condição nos alvos marcados; sem alvo, mostram a regra no chat. A fita **Texto** é o editor da descrição do sistema.

## Créditos

- Os ícones desenhados ficam em `assets/icones`, ligados ao nome do item por `data/icones.json`. Eles são gerados pelas ferramentas do módulo eem-patreon (`tools/icones`).
- Fontes Sansita e Alegreya Sans (SIL Open Font License, em `assets/fontes`).
- A faixa do acampamento no rodapé é arte feita para esta mesa.

Teste ao vivo sem reinstalar: `const m = await import('https://cdn.jsdelivr.net/gh/pedronaraujo/eem-ficha-personalizada@<commit>/scripts/main.mjs'); m.devBoot('https://cdn.jsdelivr.net/gh/pedronaraujo/eem-ficha-personalizada@<commit>')`.
